import { weekdayInfo } from '../lib/reports'
import { formatMonthDay, formatTimeRange, formatRevisionLabel } from '../lib/bilmen'
import './BilmenScheduleCalendarSheet.css'

// 日程表のカレンダー型（2026-12-28〜。依頼元がイメージ2案から案Bを選択）。A4縦1枚。
// 上に月のカレンダー（日曜始まり）を置いてマスには時刻・作業名・入室の印だけを書き、
// 担当会社・注意事項は下の「作業の詳細」表に1件1行でまとめる。載せる行は表型
// （BilmenScheduleSheet.jsx）と同じ＝呼び出し元で notifyTargets 済みの items。
// 色は表型に合わせる（日曜・祝日・休館日＝ピンク地、土曜＝水色地、前後の月の日＝グレー）。
// 画面には出さず、PDF化のときだけ画面外で描画して html2canvas で撮る（表型と同じ方式）。
//
// 高さの配分: シートは flex の縦並びで、カレンダーが残りの高さを全部取り
// （flex:1）、週の段は 1fr ずつ。段の最小の高さは中身なので、予定の多い日がある週だけ
// 高くなり、ほかの週が縮む（.bcal-day に overflow:hidden を付けると最小の高さが
// 0 になり、予定の多い日の文字が切れるので付けない）
const WEEK_LABELS = ['日', '月', '火', '水', '木', '金', '土']

function addDays(date, n) {
  const d = new Date(`${date}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

export default function BilmenScheduleCalendarSheet({ month, buildingName, items, holidays, closedDays = new Set(), outputDate, revisedOn }) {
  const [y, m] = month.split('-').map(Number)
  const first = `${month}-01`
  const start = addDays(first, -new Date(`${first}T00:00:00Z`).getUTCDay())

  const sorted = [...items].sort((a, b) =>
    (a.plan_date || '').localeCompare(b.plan_date || '') || (a.plan_start || '').localeCompare(b.plan_start || ''),
  )
  const byDate = new Map()
  for (const it of sorted) {
    if (!byDate.has(it.plan_date)) byDate.set(it.plan_date, [])
    byDate.get(it.plan_date).push(it)
  }

  // 月の1日を含む週から、月末を含む週まで（4〜6週）
  const weeks = []
  for (let cur = start; cur.slice(0, 7) <= month; cur = addDays(cur, 7)) {
    weeks.push(Array.from({ length: 7 }, (_, i) => addDays(cur, i)))
  }

  return (
    <div className="bcal-sheet">
      <div className="bcal-title">
        <span className="bcal-heading">
          {y}年{String(m).padStart(2, '0')}月 {buildingName} メンテナンス・イベント予定表
        </span>
        {/* 差し替え版の表記は表型と同じく右端で出力日の上に積む（見出しの直後だと長い建物名で折り返して切れる） */}
        <span className="bcal-title-right">
          {formatRevisionLabel(revisedOn) && <span className="bcal-revision">{formatRevisionLabel(revisedOn)}</span>}
          <span className="bcal-output-date">{outputDate}</span>
        </span>
      </div>

      <div className="bcal-calendar" style={{ gridTemplateRows: `7mm repeat(${weeks.length}, 1fr)` }}>
        {WEEK_LABELS.map((label, i) => (
          <div key={label} className={`bcal-week-head${i === 0 ? ' is-sun' : i === 6 ? ' is-sat' : ''}`}>
            {label}
          </div>
        ))}
        {weeks.flat().map((date) => {
          const inMonth = date.slice(0, 7) === month
          const wd = weekdayInfo(date, holidays)
          let tone = ''
          if (!inMonth) tone = 'is-out'
          else if (wd.className === 'is-holiday' || closedDays.has(date)) tone = 'is-holiday'
          else if (wd.className === 'is-saturday') tone = 'is-saturday'
          // 文字色は曜日のまま（土曜の休館日なら青字＋ピンク地。表型と同じ）
          const numTone = inMonth ? wd.className : ''
          return (
            <div key={date} className={`bcal-day ${tone}`.trim()}>
              <div className={`bcal-day-num ${numTone}`.trim()}>
                <b>{Number(date.slice(8))}</b>
                {inMonth && wd.holidayName && <span className="bcal-holiday-name">{wd.holidayName}</span>}
              </div>
              {inMonth &&
                (byDate.get(date) || []).map((it) => (
                  <div key={it.id} className="bcal-event">
                    <div className="bcal-event-time">
                      {formatTimeRange(it.plan_start, it.plan_end)}
                      {it.enter_room && <span className="bcal-enter">入室</span>}
                    </div>
                    <div className="bcal-event-title">{it.title}</div>
                  </div>
                ))}
            </div>
          )
        })}
      </div>

      {sorted.length > 0 && (
        <>
          <div className="bcal-detail-heading">作業の詳細</div>
          <div className="bcal-detail">
            <div className="bcal-detail-head">日付</div>
            <div className="bcal-detail-head">予定時刻</div>
            <div className="bcal-detail-head">作業</div>
            <div className="bcal-detail-head">担当会社</div>
            <div className="bcal-detail-head">入室</div>
            <div className="bcal-detail-head">注意事項</div>
            {sorted.map((it) => (
              <div key={it.id} style={{ display: 'contents' }}>
                <div className="bcal-detail-cell is-center">
                  {formatMonthDay(it.plan_date)}({weekdayInfo(it.plan_date, holidays).label})
                </div>
                <div className="bcal-detail-cell is-center">{formatTimeRange(it.plan_start, it.plan_end)}</div>
                <div className="bcal-detail-cell">
                  {it.title}
                  {it.title_note && `（${it.title_note}）`}
                </div>
                <div className="bcal-detail-cell">{it.vendor_name || ''}</div>
                <div className="bcal-detail-cell is-center is-mark">{it.enter_room ? '✓' : ''}</div>
                <div className="bcal-detail-cell">{it.notice || ''}</div>
              </div>
            ))}
          </div>
        </>
      )}

      <p className="bcal-footnote">［入室］各テナント様のお部屋に入室して作業いたします。</p>
    </div>
  )
}
