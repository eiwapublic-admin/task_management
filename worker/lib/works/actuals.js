// 出退勤の実績の直接入力（2026-11-20 依頼元の要望）。
//   スタッフごとの入力方法（works_staff.punch_method）: qr＝本人が QR をかざす／self＝本人が時刻を入力／proxy＝管理者が代理入力
//   POST /api/works/actuals        { shift_id, start, end, note? }   … 1 件の勤務の出勤・退勤の時刻（'HH:MM'。空文字で消す）
//   POST /api/works/actuals/plan   { shift_id, note? } | { staff_id, month } … 予定どおりの時刻を入れる（1 件／1 か月分の未入力の日）
//   POST /api/works/actuals        { shift_id, overtime_minutes?, holiday_minutes? } … 残業・休日時間（分）を手で直す（管理者。null で自動計算に戻す。2026-12-08）
//   note は管理者の代理入力理由（2026-11-25）。打刻の記録の備考に「代理入力（理由）」として残す
// 管理者は誰の分でも、入力方法が self の本人は自分の分だけ入力できる。入力は打刻の記録（works_punches）にも残す。
// 日報（タスク管理）を保存すると、日報の担当名（works_staff.report_name）のスタッフのその日の勤務に時刻を写し、交通費も勤務体系どおりに入れる（syncFromReport）。
import { json } from '../http.js'
import { getAdminClient } from '../supabase-admin.js'
import { requireWorks } from './auth.js'
import { log } from './masters.js'
import { adoptedTime, monthRange, todayJst } from './time.js'
import { scheduledFees, scheduledMonthlyFees, shiftIsTelework } from './plans.js'
import { applyMonthlyFares } from './days.js'

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/
const MONTH_RE = /^\d{4}-\d{2}$/
const hm = (t) => (t ? String(t).slice(0, 5) : null)

// 打刻の記録に残す備考。管理者がほかのスタッフの分を入れたときは「代理入力」と理由
function proxyNote(ctx, shift, reason, base = null) {
  const r = String(reason || '').trim().slice(0, 200)
  if (ctx.isAdmin && ctx.staff?.id !== shift.staff_id) return [base, `代理入力${r ? `（${r}）` : ''}`].filter(Boolean).join('・')
  return base
}

// 入力してよい人か（管理者、または入力方法が self の本人）
async function canInput(supabase, ctx, staffId) {
  if (ctx.isAdmin) return true
  if (!ctx.staff || ctx.staff.id !== staffId) return false
  const { data } = await supabase.from('works_staff').select('punch_method').eq('id', staffId).maybeSingle()
  return data?.punch_method === 'self'
}

// 勤務 1 件の実績の変更（patch）と、打刻の記録に残す行（rows）を組み立てる。変わらなければ null
function actualChange(shift, { start, end }, { method, actorId = null, note = null }) {
  const patch = {}
  if (start !== undefined && hm(shift.actual_start) !== start) patch.actual_start = start
  if (end !== undefined && hm(shift.actual_end) !== end) patch.actual_end = end
  if (!Object.keys(patch).length) return null
  const rows = []
  for (const [col, kind] of [['actual_start', 'in'], ['actual_end', 'out']]) {
    if (!(col in patch)) continue
    const t = patch[col]
    rows.push({
      staff_id: shift.staff_id,
      work_date: shift.work_date,
      kind,
      punched_at: new Date(`${shift.work_date}T${t || '00:00'}:00+09:00`).toISOString(),
      method,
      shift_id: shift.id,
      site_id: shift.site_id || null,
      adopted: t,
      flags: [method === 'report' ? 'report' : method === 'correction' ? 'correction' : 'manual'],
      note: t ? note : `${kind === 'in' ? '出勤' : '退勤'}の時刻を消去${note ? `（${note}）` : ''}`,
      created_by: actorId,
    })
  }
  return { patch, rows }
}

// 勤務 1 件の実績を書き換え、変わった分を打刻の記録に残す
export async function writeActual(supabase, shift, times, opts) {
  const c = actualChange(shift, times, opts)
  if (!c) return false
  const { error } = await supabase.from('works_shifts').update({ ...c.patch, updated_at: new Date().toISOString() }).eq('id', shift.id)
  if (error) throw error
  const { error: e2 } = await supabase.from('works_punches').insert(c.rows)
  if (e2) throw e2
  return true
}

