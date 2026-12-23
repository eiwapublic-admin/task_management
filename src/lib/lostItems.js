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
