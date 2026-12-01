import { formatMonthLabel } from '../lib/wasteMonthCheck'

// 廃棄物実測集計の取込で、シートの月と対象月が食い違っていそうなときの確認（2026-12-01〜）。
// Excel取込・手書き表の読み取りの両方のモーダルで使う。判定は src/lib/wasteMonthCheck.js
export default function WasteMonthWarning({ warning, month, busy, onImportAs, onImportAnyway, onCancel }) {
  const { warnings, suggestedMonth } = warning
  return (
    <div className="waste-month-warning" role="alert">
      <p className="waste-month-warning-title">対象月が違うかもしれません。取り込む前に確認してください。</p>
      <ul>
        {warnings.map((w) => (
          <li key={w}>{w}</li>
        ))}
      </ul>
      <div className="waste-month-warning-actions">
        {suggestedMonth && suggestedMonth !== month && (
          <button type="button" className="btn-primary" onClick={() => onImportAs(suggestedMonth)} disabled={busy}>
            {formatMonthLabel(suggestedMonth)}として取り込む
          </button>
        )}
        <button type="button" className="btn-plain" onClick={onImportAnyway} disabled={busy}>
          このまま{formatMonthLabel(month)}で取り込む
        </button>
        <button type="button" className="btn-plain" onClick={onCancel} disabled={busy}>
          やめる
        </button>
      </div>
    </div>
  )
}