// 複数の勤務の実績をまとめて書き換える（「予定通り」の一括入力。2026-12-08 速くするため並列＋打刻の記録は 1 回で）
async function writeActuals(supabase, changes) {
  const now = new Date().toISOString()
  for (let i = 0; i < changes.length; i += 20) {
    const part = changes.slice(i, i + 20)
    const res = await Promise.all(part.map(({ shift, patch }) => supabase.from('works_shifts').update({ ...patch, updated_at: now }).eq('id', shift.id)))
    const bad = res.find((r) => r.error)
    if (bad) throw bad.error
  }
  const rows = changes.flatMap((c) => c.rows)
  if (rows.length) {
    const { error } = await supabase.from('works_punches').insert(rows)
    if (error) throw error
  }
}

const SHIFT_COLS = 'id, staff_id, work_date, site_id, plan_start, plan_end, actual_start, actual_end, telework'

export async function handleActuals(req) {
  const { ctx, error } = await requireWorks(req)
  if (error) return error
  const supabase = getAdminClient()
  try {
    const b = await req.json().catch(() => ({}))
    if (!UUID_RE.test(String(b.shift_id || ''))) return json({ error: '勤務が正しくありません' }, 400)
    const norm = (v) => (v === '' || v === null ? null : v)
    const start = b.start === undefined ? undefined : norm(b.start)
    const end = b.end === undefined ? undefined : norm(b.end)
    for (const t of [start, end]) if (t && !TIME_RE.test(t)) return json({ error: '時刻は 09:00 のように入力してください' }, 400)
    const { data: shift } = await supabase.from('works_shifts').select(SHIFT_COLS).eq('id', b.shift_id).maybeSingle()
    if (!shift) return json({ error: '勤務が見つかりません' }, 404)
    if (!(await canInput(supabase, ctx, shift.staff_id))) return json({ error: 'この勤務の時刻は入力できません' }, 403)
    if (!ctx.isAdmin && shift.work_date > todayJst()) return json({ error: '先の日の実績は入力できません' }, 400)
    const s = start === undefined ? hm(shift.actual_start) : start
    const e = end === undefined ? hm(shift.actual_end) : end
    if (s && e && e <= s) return json({ error: '退勤は出勤より後の時刻にしてください' }, 400)
    // 残業・休日時間の手入力（管理者だけ）
    const extra = {}
    for (const k of ['overtime_minutes', 'holiday_minutes']) {
      if (b[k] === undefined) continue
      if (!ctx.isAdmin) return json({ error: '残業・休日時間は管理者だけが入力できます' }, 403)
      const v = b[k] === null || b[k] === '' ? null : Number(b[k])
      if (v !== null && !(Number.isInteger(v) && v >= 0 && v <= 1440)) return json({ error: '残業・休日時間は 0〜24 時間で入力してください' }, 400)
      extra[k] = v
    }
    if (Object.keys(extra).length) {
      const { error: e } = await supabase.from('works_shifts').update({ ...extra, updated_at: new Date().toISOString() }).eq('id', shift.id)
      if (e) throw e
      const h = (v) => (v == null ? '自動' : `${Math.round((v / 60) * 100) / 100}時間`)
      await log(supabase, ctx, `残業・休日時間を変更: ${shift.work_date}${'overtime_minutes' in extra ? ` 残業 ${h(extra.overtime_minutes)}` : ''}${'holiday_minutes' in extra ? ` 休日 ${h(extra.holiday_minutes)}` : ''}`)
    }
    const note = proxyNote(ctx, shift, b.note)
    await writeActual(supabase, shift, { start, end }, { method: 'manual', actorId: ctx.user.id, note })
    return json({ ok: true })
  } catch (err) {
    console.error('works actuals 失敗:', err)
    return json({ error: '処理に失敗しました' }, 500)
  }
}

