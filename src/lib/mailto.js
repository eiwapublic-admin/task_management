// メールアドレス欄の値から新規メール作成用の mailto: を作る（2026-12-09〜）。宛先が無ければ null。
// 「,」「、」「;」・空白・改行区切りの複数アドレスは全員を TO に並べる（mailto: は「,」区切りで複数宛先を受け付ける）。
// 返信ではなく新規作成なので、件名・本文は入れない
export function splitMailAddresses(value) {
  return String(value || '')
    .split(/[,、，;；\s]+/)
    .map((v) => v.trim())
    .filter(Boolean)
}

export function buildMailto(value) {
  const list = Array.isArray(value) ? value.map((v) => String(v || '').trim()).filter(Boolean) : splitMailAddresses(value)
  if (!list.length) return null
  return `mailto:${list.map((a) => encodeURIComponent(a).replace(/%40/g, '@')).join(',')}`
}
