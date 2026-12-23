import { formatJpDate, formatFoundPlace, isRecentlyFound } from '../lib/lostItems'
import './LostItemNoticeSheet.css'

// 落とし物・忘れ物の掲示（一覧。A4縦1枚）。従来 Excel「落とし物・拾得物一覧」を印刷して掲示していた様式に寄せる
// （2026-12-23）。画面には出さず、PDF化のあいだだけ画面外に描画して html2canvas で撮る
// （EquipmentSlipSheet と同じ作り方。色は hex・寸法は mm だけで組む）。
// 2026-12-23 依頼で変更: 返却済も載せる（「返却済」列に日付）・新しい順・1ページに収まらない古いものは載せない・
// 拾得から1週間以内の行の先頭に「NEW」・表題を小さく。
export const NOTICE_MAX_ROWS = 16

export default function LostItemNoticeSheet({ rows, asOf, footer }) {
  // 行数が少なくても表の高さを揃えるため、空行で埋める
  const filler = Math.max(0, NOTICE_MAX_ROWS - rows.length)
  return (
    <div className="lost-notice-sheet">
      <p className="lost-notice-asof">{formatJpDate(asOf)}現在</p>
      <h1 className="lost-notice-title">備後町コイズミビル　拾得物</h1>
      <p className="lost-notice-lead">下記の拾得物をお預かりしています。</p>
      <p className="lost-notice-lead">お心当たりのある方は、７Ｆ管理事務所（栄和）までお越しください。</p>

      <table className="lost-notice-table">
        <thead>
          <tr>
            <th className="col-mark" aria-label="新着" />
            <th className="col-date">拾得日付</th>
            <th className="col-item">拾得物</th>
            <th className="col-place">拾得した場所・特記事項</th>
            <th className="col-returned">返却済</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td className="col-mark">{isRecentlyFound(r, asOf) && <span className="lost-notice-new">NEW</span>}</td>
              <td className="col-date">{formatJpDate(r.found_on)}</td>
              <td className="col-item">{r.item}</td>
              <td className="col-place">{formatFoundPlace(r)}</td>
              <td className="col-returned">{r.status === 'kept' ? '' : formatJpDate(r.closed_on)}</td>
            </tr>
          ))}
          {Array.from({ length: filler }, (_, i) => (
            <tr key={`filler-${i}`} className="is-filler">
              <td />
              <td />
              <td />
              <td />
              <td />
            </tr>
          ))}
        </tbody>
      </table>

      {footer && <p className="lost-notice-footer">{footer}</p>}
    </div>
  )
}
