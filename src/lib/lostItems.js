import { authFetch } from './api'

// 落とし物・忘れ物（拾得物）の管理（2026-12-23〜）の API 呼び出し。

export const LOST_ITEM_STATUSES = [
  { value: 'kept', label: '保管中' },
  { value: 'returned', label: '返却済' },
  { value: 'disposed', label: '処分・引渡し済' },
]

export function statusLabel(status) {
  return LOST_ITEM_STATUSES.find((s) => s.value === status)?.label || status
}

// { items, notice_footer }
export function fetchLostItems() {
  return authFetch('/api/lost-items')
}

export async function createLostItem(payload) {
  const data = await authFetch('/api/lost-items', { method: 'POST', body: JSON.stringify(payload) })
  return data.item
}

export async function updateLostItem(id, patch) {
  const data = await authFetch('/api/lost-items', { method: 'PATCH', body: JSON.stringify({ id, ...patch }) })
  return data.item
}

export async function deleteLostItem(id) {
  await authFetch(`/api/lost-items?id=${encodeURIComponent(id)}`, { method: 'DELETE' })
}

export async function saveLostItemNoticeFooter(footer) {
  const data = await authFetch('/api/lost-items/notice', { method: 'PUT', body: JSON.stringify({ footer }) })
  return data.notice_footer
}

// 今日（日本時間）の 'YYYY-MM-DD'
export function todayJst() {
  return new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10)
}

const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土']

// 'YYYY-MM-DD' → '2026年12月23日'
export function formatJpDate(value) {
  if (!value) return ''
  const [y, m, d] = value.split('-').map(Number)
  return `${y}年${m}月${d}日`
}

// 拾得日時の表示（'2026年12月23日（水）14:30ごろ'）。時刻が無ければ日付だけ
export function formatFoundAt(item) {
  if (!item?.found_on) return ''
  const [y, m, d] = item.found_on.split('-').map(Number)
  const wd = WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]
  const time = item.found_time ? `${Number(item.found_time.slice(0, 2))}:${item.found_time.slice(3, 5)}ごろ` : ''
  return `${y}年${m}月${d}日（${wd}）${time}`
}

// 拾得場所の表示（場所と特記事項を全角空白でつなぐ）
export function formatFoundPlace(item) {
  return [item?.place, item?.note].filter(Boolean).join('　')
}

// 掲示の「新着」マーク: 拾得日付が今日から7日以内
export function isRecentlyFound(item, today = todayJst()) {
  if (!item?.found_on) return false
  const t = Date.parse(`${today}T00:00:00Z`)
  const f = Date.parse(`${item.found_on}T00:00:00Z`)
  return t - f <= 7 * 86400 * 1000 && f <= t
}

// メール送付管理の雛型のうち、落とし物のお知らせに使うもの（名前に「落とし物」「忘れ物」を含む一般の雛型）
export function isLostItemTemplate(template) {
  return template?.kind !== 'bilmen' && /落とし物|忘れ物|拾得物/.test(template?.name || '')
}

// 雛型の本文・件名に落とし物の内容を入れる。
//   ・変数 %拾得日時% %拾得物% %拾得場所% があれば置き換える
//   ・無くても「日時：」「拾得物：」「拾得場所：」で終わる行（値が空の行）には後ろに書き足す
export function fillLostItemMail(text, item) {
  const values = { 日時: formatFoundAt(item), 拾得物: item?.item || '', 拾得場所: formatFoundPlace(item) }
  const replaced = (text || '')
    .replaceAll('%拾得日時%', values.日時)
    .replaceAll('%拾得物%', values.拾得物)
    .replaceAll('%拾得場所%', values.拾得場所)
  return replaced
    .split('\n')
    .map((line) => {
      const m = line.match(/^(\s*)(日\s*時|拾\s*得\s*物|拾得場所)([\s　]*[：:])[\s　]*$/)
      if (!m) return line
      const key = m[2].replace(/[\s　]/g, '')
      return `${m[1]}${m[2]}${m[3]} ${values[key]}`
    })
    .join('\n')
}
