import { formatClosedRange } from '../lib/bilmenClosedNotice'
import './BilmenClosedNotice.css'

// 連絡票の最下部に出す「休館日のお知らせ」（2026-12-21〜。src/lib/bilmenClosedNotice.js）。
// 従来版・カード版の両方で最終ページの下部（管理事務所名の上）に置く。
// standalone はページ割りの前に高さだけ測るための描画（絶対配置にしない）
export default function BilmenClosedNotice({ ranges, standalone = false }) {
  if (!ranges || ranges.length === 0) return null
  return (
    <div className={`bcn-box${standalone ? ' is-standalone' : ''}`}>
      <div className="bcn-title">休館日のお知らせ</div>
      <p className="bcn-text">下記の日程が休館日となりますのでご了承ください。</p>
      <ul className="bcn-dates">
        {ranges.map((r) => (
          <li key={r.from}>{formatClosedRange(r)}</li>
        ))}
      </ul>
    </div>
  )
}