// POST /api/works/actuals/plan
//   { shift_id } | { shift_ids: [...] } … その勤務を予定どおりに（日の詳細の「予定通り」）
//   { staff_id, month } | { staff_ids: [...], month } … 今日までの未入力の日を予定どおりに（1 人／何人かまとめて）
//   返す値: { count, shifts: [{ id, actual_start, actual_end }], fees: { staff_id: { 日付: 円 } }, month_fares: { staff_id: 月額の行 } }（画面はこれで先に表示を変える）
export async function handleActualsPlan(req) {
  const { ctx, error } = await requireWorks(req)
  if (error) return error
  const supabase = getAdminClient()
  try {
    const b = await req.json().catch(() => ({}))
    const shiftIds = b.shift_id ? [b.shift_id] : Array.isArray(b.shift_ids) ? b.shift_ids : null
    const staffIds = b.staff_id ? [b.staff_id] : Array.isArray(b.staff_ids) ? b.staff_ids : null
    let shifts
    if (shiftIds) {
      if (!shiftIds.length || shiftIds.length > 20 || !shiftIds.every((id) => UUID_RE.test(String(id)))) return json({ error: '勤務が正しくありません' }, 400)
      const { data } = await supabase.from('works_shifts').select(SHIFT_COLS).in('id', shiftIds)
      shifts = data || []
    } else {
      if (!staffIds?.length || staffIds.length > 200 || !staffIds.every((id) => UUID_RE.test(String(id))) || !MONTH_RE.test(String(b.month || ''))) {
        return json({ error: 'スタッフか月が正しくありません' }, 400)
      }
      if (staffIds.length > 1 && !ctx.isAdmin) return json({ error: 'この操作は eWorks 管理者だけができます' }, 403)
      const { from, to } = monthRange(b.month)
      const last = to < todayJst() ? to : todayJst() // 今日までの日だけ
      const { data, error: e } = await supabase
        .from('works_shifts')
        .select(SHIFT_COLS)
        .in('staff_id', staffIds)
        .gte('work_date', from)
        .lte('work_date', last)
        .order('work_date')
      if (e) throw e
      shifts = (data || []).filter((s) => !s.actual_start || !s.actual_end)
    }
    // 月額の交通費は「この月の実績を予定通りに入力」で勤務体系から入れる（2026-12-08。手で直した月はそのまま）
    const monthFares = shiftIds ? {} : await applyMonthlyFares(supabase, b.month, await scheduledMonthlyFees(supabase, staffIds, b.month))
    if (!shifts.length) return json({ count: 0, shifts: [], fees: {}, month_fares: monthFares })
    const owners = [...new Set(shifts.map((s) => s.staff_id))]
    if (owners.length > 1 && !ctx.isAdmin) return json({ error: 'この勤務の時刻は入力できません' }, 403)
    if (!(await canInput(supabase, ctx, owners[0]))) return json({ error: 'この勤務の時刻は入力できません' }, 403)
    if (!ctx.isAdmin && shifts.some((s) => s.work_date > todayJst())) return json({ error: '先の日の実績は入力できません' }, 400)
    const changes = []
    const out = []
    for (const s of shifts) {
      // 入っている方はそのまま、空いている方だけ予定の時刻を入れる（勤務を指定したときは両方を予定どおりにする）
      const start = shiftIds || !s.actual_start ? hm(s.plan_start) : undefined
      const end = shiftIds || !s.actual_end ? hm(s.plan_end) : undefined
      const note = shiftIds ? proxyNote(ctx, s, b.note, '予定通り') : '予定通り'
      const c = actualChange(s, { start, end }, { method: 'manual', actorId: ctx.user.id, note })
      out.push({ id: s.id, actual_start: start ?? hm(s.actual_start), actual_end: end ?? hm(s.actual_end) })
      if (c) changes.push({ shift: s, ...c })
    }
    // 交通費も勤務体系どおりに入れる（2026-12-08 依頼元の要望）。実績の書き込みと同時に進める
    const [, fees] = await Promise.all([writeActuals(supabase, changes), fillScheduledFares(supabase, shifts)])
    if (!shiftIds) {
      const { data: st } = await supabase.from('works_staff').select('code').in('id', owners)
      const codes = (st || []).map((r) => r.code).sort()
      await log(supabase, ctx, `実績を予定通りに一括入力: ${codes.length > 3 ? `${codes.length} 名` : codes.join('・')} ${b.month}（${changes.length} 件）`)
    }
    return json({ count: changes.length, shifts: out, fees, month_fares: monthFares })
  } catch (err) {
    console.error('works actuals plan 失敗:', err)
    return json({ error: '処理に失敗しました' }, 500)
  }
}

