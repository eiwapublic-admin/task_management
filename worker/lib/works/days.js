// 日別の交通費（2026-12-02 依頼元の要望「給与入力時に日別に交通費を入力できるように」）
//
//   PUT /api/works/days { staff_id, work_date, transport_fee, transport_note } … 1 人 1 日の交通費を保存（管理者）
//                       { staff_id, items: [...] }                         … 1 人の月の一括保存（管理者）
//       金額・補足とも空なら行を消す
//   GET /api/works/days?staff_id=… … そのスタッフの過去の入力（金額・補足それぞれ、よく使う順）。入力欄の候補に使う（管理者）
//   読み出しは GET /api/works/shifts（days）と出勤簿 /api/works/attendance-sheet（sheets[].days）に含める
import { json } from '../http.js'
import { getAdminClient } from '../supabase-admin.js'
import { requireWorks } from './auth.js'
import { log } from './masters.js'
import { monthRange } from './time.js'

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

// 月の日別データ { [staff_id]: { [work_date]: { transport_fee, transport_note } } }
//   テーブルがまだ無い（SQL 未適用）ときは空で返し、予定・出勤簿の表示は止めない
export async function loadMonthDays(supabase, month, staffIds = null) {
  const { from, to } = monthRange(month)
  let q = supabase.from('works_days').select('staff_id, work_date, transport_fee, transport_note').gte('work_date', from).lte('work_date', to)
  if (staffIds) q = q.in('staff_id', staffIds)
  const { data, error } = await q
  if (error) {
    console.error('works_days 読み込み失敗:', error.message)
    return {}
  }
  const m = {}
  for (const r of data || []) (m[r.staff_id] ||= {})[r.work_date] = { transport_fee: r.transport_fee, transport_note: r.transport_note || '' }
  return m
}

function parseFee(v) {
  const raw = String(v ?? '').replace(/[,，円¥￥\s]/g, '').replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
  if (raw === '') return { fee: null }
  if (!/^\d+$/.test(raw) || Number(raw) > 1000000) return { error: '交通費は 0〜1,000,000 の整数（円）で入力してください' }
  return { fee: Number(raw) }
}

//   body: { staff_id, work_date, transport_fee, transport_note } または { staff_id, items: [{ work_date, transport_fee, transport_note }, …] }（月の一括入力）
export async function handleDays(req) {
  const { ctx, error } = await requireWorks(req, { admin: true })
  if (error) return error
  if (req.method === 'GET') return pastInputs(new URL(req.url).searchParams.get('staff_id'))
  if (req.method !== 'PUT') return json({ error: 'Method Not Allowed' }, 405)
  const b = await req.json().catch(() => ({}))
  if (!UUID_RE.test(String(b.staff_id || ''))) return json({ error: 'スタッフが正しくありません' }, 400)
  const list = Array.isArray(b.items) ? b.items : [b]
  if (!list.length || list.length > 31) return json({ error: '保存する日がありません' }, 400)
  const upserts = []
  const deletes = []
  for (const it of list) {
    if (!DATE_RE.test(String(it.work_date || ''))) return json({ error: '日付が正しくありません' }, 400)
    const { fee, error: fe } = parseFee(it.transport_fee)
    if (fe) return json({ error: `${it.work_date}: ${fe}` }, 400)
    const note = String(it.transport_note || '').trim().slice(0, 200)
    if (fee == null && !note) deletes.push(it.work_date)
    else upserts.push({ staff_id: b.staff_id, work_date: it.work_date, transport_fee: fee, transport_note: note || null, transport_auto: false, updated_by: ctx.user.id, updated_at: new Date().toISOString() })
  }
  const supabase = getAdminClient()
  const { data: staff } = await supabase.from('works_staff').select('code, name').eq('id', b.staff_id).maybeSingle()
  if (!staff) return json({ error: 'スタッフが見つかりません' }, 404)

  if (deletes.length) {
    const { error: e } = await supabase.from('works_days').delete().eq('staff_id', b.staff_id).in('work_date', deletes)
    if (e) throw e
  }
  let items = []
  if (upserts.length) {
    const { data, error: e } = await supabase
      .from('works_days')
      .upsert(upserts, { onConflict: 'staff_id,work_date' })
      .select('staff_id, work_date, transport_fee, transport_note')
    if (e) throw e
    items = (data || []).map((r) => ({ ...r, transport_note: r.transport_note || '' }))
  }
  const what = list.length === 1 ? `${list[0].work_date} ${upserts[0] ? `${upserts[0].transport_fee ?? ''}円 ${upserts[0].transport_note || ''}` : '（削除）'}` : `${list.length}日分`
  await log(supabase, ctx, `交通費を保存: ${staff.code} ${staff.name} ${what}`)
  return json({ items })
}

