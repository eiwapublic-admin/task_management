import { buildMailto } from '../lib/mailto'
import { IconMail } from './Icons'

// メールアドレスの横に置く「メールを作成」アイコン（mailto:。2026-12-09〜）。
// 宛先が無ければ押せないアイコンを出す（hideWhenEmpty なら何も出さない）。
// 一覧の行を押すと詳細が開く画面でも、アイコンを押したときは行の操作にしない
export default function MailtoIcon({ address, compact = false, hideWhenEmpty = false }) {
  const href = buildMailto(address)
  const className = `icon-btn-mail${compact ? ' is-compact' : ''}`
  if (!href) {
    if (hideWhenEmpty) return null
    return (
      <button type="button" className={className} disabled aria-label="メールを作成（宛先が未入力）" title="宛先が未入力です">
        <IconMail size={compact ? 16 : 18} />
      </button>
    )
  }
  const label = `メールを作成（${Array.isArray(address) ? address.join(', ') : String(address).trim()}）`
  return (
    <a className={className} href={href} aria-label={label} title={label} onClick={(e) => e.stopPropagation()}>
      <IconMail size={compact ? 16 : 18} />
    </a>
  )
}