// その日の交通費が未入力の日に、勤務体系の曜日別の金額を入れる（手で入れた金額は変えない）。入れた分を返す { staff_id: { 日付: 円 } }
async function fillScheduledFares(supabase, shifts) {
  try {
    const byStaff = {}
    for (const s of shifts) (byStaff[s.staff_id] ||= new Set()).add(s.work_date)
    const fees = await scheduledFees(supabase, Object.fromEntries(Object.entries(byStaff).map(([k, v]) => [k, [...v]])))
    const staffIds = Object.keys(fees).filter((k) => Object.keys(fees[k]).length)
    if (!staffIds.length) return {}
    const dates = [...new Set(staffIds.flatMap((k) => Object.keys(fees[k])))]
    const { data: have } = await supabase.from('works_days').select('staff_id, work_date').in('staff_id', staffIds).in('work_date', dates)
    const taken = new Set((have || []).map((r) => `${r.staff_id}|${r.work_date}`))
    const now = new Date().toISOString()
    const rows = []
    const done = {}
    for (const k of staffIds) {
      for (const [d, fee] of Object.entries(fees[k])) {
        if (taken.has(`${k}|${d}`)) continue
        rows.push({ staff_id: k, work_date: d, transport_fee: fee, transport_note: '曜日別（勤務体系）', transport_auto: true, updated_at: now })
        ;(done[k] ||= {})[d] = fee
      }
    }
    if (!rows.length) return {}
    const { error } = await supabase.from('works_days').insert(rows)
    if (error) {
      console.error('works_days 予定通りの交通費の反映に失敗:', error.message)
      return {}
    }
    return done
  } catch (e) {
    console.error('works 予定通りの交通費の反映に失敗:', e)
    return {}
  }
}

// 日報（タスク管理）の作業者・作業時間を、その担当のスタッフのその日の勤務に写す。
//   午前・午後の担当が同じなら出勤・退勤とも、違えば午前の担当に出勤・午後の担当に退勤を入れる。
//   入力方法が self / proxy のスタッフだけ（QR の人は打刻が正）。テレワークの日は写さない（本人が入力）。
//   時刻は打刻と同じきまり（30 分単位に丸め、予定の範囲にそろえる。6-5）。
//   時刻が新しく入った・変わったときは、「予定通り」と同じくその日の交通費（未入力のときだけ）も勤務体系から入れる（2026-12-23）。
//   時刻が変わらない保存では入れない（手で消した交通費を入れ直さないため）。失敗しても日報の保存は止めない
export async function syncFromReport(report) {
  try {
    if (!report?.report_date) return
    const names = [report.worker_am, report.worker_pm].map((n) => (n || '').trim())
    if (!names[0] && !names[1]) return
    const supabase = getAdminClient()
    const { data: staff } = await supabase
      .from('works_staff')
      .select('id, report_name, punch_method')
      .in('report_name', [...new Set(names.filter(Boolean))])
      .in('punch_method', ['self', 'proxy'])
    if (!staff?.length) return
    const { data: settings } = await supabase.from('works_settings').select('rounding_minutes').eq('id', 1).maybeSingle()
    const unit = Number(settings?.rounding_minutes) || 30
    for (const st of staff) {
      const doStart = names[0] === st.report_name && report.work_start
      const doEnd = names[1] === st.report_name && report.work_end
      if (!doStart && !doEnd) continue
      const { data: shifts } = await supabase
        .from('works_shifts')
        .select(`${SHIFT_COLS}, site:works_sites(name)`)
        .eq('staff_id', st.id)
        .eq('work_date', report.report_date)
        .order('plan_start')
      // テレワークは現場で判定（印だけの過去分も含む）。site は更新に混ぜないよう外す
      const work = (shifts || []).filter((s) => !shiftIsTelework(s, s.site?.name)).map(({ site: _site, ...s }) => s)
      if (!work.length) continue
      const first = work[0]
      const lastShift = work[work.length - 1]
      let changed = false
      if (first.id === lastShift.id) {
        changed = await writeActual(
          supabase,
          first,
          {
            start: doStart ? adoptedTime('in', hm(report.work_start), first, unit) : undefined,
            end: doEnd ? adoptedTime('out', hm(report.work_end), first, unit) : undefined,
          },
          { method: 'report', note: '日報から' }
        )
      } else {
        if (doStart) changed = await writeActual(supabase, first, { start: adoptedTime('in', hm(report.work_start), first, unit) }, { method: 'report', note: '日報から' })
        if (doEnd) changed = (await writeActual(supabase, lastShift, { end: adoptedTime('out', hm(report.work_end), lastShift, unit) }, { method: 'report', note: '日報から' })) || changed
      }
      if (changed) await fillScheduledFares(supabase, [first])
    }
  } catch (err) {
    console.error('works 日報からの反映に失敗:', err)
  }
}
