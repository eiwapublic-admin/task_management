// ビルメン連絡票の「休館日のお知らせ」（2026-12-21〜）。
// 前月1日〜当月末に臨時の休館日（日曜・祝日以外の休館日）がある場合、連絡票の最下部に
// 赤字・囲み付きで載せる。日曜・祝日も含めて休館日が連続する期間は「12/29（火）〜1/4（月）」と
// From〜To でまとめる（臨時の休館日を1日も含まない期間＝ふだんの日曜・祝日だけの期間は載せない）。
// 休館日は日報・自主検査表と同じ /api/report/closed-days（日曜・祝日の自動分を含む）を使う。
import { shiftMonth, daysInMonth } from './reports'

const WEEKDAY_LABELS = ['日', '月', '火', '水', '木', '金', '土']

function addDays(date, n) {
  const d = new Date(`${date}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

// 休館日を取る月（前月・当月に加え、月末から続く連休の終わりまで拾えるよう翌月も）
export function closedNoticeFetchMonths(month) {
  return [shiftMonth(month, -1), month, shiftMonth(month, 1)]
}

// closedDates: 休館日（'YYYY-MM-DD'）の配列か Set。holidays: { 'YYYY-MM-DD': 祝日名 }
// 返り値: [{ from, to }]（昇順）
export function temporaryClosedRanges(month, closedDates, holidays = {}) {
  const closed = [...new Set(closedDates)].sort()
  const rangeFrom = `${shiftMonth(month, -1)}-01`
  const rangeTo = `${month}-${String(daysInMonth(month)).padStart(2, '0')}`

  // 連続する休館日を1つの期間にまとめる
  const runs = []
  for (const date of closed) {
    const last = runs[runs.length - 1]
    if (last && addDays(last.to, 1) === date) {
      last.to = date
      last.dates.push(date)
    } else {
      runs.push({ from: date, to: date, dates: [date] })
    }
  }

  const isTemporary = (date) => new Date(`${date}T00:00:00Z`).getUTCDay() !== 0 && !holidays[date]
  return runs
    .filter((r) => r.to >= rangeFrom && r.from <= rangeTo)
    .filter((r) => r.dates.some((d) => d >= rangeFrom && d <= rangeTo && isTemporary(d)))
    .map(({ from, to }) => ({ from, to }))
}

// '2026-12-29' → '12/29（火）'
export function formatClosedDay(date) {
  const d = new Date(`${date}T00:00:00Z`)
  return `${d.getUTCMonth() + 1}/${d.getUTCDate()}（${WEEKDAY_LABELS[d.getUTCDay()]}）`
}

export function formatClosedRange({ from, to }) {
  return from === to ? formatClosedDay(from) : `${formatClosedDay(from)}〜${formatClosedDay(to)}`
}
