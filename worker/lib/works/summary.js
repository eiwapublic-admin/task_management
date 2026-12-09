// 月のまとめ（2026-12-08 依頼元の要望。FileMaker の「勤務表月締め一覧」と出勤簿 月締めの右下の総括表）
//   スタッフごとに、予定・実績の日数、通常・残業・休日の時間、皆勤手当、交通費（月額＋日別）、有給・特別休暇を返す。
//   GET /api/works/shifts（summary）と出勤簿（sheets.js）で使う。
//
//   皆勤: 皆勤手当の対象のスタッフ（works_staff.perfect_attendance）で、予定の日がすべて出勤（出勤・退勤がそろった日）か
//         有休・特休の日で、特休でない有休の日が 1 日までならオン（2026-12-09 依頼元の決定。FileMaker の過去の付け方:
//         特休は影響なし・有休 1 日まで皆勤あり・2 日以上でなし）。
//         実績の日数（actual_days）には有給休暇・特別休暇の日を入れない（2026-12-08）。
//         時間は予定どおり働いたものとして数える（実績が無ければ予定の時間を通常時間に足す）
//         works_months.perfect_attendance に値があればそれを使う（FileMaker から移した月など）
import { leaveSummary, loadLeaves, split } from './leave.js'
import { monthRange } from './time.js'

// 皆勤でいられる、特休でない有休の日数（2026-12-09）
export const PERFECT_PAID_ALLOWANCE = 1

// まとめに使う読み込み（スタッフ・月の手入力・有休の取得日）。予定の読み込みと同時に始められるよう分けた（2026-12-09 表示を速く）
export function loadSummaryInputs(supabase, month, staffIds = null) {
  let sq = supabase.from('works_staff').select('id, code, name, status, hired_on, perfect_attendance').neq('status', 'retired')
  if (staffIds) sq = supabase.from('works_staff').select('id, code, name, status, hired_on, perfect_attendance').in('id', staffIds)
  let mq = supabase.from('works_months').select('staff_id, perfect_attendance').eq('month', month)
  if (staffIds) mq = mq.in('staff_id', staffIds)
  return Promise.all([sq, mq, loadLeaves(supabase, staffIds?.length === 1 ? staffIds[0] : null).catch(() => [])]).then(
    ([{ data: staff, error }, { data: months }, leaveRows]) => ({ staff, error, months, leaveRows })
  )
}

export async function monthSummaries(supabase, month, { items, staffIds = null, days = {}, monthFares = {}, settings = {}, inputs = null }) {
  const { to } = monthRange(month)
  const { staff, error: e1, months, leaveRows } = await (inputs || loadSummaryInputs(supabase, month, staffIds))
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
    // 皆勤の自動判定（2026-12-09 依頼元の決定。FileMaker の過去の付け方にそろえる）:
    //   予定の日がすべて「出勤・退勤がそろった日」か「有休・特休の日」で、特休でない有休の日が 1 日まで
    const leaveOnPlan = [...leaveDates].filter((d) => planDays.has(d))
    const paidOnly = leaveOnPlan.filter((d) => !special.includes(d)).length
    const auto = planDays.size > 0 && actualDays.size + leaveOnPlan.length >= planDays.size && paidOnly <= PERFECT_PAID_ALLOWANCE
    const perfect = st.perfect_attendance ? (override.has(st.id) ? override.get(st.id) : auto) : null
    const lv = leaveSummary(st, paid, special, to)
    out[st.id] = {
      plan_days: planDays.size,
      actual_days: actualDays.size, // 有休・特休の日は入れない
      leave_days: leaveOnPlan.length, // 予定のある日のうち有休・特休の日
      paid_only_days: paidOnly, // そのうち特休でない有休の日（皆勤は 1 日まで）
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