// 過去の入力（2026-12-02 依頼元の要望「その人の過去の入力をドロップダウンから選べるように」）
//   金額・補足それぞれ、使った回数の多い順（同数なら最近使った順）に最大 20 件
async function pastInputs(staffId) {
  if (!UUID_RE.test(String(staffId || ''))) return json({ error: 'スタッフが正しくありません' }, 400)
  const supabase = getAdminClient()
  const { data, error } = await supabase
    .from('works_days')
    .select('work_date, transport_fee, transport_note')
    .eq('staff_id', staffId)
    .order('work_date', { ascending: false })
    .limit(2000)
  if (error) throw error
  const rank = (values) => {
    const m = new Map()
    values.forEach((v, i) => {
      if (v == null || v === '') return
      const r = m.get(v) || { v, n: 0, last: i }
      r.n += 1
      m.set(v, r)
    })
    return [...m.values()].sort((a, b) => b.n - a.n || a.last - b.last).slice(0, 20).map((r) => r.v)
  }
  return json({
    fees: rank((data || []).map((r) => r.transport_fee)),
    notes: rank((data || []).map((r) => (r.transport_note || '').trim())),
  })
}

// ---------------------------------------------------------------------------
// 月額の交通費（2026-12-08 依頼元の要望。定期代の人が多いため 1 か月単位でも入れる）
//   その月の交通費 = 月額分（works_months.transport_fee）+ 日別（works_days）の合計
//   PUT /api/works/months { staff_id, month, transport_fee, transport_note } … 月額分を保存（管理者。空にすると消す）
//   勤務体系の「月額の交通費」は、予定を作るときに applyMonthlyFares でその月に入れる（手で直した月は上書きしない）
// ---------------------------------------------------------------------------
const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/

// { [staff_id]: { transport_fee, transport_note, transport_auto } }。テーブルが無いときは空
export async function loadMonthFares(supabase, month, staffIds = null) {
  let q = supabase.from('works_months').select('staff_id, transport_fee, transport_note, transport_auto').eq('month', month)
  if (staffIds) q = q.in('staff_id', staffIds)
  const { data, error } = await q
  if (error) {
    console.error('works_months 読み込み失敗:', error.message)
    return {}
  }
  const m = {}
  for (const r of data || []) if (r.transport_fee != null || r.transport_note) m[r.staff_id] = { transport_fee: r.transport_fee, transport_note: r.transport_note || '', transport_auto: !!r.transport_auto }
  return m
}

