// 画面右上の新規追加ボタン（［＋］のみ。2026-12-03 依頼元の要望で各画面共通）。
// 文字を持たないので title と aria-label に「何を追加するか」を入れる。
export default function AddButton({ label, onClick, disabled }) {
  return (
    <button type="button" className="icon-btn-add works-add-btn" title={label} aria-label={label} onClick={onClick} disabled={disabled}>
      ＋
    </button>
  )
}
