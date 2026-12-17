// スタッフ別の月の画面の「n月のまとめ」のうち、勤務と手当・交通費のカード（2026-12-08 依頼元の要望で日の詳細から移した）
//   有給休暇のカードは StaffLeavePanel が横に並べる。sm は GET /api/works/shifts の summary[スタッフ]
const h2 = (min) => ((min || 0) / 60).toFixed(2)
const yen = (n) => `${Number(n || 0).toLocaleString('ja-JP')}円`

function Row({ label, children, sub }) {
  return (
    <div className="works-sum-row">
      <span>{label}</span>
      <b>{children}{sub && <small className="works-muted">{sub}</small>}</b>
    </div>
  )
}

export default function MonthWorkCards({ sm }) {
  if (!sm) return null
  return (
    <>
      <div className="ui-card works-sum-card">
        <div className="works-sum-head">勤務</div>
        <Row label="勤務日数 実績／予定" sub={sm.leave_days ? `有休 ${sm.leave_days} 日は実績に数えない` : ''}>
          {sm.actual_days}／{sm.plan_days} 日
        </Row>
        <Row label="勤務時間 実績／予定">{h2(sm.actual_minutes)}／{h2(sm.plan_minutes)}</Row>
        <Row label="通常時間">{h2(sm.normal)}</Row>
        <Row label="残業時間">{h2(sm.overtime)}</Row>
        <Row label="休日時間">{h2(sm.holiday)}</Row>
      </div>
      <div className="ui-card works-sum-card">
        <div className="works-sum-head">手当・交通費</div>
        <Row label="皆勤手当">{sm.perfect == null ? <span className="works-muted">対象外</span> : sm.perfect ? `✓ ${yen(sm.perfect_amount)}` : 'なし'}</Row>
        <Row label="交通費（月額）">{yen(sm.fare_month)}</Row>
        <Row label="交通費（日別の計）">{yen(sm.fare_days)}</Row>
        <Row label="交通費 計">{yen(sm.fare_total)}</Row>
      </div>
    </>
  )
}
