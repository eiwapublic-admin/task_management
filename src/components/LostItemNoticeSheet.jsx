import './LostItemNoticeSheet.css'

// 落とし物・忘れ物の掲示（A4縦）。従来 Excel「落とし物・拾得物一覧」を印刷して掲示していた様式に寄せる
// （2026-12-23）。画面には出さず、PDF化のあいだだけ画面外に描画して html2canvas で撮る
// （EquipmentSlipSheet と同じ作り方。色は hex・寸法は mm だけで組む）。
export const NOTICE_ROWS_PER_PAGE = 14

function formatJpDate(value) {
  if (!value) return ''
  const [y, m, d] = value.split('-').map(Number)
  return `${y}年${m}月${d}日`
}

export default function LostItemNoticeSheet({ rows, asOf, footer, showReturned, page, pageCount }) {
  // 行数が少なくても表の高さを揃えるため、空行で埋める
  const filler = Math.max(0, NOTICE_ROWS_PER_PAGE - rows.length)
  return (
    <div className="lost-notice-sheet">
      <p className="lost-notice-asof">
        {formatJpDate(asOf)}現在{pageCount > 1 ? `（${page}/${pageCount}）` : ''}
      </p>
      <h1 className="lost-notice-title">備後町コイズミビル　拾得物</h1>
      <p className="lost-notice-lead">下記の拾得物をお預かりしています。</p>
      <p className="lost-notice-lead">お心当たりのある方は、７Ｆ管理事務所（栄和）までお越しください。</p>

      <table className={`lost-notice-table${showReturned ? ' has-returned' : ''}`}>
        <thead>
          <tr>
            <th className="col-date">拾得日付</th>
            <th className="col-item">拾得物</th>
            <th className="col-place">拾得した場所・特記事項</th>
            {showReturned && <th className="col-returned">返却済</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td className="col-date">{formatJpDate(r.found_on)}</td>
              <td className="col-item">{r.item}</td>
              <td className="col-place">
                {[r.place, r.note].filter(Boolean).join('　')}
              </td>
              {showReturned && (
                <td className="col-returned">{r.status === 'kept' ? '' : formatJpDate(r.closed_on)}</td>
              )}
            </tr>
          ))}
          {Array.from({ length: filler }, (_, i) => (
            <tr key={`filler-${i}`} className="is-filler">
              <td />
              <td />
              <td />
              {showReturned && <td />}
            </tr>
          ))}
        </tbody>
      </table>

      {footer && <p className="lost-notice-footer">{footer}</p>}
    </div>
  )
}
