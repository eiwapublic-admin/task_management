// 月のまとめ（2026-12-08 依頼元の要望。FileMaker の「勤務表月締め一覧」と出勤簿 月締めの右下の総括表）
//   スタッフごとに、予定・実績の日数、通常・残業・休日の時間、皆勤手当、交通費（月額＋日別）、有給・特別休暇を返す。
//   GET /api/works/shifts（summary）と出勤簿（sheets.js）で使う。
//
//   皆勤: 皆勤手当の対象のスタッフ（works_staff.perfect_attendance）で、予定の日数 ≦ 実績の日数ならオン。
//         実績の日数 = 出勤・退勤がそろった勤務のある日の数。有休にした日は実績が入らないので、予定 ＞ 実績になりオフに戻る。
//         有給休暇・特別休暇の日は、実績（予定どおりの時刻）があっても実績の日数に入れない（2026-12-08 依頼元の決定）。
//         時間は予定どおり働いたものとして数える（実績が無ければ予定の時間を通常時間に足す）
//         works_months.perfect_attendance に値があればそれを使う（FileMaker から移した月など）
import { leaveSummary, loadLeaves, split } from './leave.js'
import { monthRange } from './time.js'

export async function monthSummaries(supabase, month, { items, staffIds = null, days = {}, monthFares = {}, settings = {} }) {
  const { to } = monthRange(month)
  let sq = supabase.from('works_staff').select('id, code, name, status, hired_on, perfect_attendance').neq('status', 'retired')
  if (staffIds) sq = supabase.from('works_staff').select('id, code, name, status, hired_on, perfect_attendance').in('id', staffIds)
  let mq = supabase.from('works_months').select('staff_id, perfect_attendance').eq('month', month)
  if (staffIds) mq = mq.in('staff_id', staffIds)
  const [{ data: staff, error: e1 }, { data: months }, leaveRows] = await Promise.all([
    sq,
    mq,
    loadLeaves(supabase, staffIds?.length === 1 ? staffIds[0] : null).catch(() => []),
  ])
  if (e1) {
    console.error('works 月のまとめ: スタッフの読み込みに失敗', e1.message)
    return {}
  }
  const override = new Map((months || []).filter((r) => r.perfect_attendance != null).map((r) => [r.staff_id, r.perfect_attendance]))
  const leavesBy = split(leaveRows || [])
  const amount = Number(settings.perfect_attendance_amount ?? 3000)
  const out = {}
  for (const st of staff || []) {
    const mine = items.filter((s) => s.staff_id === st.id)
    const { paid = [], special = [] } = leavesBy[st.id] || {}
    const leaveDates = new Set([...paid, ...special].filter((d) => d.startsWith(month)))
    const planDays = new Set(mine.map((s) => s.work_date))
    const actualDays = new Set(mine.filter((s) => s.actual_start && s.actual_end && !leaveDates.has(s.work_date)).map((s) => s.work_date))
    const worked = mine.filter((s) => s.actual_minutes != null)
    const leaveOnly = mine.filter((s) => s.actual_minutes == null && leaveDates.has(s.work_date))
    const sum = (arr, f) => arr.reduce((a, s) => a + (f(s) || 0), 0)
    const fareDays = Object.values(days[st.id] || {}).reduce((a, d) => a + (d.transport_fee || 0), 0)
    const fareMonth = monthFares[st.id]?.transport_fee || 0
    const auto = planDays.size > 0 && actualDays.size >= planDays.size
    const perfect = st.perfect_attendance ? (override.has(st.id) ? override.get(st.id) : auto) : null
    const lv = leaveSummary(st, paid, special, to)
    out[st.id] = {
      plan_days: planDays.size,
      actual_days: actualDays.size, // 有休・特休の日は入れない
      leave_days: [...leaveDates].filter((d) => planDays.has(d)).length, // 予定のある日のうち有休・特休の日
      plan_minutes: sum(mine, (s) => s.minutes),
      actual_minutes: sum(worked, (s) => s.actual_minutes) + sum(leaveOnly, (s) => s.minutes),
      // 通常・残業・休日は実績のある勤務で数える（残業・休日を手で入れた勤務は実績がなくても数える）
      normal: sum(worked, (s) => s.normal) + sum(leaveOnly, (s) => s.minutes),
      overtime: sum(mine, (s) => s.overtime),
      holiday: sum(mine, (s) => s.holiday),
      perfect_eligible: !!st.perfect_attendance,
      perfect, // null は対象外
      perfect_auto: auto,
      perfect_overridden: override.has(st.id),
      perfect_amount: perfect ? amount : 0,
      fare_month: fareMonth,
      fare_days: fareDays,
      fare_total: fareMonth + fareDays,
      leave: {
        month_paid: lv.month_paid,
        month_special: lv.month_special,
        period: lv.period,
      },
    }
  }
  return out
}
