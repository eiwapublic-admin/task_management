// 勤怠管理（eWorks）の予定（Phase 2。docs/eworks-plan.md 7章）
//
//   GET    /api/works/shifts?month=YYYY-MM&staff_id=<uuid|all> … 月の予定（本人は自分の分だけ）
//   POST   /api/works/shifts/generate { month, staff_id? }      … 勤務体系から予定を作る（管理者）
//   POST   /api/works/shifts   { staff_id, work_date, site_id, plan_start, plan_end, note } … 手で追加（管理者。telework は現場から決める）
//   PATCH  /api/works/shifts   { id, … }                        … 手で変更（管理者）
//   DELETE /api/works/shifts?id=…                                … 削除（管理者）
//   日別の交通費は days.js（GET の days に含める）
//
// 自動作成のきまり（現行「予定一括作成」と同じ＋保護）:
//   ・その日に有効な勤務体系（適用開始日が最も新しいもの）の曜日別パターンで 1 日 1 件
//   ・曜日別が全部空なら、標準の出退勤パターンを月〜金に入れる
//   ・祝日は勤務体系の「祝日」の行、日報カレンダーの休館日（日曜・祝日以外）は「休館日」の行のパターン（2026-12-08。
//     それまでの「祝日も勤務する」「休館日も勤務する」のチェックの置き換え）。設定の会社休日は入れない
//   ・入社日より前は入れない。在籍（active）のスタッフだけ
//   ・手で追加・変更した日（source='manual'）は上書きしない
//
// テレワーク（2026-12-25 依頼元の要望で「テレワーク」のチェック欄を廃止）:
//   現場の選択肢（例: 990001 テレワーク）で指定する。名称に「テレワーク」を含む現場の予定は works_shifts.telework を自動で true、
//   それ以外は false にする（自己申告の打刻・日報からの写しの除外・出勤簿の備考はこの列を見る）。列は過去の取込データの印として残す
import { json } from '../http.js'
import { fetchHolidays } from '../holidays.js'
import { closedDaysInRange } from '../closedDays.js'
import { getAdminClient } from '../supabase-admin.js'
import { requireWorks } from './auth.js'
import { log } from './masters.js'
import { loadMonthDays, loadMonthFares } from './days.js'
import { loadSummaryInputs, monthSummaries } from './summary.js'
import { pushToStaff } from './push.js'
import { addMonths, dow, monthRange, overtimeHoliday, shiftMinutes, todayJst } from './time.js'

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const TIME_RE = /^([01]?\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/

// 日付に有効な勤務体系（schedules は valid_from の昇順）
function scheduleAt(schedules, date) {
  let found = null
  for (const s of schedules) if (s.valid_from <= date) found = s
  return found
}

// 勤務体系の行（2026-12-08 依頼元の要望で「祝日」「休館日」の行を追加）
//   0〜6 = 日〜土、7 = 祝日、8 = 休館日（日報カレンダーの休館日のうち日曜・祝日以外。年末年始など）
//   祝日・休館日の行の出勤パターンは special_patterns.holiday / .closed: null = 休み、'weekday' = 曜日どおり、uuid = そのパターン
//   休日勤務扱い（holiday_weekdays）・交通費（weekday_transport_fees）も同じ番号で持つ
export const SLOT_HOLIDAY = 7
export const SLOT_CLOSED = 8
const SPECIAL_KEY = { [SLOT_HOLIDAY]: 'holiday', [SLOT_CLOSED]: 'closed' }

export function slotOf(date, { holidays = {}, closedDays = new Set() } = {}) {
  if (holidays[date]) return SLOT_HOLIDAY
  const w = dow(date)
  if (w !== 0 && closedDays.has(date)) return SLOT_CLOSED
  return w
}

// その日の勤務体系の行 → { slot, patternId, holiday（休日勤務扱い）, fee（交通費） }
export function dayRule(sch, date, ctx) {
  const slot = slotOf(date, ctx)
  const w = dow(date)
  const hol = (sch?.holiday_weekdays || []).map(Number)
  const fees = sch?.weekday_transport_fees || []
  // 勤務場所: その行の例外の現場（2026-12-08）、なければ主な現場
  const sites = sch?.weekday_site_ids || []
  const main = sch?.main_site_id || null
  if (slot < 7) return { slot, patternId: sch?.weekday_pattern_ids?.[w] || null, holiday: hol.includes(w), fee: fees[w] || null, siteId: sites[w] || main }
  const v = (sch?.special_patterns || {})[SPECIAL_KEY[slot]] || null
  if (v === 'weekday') {
    return { slot, patternId: sch?.weekday_pattern_ids?.[w] || null, holiday: hol.includes(slot) || hol.includes(w), fee: fees[slot] || fees[w] || null, siteId: sites[slot] || sites[w] || main }
  }
  return { slot, patternId: v, holiday: hol.includes(slot), fee: fees[slot] || null, siteId: sites[slot] || main }
}

// 予定勤務日以外の日か（その日の勤務時間を休日時間として数える。2026-12-08）
//   勤務体系でその日の行（曜日・祝日・休館日）が「休み」の日、会社休日、それと「休日勤務」にチェックした行の日
//   offDays: { 日付: '休館日' | '会社休日' }。勤務体系が無い日は判定できないので false
export function isHolidayDay(date, { sch, holidays = {}, offDays = {} }) {
  if (!sch) return false
  if (offDays[date] === '会社休日') return true
  const closedDays = new Set(Object.keys(offDays).filter((d) => offDays[d] === '休館日'))
  const r = dayRule(sch, date, { holidays, closedDays })
  return !r.patternId || r.holiday
}

// 1 人 1 か月分の自動作成の行を組み立てる（DB に触らない。テストしやすいよう分けている）
export function buildStaffMonth({ staff, schedules, patterns, teleworkSites = new Set(), holidays, companyHolidays, closedDays = new Set(), month }) {
  const { from, days } = monthRange(month)
  const rows = []
  let anyScheduleInMonth = false
  const ym = from.slice(0, 7)
  for (let d = 1; d <= days; d++) {
    const date = `${ym}-${String(d).padStart(2, '0')}`
    if (staff.hired_on && date < staff.hired_on) continue
    if (companyHolidays.has(date)) continue
    const sch = scheduleAt(schedules, date)
    if (sch) anyScheduleInMonth = true
    const rule = dayRule(sch, date, { holidays, closedDays })
    const pid = rule.patternId
    if (!pid) continue
    const p = patterns.get(pid)
    if (!p) continue
    rows.push({
      work_date: date,
      site_id: rule.siteId,
      pattern_id: pid,
      plan_start: p.start_time.slice(0, 5),
      plan_end: p.end_time.slice(0, 5),
      telework: !!rule.siteId && teleworkSites.has(rule.siteId),
      fee: rule.fee,
    })
  }
  let reason = null
  if (rows.length === 0) {
    if (!schedules.length) reason = '勤務体系が未登録'
    else if (!anyScheduleInMonth) reason = `勤務体系の適用開始日（${schedules[0].valid_from}）より前の月`
    else reason = 'この月に予定の日がない（曜日・祝日・入社日による）'
  }
  return { rows, reason }
}

// 自動作成の予定を作り直す。出勤・退勤の記録（実績）が入っている日は、予定も実績もそのまま残す
//   （以前は DB 関数 works_replace_auto_shifts で月の自動作成分をすべて消していたため、実績まで消えていた。2026-11-24）
//   手で追加・変更した日（source=manual）も今までどおり残す
// 自動の予定を作り直す（手で入れた日・実績がある日は残す）
//   rowsByStaff: Map(staff_id → 行の配列)。2026-12-09 全員分をまとめて 削除 1 回・読み 1 回・追加 数回 にした
//   （1 人ずつ 3 回ずつ送ると Workers 無料プランの 1 回あたり 50 サブリクエストを超えて途中で止まったため）
const INSERT_CHUNK = 500

// 名称に「テレワーク」を含む現場がテレワーク
export const isTeleworkSiteName = (name) => String(name || '').includes('テレワーク')
// 読むときの判定: 現場がテレワークなら印が無くてもテレワーク（2026-12-25 依頼元「テレワークは現場のみで表現」。
//   印は過去の取込データ・チェック欄廃止前に付けた分のために残す）
export const shiftIsTelework = (shift, siteName) => !!shift.telework || isTeleworkSiteName(siteName)

async function teleworkSiteIds(supabase) {
  const { data, error } = await supabase.from('works_sites').select('id, name')
  if (error) throw error
  return new Set((data || []).filter((x) => isTeleworkSiteName(x.name)).map((x) => x.id))
}

async function replaceAutoShifts(supabase, rowsByStaff, from, to) {
  const ids = [...rowsByStaff.keys()]
  if (!ids.length) return new Map()
  const { error: e1 } = await supabase
    .from('works_shifts')
    .delete()
    .in('staff_id', ids)
    .eq('source', 'auto')
    .gte('work_date', from)
    .lte('work_date', to)
    .is('actual_start', null)
    .is('actual_end', null)
  if (e1) throw e1
  // 残った予定（手で入れた日・実績がある日）。1 か月全員分でも数百件なので 1000 件の上限に収まる
  const { data: keep, error: e2 } = await supabase.from('works_shifts').select('staff_id, work_date').in('staff_id', ids).gte('work_date', from).lte('work_date', to).limit(5000)
  if (e2) throw e2
  const taken = new Set((keep || []).map((r) => `${r.staff_id}:${r.work_date}`))
  const counts = new Map()
  const add = []
  for (const [staffId, rows] of rowsByStaff) {
    const mine = rows.filter((r) => !taken.has(`${staffId}:${r.work_date}`)).map(({ fee: _fee, ...r }) => ({ staff_id: staffId, ...r, source: 'auto' }))
    counts.set(staffId, mine.length)
    add.push(...mine)
  }
  for (let i = 0; i < add.length; i += INSERT_CHUNK) {
    const { error: e3 } = await supabase.from('works_shifts').insert(add.slice(i, i + INSERT_CHUNK))
    if (e3) throw e3
  }
  return counts
}

async function loadSettings(supabase) {
  const { data } = await supabase.from('works_settings').select('*').eq('id', 1).maybeSingle()
  return data || { break_windows: [{ start: '12:00', end: '13:00' }], company_holidays: [] }
}

// 会社の休日 = 日報カレンダーの休館日（closed_days。タスク管理と共有）＋ 設定の会社休日。{ 日付: 表示名 }
//   日曜・祝日の自動の休館日も含む（2026-11-25。worker/lib/closedDays.js の closedDaysInRange で読んだもの）
function companyHolidaysFrom(closed, month, settings) {
  const out = {}
  for (const d of closed) out[d] = '休館日'
  for (const d of settings.company_holidays || []) if (d.startsWith(month)) out[d] = '会社休日'
  return out
}

async function holidaysOf(month) {
  const all = await fetchHolidays()
  const out = {}
  for (const [d, name] of Object.entries(all)) if (d.startsWith(month)) out[d] = name
  return out
}

// 月の予定（勤務区間）を、現場名・休憩を引いた時間つきで読む。staffIds を省くと全員。
//   GET /api/works/shifts と出勤簿（sheets.js）の共通部分。実績（actual_*）がそろった区間は actual_minutes も付ける
//   2026-12-09 表示を速くするため、設定・勤務体系も予定と同時に読む（順番待ちをなくす）。settings は値か Promise
export async function loadMonthShifts(supabase, month, { staffIds = null, settings = null } = {}) {
  const { from, to } = monthRange(month)
  let q = supabase
    .from('works_shifts')
    .select('id, staff_id, work_date, site_id, pattern_id, plan_start, plan_end, actual_start, actual_end, telework, source, note, plan_changed_at, overtime_minutes, holiday_minutes')
    .gte('work_date', from)
    .lte('work_date', to)
    .order('work_date')
    .order('plan_start')
  if (staffIds) q = q.in('staff_id', staffIds)
  // 勤務体系は全員分でも 60 件ほどなので、予定を待たずに読む
  let sq = supabase.from('works_staff_schedules').select('*').order('valid_from')
  if (staffIds) sq = sq.in('staff_id', staffIds)
  const [{ data: shifts, error: e1 }, holidays, closed, { data: sites }, { data: schedules }, st] = await Promise.all([
    q,
    holidaysOf(month).catch(() => ({})),
    closedDaysInRange(supabase, from, to),
    supabase.from('works_sites').select('id, code, name'),
    sq,
    Promise.resolve(settings || loadSettings(supabase)),
  ])
  if (e1) throw e1
  settings = st
  const companyHolidays = companyHolidaysFrom(closed, month, settings)
  const siteMap = new Map((sites || []).map((s) => [s.id, s]))
  const schBy = new Map()
  for (const x of schedules || []) (schBy.get(x.staff_id) || schBy.set(x.staff_id, []).get(x.staff_id)).push(x)
  const items = shifts.map((s) => {
    const mineSch = schBy.get(s.staff_id) || []
    const sch = scheduleAt(mineSch, s.work_date)
    // 例外の休憩は、勤務体系の適用開始日より前の日（FileMaker から移した過去の月など）も最初の勤務体系のものを使う（2026-12-08）
    const override = ((sch || mineSch[0])?.break_overrides || []).find((o) => o.dow === dow(s.work_date)) || null
    const opts = { windows: settings.break_windows || [], override }
    const calc = shiftMinutes(s.plan_start, s.plan_end, opts)
    const site = siteMap.get(s.site_id)
    const actualStart = s.actual_start ? s.actual_start.slice(0, 5) : null
    const actualEnd = s.actual_end ? s.actual_end.slice(0, 5) : null
    const actualMinutes = actualStart && actualEnd && actualStart < actualEnd ? shiftMinutes(actualStart, actualEnd, opts).minutes : null
    const holidayDay = isHolidayDay(s.work_date, { sch, holidays, offDays: companyHolidays })
    const oh = overtimeHoliday({ ...s, plan_start: s.plan_start.slice(0, 5), plan_end: s.plan_end.slice(0, 5), actual_start: actualStart, actual_end: actualEnd, actual_minutes: actualMinutes, minutes: calc.minutes }, holidayDay)
    return {
      ...s,
      plan_start: s.plan_start.slice(0, 5),
      plan_end: s.plan_end.slice(0, 5),
      actual_start: actualStart,
      actual_end: actualEnd,
      site: site ? { code: site.code, name: site.name } : null,
      telework: shiftIsTelework(s, site?.name),
      minutes: calc.minutes,
      break_minutes: calc.breakMinutes,
      warn_no_break: calc.warnNoBreak,
      actual_minutes: actualMinutes,
      // 残業・休日時間（分）。overtime / holiday が使う値（手で直した値か自動計算）、*_auto が自動計算、normal が通常時間
      //   overtime_minutes / holiday_minutes（DB の値）が null なら自動計算のまま
      holiday_day: holidayDay,
      overtime: oh.overtime,
      holiday: oh.holiday,
      overtime_auto: oh.overtime_auto,
      holiday_auto: oh.holiday_auto,
      normal: oh.normal,
    }
  })
  return { items, holidays, companyHolidays, settings }
}

// 勤務体系に登録した曜日別の交通費を、指定した日の分だけ求める（「予定通り」で実績を入れたときに使う。2026-12-08）
//   datesByStaff: { staff_id: [日付...] } → { staff_id: { 日付: 円 } }。読み込みは全員分まとめて 1 回ずつ
export async function scheduledFees(supabase, datesByStaff) {
  const ids = Object.keys(datesByStaff)
  const all = ids.flatMap((k) => datesByStaff[k]).sort()
  if (!all.length) return {}
  const [{ data: schedules }, holidays, closed] = await Promise.all([
    supabase.from('works_staff_schedules').select('staff_id, valid_from, weekday_pattern_ids, special_patterns, holiday_weekdays, weekday_transport_fees, weekday_site_ids, main_site_id').in('staff_id', ids).order('valid_from'),
    fetchHolidays().catch(() => ({})),
    closedDaysInRange(supabase, all[0], all[all.length - 1]),
  ])
  const closedDays = new Set(closed)
  const out = {}
  for (const k of ids) {
    const mine = (schedules || []).filter((x) => x.staff_id === k)
    for (const d of datesByStaff[k]) {
      const sch = scheduleAt(mine, d)
      if (!sch) continue
      const fee = dayRule(sch, d, { holidays, closedDays }).fee
      if (fee) (out[k] ||= {})[d] = Number(fee)
    }
  }
  return out
}

// 勤務体系の月額の交通費（月初に有効な勤務体系。月の途中から始まる人はその月の最初の勤務体系）{ staff_id: 円 | null }
//   「この月の実績を予定通りに入力」で月額の欄に入れる（2026-12-08）
export async function scheduledMonthlyFees(supabase, staffIds, month) {
  const { from, to } = monthRange(month)
  const { data } = await supabase.from('works_staff_schedules').select('staff_id, valid_from, monthly_transport_fee').in('staff_id', staffIds).lte('valid_from', to).order('valid_from')
  const out = {}
  for (const id of staffIds) {
    const mine = (data || []).filter((x) => x.staff_id === id)
    if (!mine.length) continue
    const sch = scheduleAt(mine, from) || mine[0]
    out[id] = sch?.monthly_transport_fee || null
  }
  return out
}

// 予定を作る。staffIds を省くと在籍の全員
export async function generateMonth(supabase, month, { staffIds = null, actor = null } = {}) {
  const { from, to } = monthRange(month)
  // 読み込みは順番に待たず同時に送る（2026-12-09。Supabase はシドニーで 1 往復 100ms 以上かかるため）
  let q = supabase.from('works_staff').select('id, code, name, status, hired_on, closed_day_work').eq('status', 'active').order('code')
  if (staffIds) q = q.in('id', staffIds)
  // 勤務体系は全員分でも 60 件ほどなので、スタッフを待たずに読む（在籍外の人の分は下で使わない）
  let sq = supabase.from('works_staff_schedules').select('*').lte('valid_from', to).order('valid_from')
  if (staffIds) sq = sq.in('staff_id', staffIds)
  // 適用開始日がこの月より後の勤務体系も読む（「未登録」ではなく「適用開始日より前の月」と正しく出すため）
  let lq = supabase.from('works_staff_schedules').select('staff_id, valid_from').gt('valid_from', to).order('valid_from')
  if (staffIds) lq = lq.in('staff_id', staffIds)
  const [settings, holidays, { data: staffList, error: e1 }, { data: schedules, error: e2 }, { data: later, error: e4 }, { data: pats, error: e3 }, closed, teleworkSites] = await Promise.all([
    loadSettings(supabase),
    // 祝日が取れないときは作らない（祝日に予定が入ってしまうのを防ぐ）
    holidaysOf(month),
    q,
    sq,
    lq,
    supabase.from('works_shift_patterns').select('id, name, start_time, end_time'),
    closedDaysInRange(supabase, from, to),
    teleworkSiteIds(supabase),
  ])
  if (e1) throw e1
  if (e2) throw e2
  if (e4) throw e4
  if (e3) throw e3
  const patterns = new Map(pats.map((p) => [p.id, p]))
  const offDays = companyHolidaysFrom(closed, month, settings)
  const companyHolidays = new Set(Object.keys(offDays).filter((d) => offDays[d] === '会社休日'))
  const closedDays = new Set(Object.keys(offDays).filter((d) => offDays[d] === '休館日'))

  const created = []
  const skipped = []
  const rowsByStaff = new Map()
  const done = []
  for (const s of staffList) {
    const mine = schedules.filter((x) => x.staff_id === s.id)
    const { rows, reason } = buildStaffMonth({ staff: s, schedules: mine, patterns, teleworkSites, holidays, companyHolidays, closedDays, month })
    // この月に使える勤務体系が無いときは、今ある予定に手を付けない（2026-11-24: 予定と実績が消えた不具合の対策）
    if (!mine.length) {
      const next = later.find((x) => x.staff_id === s.id)
      skipped.push({ code: s.code, name: s.name, reason: next ? `勤務体系の適用開始日（${next.valid_from}）より前の月のため、今の予定をそのまま残しました` : '勤務体系が未登録のため、今の予定をそのまま残しました' })
      continue
    }
    // 交通費は予定の作成では入れない（2026-12-08 依頼元の要望）。実績を「予定通り」で入れるときに勤務体系から入れる（actuals.js）
    rowsByStaff.set(s.id, rows)
    done.push({ s, reason })
  }
  const counts = await replaceAutoShifts(supabase, rowsByStaff, from, to)
  for (const { s, reason } of done) {
    if (reason) skipped.push({ code: s.code, name: s.name, reason })
    else created.push({ code: s.code, name: s.name, days: counts.get(s.id) || 0 })
  }
  await log(supabase, actor ? { user: actor } : null, `${month} の予定を作成: ${created.length} 名${skipped.length ? `（予定なし ${skipped.length} 名）` : ''}`)
  return { month, created, skipped }
}

// Cron（毎日 0:00 JST）から呼ぶ。設定の「予定を作る日」以降で、まだ翌月分を作っていなければ作る
export async function autoCreateNextMonth() {
  const supabase = getAdminClient()
  const settings = await loadSettings(supabase)
  const today = todayJst()
  const next = addMonths(today.slice(0, 7), 1)
  if (Number(today.slice(8, 10)) < (settings.schedule_create_day || 20)) return null
  if (settings.last_auto_month === next) return null
  const result = await generateMonth(supabase, next)
  await supabase.from('works_settings').update({ last_auto_month: next }).eq('id', 1)
  return result
}

export async function handleGenerate(req) {
  const { ctx, error } = await requireWorks(req, { admin: true })
  if (error) return error
  const b = await req.json().catch(() => ({}))
  if (!MONTH_RE.test(String(b.month || ''))) return json({ error: '月が正しくありません' }, 400)
  if (b.staff_id && !UUID_RE.test(b.staff_id)) return json({ error: 'スタッフが正しくありません' }, 400)
  try {
    return json(await generateMonth(getAdminClient(), b.month, { staffIds: b.staff_id ? [b.staff_id] : null, actor: ctx.user }))
  } catch (err) {
    console.error('works generate 失敗:', err)
    return json({ error: `予定を作れませんでした（${err.message || '不明なエラー'}）` }, 500)
  }
}

// 時刻・現場・テレワークのどれかが変わったか（メモだけの変更は本人へ知らせない）
function planChanged(cur, row) {
  if (!cur) return false
  if (row.work_date !== undefined && row.work_date !== cur.work_date) return true
  if (row.plan_start !== undefined && row.plan_start !== cur.plan_start.slice(0, 5)) return true
  if (row.plan_end !== undefined && row.plan_end !== cur.plan_end.slice(0, 5)) return true
  if (row.site_id !== undefined && (row.site_id || null) !== (cur.site_id || null)) return true
  if (row.telework !== undefined && !!row.telework !== !!cur.telework) return true
  return false
}

// 予定変更の本人通知（13-1 の 10）。今日以降の予定だけ。失敗しても保存は止めない
async function notifyPlanChange(supabase, shift, title) {
  try {
    if (!shift?.work_date || shift.work_date < todayJst()) return
    const d = shift.work_date
    await pushToStaff(supabase, shift.staff_id, {
      title,
      body: `${Number(d.slice(5, 7))}月${Number(d.slice(8))}日 ${String(shift.plan_start).slice(0, 5)}〜${String(shift.plan_end).slice(0, 5)}　カレンダーで確かめてください`,
      url: `/calendar?month=${d.slice(0, 7)}`,
    })
  } catch (err) {
    console.error('works 予定変更の通知に失敗:', err)
  }
}

// 予定の現場がテレワークの現場か（手で追加・変更するとき）
async function siteIsTelework(supabase, siteId) {
  if (!siteId) return false
  const { data, error } = await supabase.from('works_sites').select('name').eq('id', siteId).maybeSingle()
  if (error) throw error
  return isTeleworkSiteName(data?.name)
}

function pickShift(b) {
  const row = {}
  if (b.work_date !== undefined) {
    if (!DATE_RE.test(String(b.work_date))) throw new Error('日付が正しくありません')
    row.work_date = b.work_date
  }
  for (const k of ['plan_start', 'plan_end']) {
    if (b[k] !== undefined) {
      if (!TIME_RE.test(String(b[k]))) throw new Error('時刻が正しくありません')
      row[k] = String(b[k]).slice(0, 5)
    }
  }
  if (row.plan_start && row.plan_end && row.plan_start >= row.plan_end) throw new Error('終了は開始より後にしてください')
  if (b.site_id !== undefined) {
    if (b.site_id && !UUID_RE.test(b.site_id)) throw new Error('現場が正しくありません')
    row.site_id = b.site_id || null
  }
  if (b.note !== undefined) row.note = b.note ? String(b.note).trim().slice(0, 200) || null : null
  return row
}

export async function handleShifts(req) {
  const { ctx, error } = await requireWorks(req)
  if (error) return error
  const supabase = getAdminClient()
  const url = new URL(req.url)

  if (req.method === 'GET') {
    const month = url.searchParams.get('month')
    if (!MONTH_RE.test(String(month || ''))) return json({ error: '月が正しくありません' }, 400)
    let staffId = url.searchParams.get('staff_id') || (ctx.staff ? ctx.staff.id : 'all')
    if (!ctx.isAdmin) {
      if (!ctx.staff) return json({ error: 'スタッフ情報が紐づいていません。管理者にお問い合わせください' }, 403)
      staffId = ctx.staff.id
    } else if (staffId !== 'all' && !UUID_RE.test(staffId)) {
      return json({ error: 'スタッフが正しくありません' }, 400)
    }
    // 2026-12-09 表示を速くするため、必要な読み込みをすべて同時に始める（Worker とデータベースの往復を順番に待たない）
    const staffIds = staffId === 'all' ? null : [staffId]
    const { from, to } = monthRange(month)
    let lq = supabase.from('works_leaves').select('id, staff_id, leave_date, kind').gte('leave_date', from).lte('leave_date', to)
    if (staffIds) lq = lq.in('staff_id', staffIds)
    const settingsP = loadSettings(supabase)
    const inputsP = loadSummaryInputs(supabase, month, staffIds)
    const [{ items, holidays, companyHolidays, settings }, days, monthFares, { data: leaveRows }, staffRes] = await Promise.all([
      loadMonthShifts(supabase, month, { staffIds, settings: settingsP }),
      loadMonthDays(supabase, month, staffIds),
      loadMonthFares(supabase, month, staffIds),
      lq,
      ctx.isAdmin ? supabase.from('works_staff').select('id, code, name, status, punch_method').neq('status', 'retired').order('code') : { data: null },
    ])
    // 月のまとめ（通常・残業・休日、皆勤、交通費、有休。2026-12-08）{ [staff_id]: {...} }
    const summary = await monthSummaries(supabase, month, { items, staffIds, days, monthFares, settings, inputs: inputsP }).catch((err) => {
      console.error('works 月のまとめに失敗:', err)
      return {}
    })
    // 有休・特休の取得日 { [staff_id]: { [日付]: { paid: id, special: id } } }（日の詳細のボタン・カレンダーの印。2026-12-08）
    const leaves = {}
    for (const r of leaveRows || []) (((leaves[r.staff_id] ||= {})[r.leave_date] ||= {})[r.kind] = r.id)
    const staff = staffRes.data
    return json({
      month,
      staff_id: staffId,
      items,
      holidays,
      company_holidays: companyHolidays,
      // 日別の交通費 { [staff_id]: { [日付]: { transport_fee, transport_note } } }
      days,
      // 月額の交通費 { [staff_id]: { transport_fee, transport_note, transport_auto } }。その月の交通費 = 月額 + 日別の合計
      month_fares: monthFares,
      leaves,
      summary,
      perfect_attendance_amount: settings.perfect_attendance_amount ?? 3000,
      staff,
      last_auto_month: ctx.isAdmin ? settings.last_auto_month || null : undefined,
    })
  }

  if (!ctx.isAdmin) return json({ error: 'この操作は eWorks 管理者だけができます' }, 403)
  try {
    if (req.method === 'POST') {
      const b = await req.json().catch(() => ({}))
      if (!UUID_RE.test(String(b.staff_id || ''))) return json({ error: 'スタッフが正しくありません' }, 400)
      const row = pickShift(b)
      if (!row.work_date || !row.plan_start || !row.plan_end) return json({ error: '日付と時刻を入力してください' }, 400)
      row.telework = await siteIsTelework(supabase, row.site_id)
      const { data, error: e } = await supabase
        .from('works_shifts')
        .insert({ ...row, staff_id: b.staff_id, source: 'manual', created_by: ctx.user.id, plan_changed_at: new Date().toISOString() })
        .select('*')
        .single()
      if (e) throw e
      await log(supabase, ctx, `予定を追加: ${row.work_date} ${row.plan_start}〜${row.plan_end}`)
      await notifyPlanChange(supabase, data, '予定が追加されました')
      return json({ item: data })
    }
    if (req.method === 'PATCH') {
      const b = await req.json().catch(() => ({}))
      if (!UUID_RE.test(String(b.id || ''))) return json({ error: 'id が正しくありません' }, 400)
      const row = pickShift(b)
      const { data: cur } = await supabase.from('works_shifts').select('plan_start, plan_end, site_id, telework, work_date').eq('id', b.id).maybeSingle()
      if (!cur) return json({ error: '予定が見つかりません' }, 404)
      const start = row.plan_start || cur.plan_start.slice(0, 5)
      const end = row.plan_end || cur.plan_end.slice(0, 5)
      if (start >= end) return json({ error: '終了は開始より後にしてください' }, 400)
      if (row.site_id !== undefined) row.telework = await siteIsTelework(supabase, row.site_id)
      // 手で直した予定は、再作成で上書きしないよう manual にする
      const { data, error: e } = await supabase
        .from('works_shifts')
        .update({ ...row, source: 'manual', updated_at: new Date().toISOString(), ...(planChanged(cur, row) ? { plan_changed_at: new Date().toISOString() } : {}) })
        .eq('id', b.id)
        .select('*')
        .single()
      if (e) throw e
      await log(supabase, ctx, `予定を変更: ${data.work_date} ${start}〜${end}`)
      if (planChanged(cur, row)) await notifyPlanChange(supabase, data, '予定が変更されました')
      return json({ item: data })
    }
    if (req.method === 'DELETE') {
      const id = url.searchParams.get('id')
      if (!UUID_RE.test(String(id || ''))) return json({ error: 'id が正しくありません' }, 400)
      const { data, error: e } = await supabase.from('works_shifts').delete().eq('id', id).select('staff_id, work_date, plan_start, plan_end').maybeSingle()
      if (e) throw e
      await log(supabase, ctx, `予定を削除: ${data?.work_date || ''}`)
      if (data) await notifyPlanChange(supabase, data, '予定が取り消されました')
      return json({ ok: true })
    }
  } catch (err) {
    if (err instanceof Error && !err.code) return json({ error: err.message }, 400)
    throw err
  }
  return json({ error: 'Method Not Allowed' }, 405)
}
