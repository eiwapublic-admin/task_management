import { formatJpDate, formatFoundAt, formatFoundPlace } from '../lib/lostItems'
import './LostItemPosterSheet.css'

// 拾得物1件ごとの貼り紙「忘れ物のお知らせ」（A4縦1枚。2026-12-23 依頼。見本は事務文書風の Writer 文書）。
// 一覧の掲示（LostItemNoticeSheet）と同じく、PDF化のあいだだけ画面外に描画して html2canvas で撮る。
export default function LostItemPosterSheet({ item, issuedOn, office }) {
  return (
    <div className="lost-poster-sheet">
      <p className="lost-poster-date">{formatJpDate(issuedOn)}</p>
      <p className="lost-poster-to">テナント各位</p>
      <h1 className="lost-poster-title">忘れ物のお知らせ</h1>
      <p className="lost-poster-lead">下記の忘れ物を預かっております。</p>
      <p className="lost-poster-lead">心当たりのある方は、管理事務所までお越しください。</p>

      <p className="lost-poster-ki">記</p>
      <dl className="lost-poster-facts">
        <dt>日　　時</dt>
        <dd>{formatFoundAt(item)}</dd>
        <dt>拾 得 物</dt>
        <dd>{item.item}</dd>
        <dt>拾得場所</dt>
        <dd>{formatFoundPlace(item)}</dd>
      </dl>
      <p className="lost-poster-end">以上</p>

      <p className="lost-poster-office">{office}</p>
    </div>
  )
}
