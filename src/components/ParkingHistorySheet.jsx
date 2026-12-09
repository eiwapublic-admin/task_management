import { VIOLATION_LABELS, formatReportDate, jstDateOnly, jstTimeOnly } from '../lib/reports'
import './ParkingHistorySheet.css'

// テナント別の違反車両 履歴表（PDF出力専用の表示コンポーネント。2026-12-09）。
// 違反車両一覧のテナント別ランキングをタップすると、そのテナントの過去の違反記録を
// A4縦の表にして出す。作りは残留塩素等検査実施記録表（ChlorineSheet）と同じで、
// 画面には出さず、PDF化のときだけ画面外で描画して html2canvas で撮る。

// 1ページに載せる行数。A4縦から見出し・表ヘッダ・ページ番号を引いた高さで決めている
export const PARKING_HISTORY_ROWS = 36

function plateText(v) {
  return `${v.plate_region || ''} ${v.plate_number || ''}`.trim()
}

function carText(v) {
  return [v.maker, v.model].filter(Boolean).join(' ')
}

export default function ParkingHistorySheet({ meta, rows, startIndex, pageIndex, pageCount }) {
  return (
    <div className="pvh-sheet">
      <h1 className="pvh-sheet-heading">違反車両 履歴表</h1>

      <div className="pvh-sheet-subhead">
        <div className="pvh-sheet-meta">
          <p className="pvh-sheet-tenant">
            テナント【 <strong>{meta.tenant}</strong> 】
          </p>
          <p>
            期間 {formatReportDate(meta.from)} 〜 {formatReportDate(meta.to)}
          </p>
          <p>
            {meta.total}件（車両{meta.vehicles}台）
          </p>
        </div>
        <div className="pvh-sheet-terms">
          <p>作成日 {formatReportDate(meta.createdOn)}</p>
          <p>同じナンバーで当テナントと記録された車の分を含む</p>
        </div>
      </div>

      <table className="pvh-sheet-table">
        <colgroup>
          <col className="pvh-col-no" />
          <col className="pvh-col-date" />
          <col className="pvh-col-plate" />
          <col className="pvh-col-car" />
          <col className="pvh-col-type" />
          <col className="pvh-col-owner" />
          <col className="pvh-col-note" />
        </colgroup>
        <thead>
          <tr>
            <th>No.</th>
            <th className="pvh-th-left">日付　時刻</th>
            <th className="pvh-th-left">ナンバー</th>
            <th className="pvh-th-left">メーカー・車種</th>
            <th className="pvh-th-left">違反内容</th>
            <th className="pvh-th-left">所有会社・訪問先</th>
            <th className="pvh-th-left">補足</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((v, i) => (
            <tr key={v.id}>
              <td className="pvh-td-no">{startIndex + i + 1}</td>
              <td className="pvh-td-date">
                {formatReportDate(jstDateOnly(v.checked_at))} {jstTimeOnly(v.checked_at)}
              </td>
              <td>{plateText(v)}</td>
              <td>{carText(v)}</td>
              <td className="pvh-td-type">{(v.violations || []).map((t) => VIOLATION_LABELS[t] || t).join('・')}</td>
              <td>{v.owner_company || ''}</td>
              <td className="pvh-td-note">{v.note || ''}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {pageCount > 1 && (
        <div className="pvh-sheet-foot">
          {pageIndex + 1} / {pageCount} ページ
        </div>
      )}
    </div>
  )
}