export async function handleMonths(req) {
  const { ctx, error } = await requireWorks(req, { admin: true })
  if (error) return error
  if (req.method !== 'PUT') return json({ error: 'Method Not Allowed' }, 405)
  const b = await req.json().catch(() => ({}))
  if (!UUID_RE.test(String(b.staff_id || ''))) return json({ error: 'スタッフが正しくありません' }, 400)
  if (!MONTH_RE.test(String(b.month || ''))) return json({ error: '月が正しくありません' }, 400)
  const { fee, error: fe } = parseFee(b.transport_fee)
  if (fe) return json({ error: `月額: ${fe}` }, 400)
  const note = String(b.transport_note || '').trim().slice(0, 200) || null
  const supabase = getAdminClient()
  const { data: staff } = await supabase.from('works_staff').select('code, name').eq('id', b.staff_id).maybeSingle()
  if (!staff) return json({ error: 'スタッフが見つかりません' }, 404)
  // 空にしても行は残す（transport_auto=false で「手で消した」ことを覚え、予定の作り直しで月額を入れ直さない）
  const { error: e } = await supabase
    .from('works_months')
    .upsert({ staff_id: b.staff_id, month: b.month, transport_fee: fee, transport_note: note, transport_auto: false, updated_by: ctx.user.id, updated_at: new Date().toISOString() }, { onConflict: 'staff_id,month' })
  if (e) throw e
  await log(supabase, ctx, `月額の交通費を保存: ${staff.code} ${staff.name} ${b.month} ${fee ?? ''}円 ${note || ''}`)
  return json({ ok: true })
}

// 予定の作成時に、勤務体系の月額の交通費をその月に入れる。fees: { [staff_id]: 金額 | null }
//   行が無いか、前に自動で入れた行（transport_auto）だけを書き換える。手で直した月はそのまま
export async function applyMonthlyFares(supabase, month, fees) {
  const ids = Object.keys(fees)
  if (!ids.length) return
  const { data, error } = await supabase.from('works_months').select('staff_id, transport_auto').eq('month', month).in('staff_id', ids)
  if (error) {
    console.error('works_months 読み込み失敗:', error.message)
    return
  }
  const cur = new Map((data || []).map((r) => [r.staff_id, r]))
  const rows = []
  for (const id of ids) {
    const r = cur.get(id)
    if (r && !r.transport_auto) continue
    const fee = fees[id]
    if (!r && !fee) continue
    rows.push({ staff_id: id, month, transport_fee: fee || null, transport_note: fee ? '定額（勤務体系）' : null, transport_auto: true, updated_at: new Date().toISOString() })
  }
  if (!rows.length) return
  const { error: e } = await supabase.from('works_months').upsert(rows, { onConflict: 'staff_id,month' })
  if (e) console.error('works_months 月額の交通費の反映に失敗:', e.message)
}

// 予定の作成時に、勤務体系の曜日ごとの交通費を日ごとの交通費に入れる（2026-12-08）。
//   fees: { [日付]: 金額 }（その月の予定の日のうち、曜日の金額がある日）。
//   この月に自動で入れた行（transport_auto）は入れ直し、手で入れた・直した日はそのまま
export async function applyWeekdayFares(supabase, staffId, month, fees) {
  const { from, to } = monthRange(month)
  const { data, error } = await supabase.from('works_days').select('work_date, transport_auto').eq('staff_id', staffId).gte('work_date', from).lte('work_date', to)
  if (error) {
    console.error('works_days 読み込み失敗:', error.message)
    return
  }
  const manual = new Set((data || []).filter((r) => !r.transport_auto).map((r) => r.work_date))
  const stale = (data || []).filter((r) => r.transport_auto && !fees[r.work_date]).map((r) => r.work_date)
  if (stale.length) {
    const { error: e } = await supabase.from('works_days').delete().eq('staff_id', staffId).eq('transport_auto', true).in('work_date', stale)
    if (e) console.error('works_days 自動分の削除に失敗:', e.message)
  }
  const rows = Object.entries(fees)
    .filter(([d]) => !manual.has(d))
    .map(([d, fee]) => ({ staff_id: staffId, work_date: d, transport_fee: fee, transport_note: '曜日別（勤務体系）', transport_auto: true, updated_at: new Date().toISOString() }))
  if (!rows.length) return
  const { error: e } = await supabase.from('works_days').upsert(rows, { onConflict: 'staff_id,work_date' })
  if (e) console.error('works_days 曜日別の交通費の反映に失敗:', e.message)
}
