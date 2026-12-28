import { authFetch } from './api'
import { getToken } from './auth'

// 備品管理（2026-08-12〜）の API 呼び出し・共通定数をまとめる。docs/equipment-plan.md 参照。

// 入庫理由（择一ボタンの選択肢。表示順）
export const EQUIPMENT_IN_REASONS = [
  { key: 'procure', label: '調達' },
  { key: 'deferred', label: '繰延登録' },
  { key: 'adjust', label: '在庫調整' },
]

// 出庫理由（择一ボタンの選択肢。表示順）。iPhone幅で1行に収まるよう短いラベルにしている
// （2026-08-12。「テナント設置」等の5文字ラベルだと明細一覧の理由欄で縦一文字ずつに
// 折り返ってしまっていたため、この短縮表記に統一した）
export const EQUIPMENT_OUT_REASONS = [
  { key: 'tenant', label: 'テナント' },
  { key: 'common', label: '共用部' },
  { key: 'discard', label: '不良品' },
  { key: 'replace', label: '新規入替' },
]

export const EQUIPMENT_REASON_LABELS = Object.fromEntries(
  [...EQUIPMENT_IN_REASONS, ...EQUIPMENT_OUT_REASONS].map((r) => [r.key, r.label])
)

// 入出庫の理由の表示名。無償交換（2026-10-01〜。テナント設置のみ）は「テナント」の代わりに
// 「無償交換」と出し、請求対象のテナント設置と一覧で見分けられるようにする
export function equipmentReasonLabel(t) {
  if (t.reason === 'tenant' && t.free_exchange) return '無償交換'
  return EQUIPMENT_REASON_LABELS[t.reason] || t.reason
}

// 共用部設置の階（リスト選択。2026-08-26）。B=地下
export const EQUIPMENT_FLOOR_OPTIONS = ['B', '1', '2', '3', '4', '5', '6', '7']

// ---- カテゴリ ----

export async function fetchEquipmentCategories() {
  const data = await authFetch('/api/equipment/categories')
  return data.categories || []
}

export async function saveEquipmentCategories(categories) {
  await authFetch('/api/equipment/categories', { method: 'PUT', body: JSON.stringify({ categories }) })
}

// ---- 備品マスタ・在庫 ----

export async function fetchEquipmentItems({ includeDisabled = false } = {}) {
  const qs = includeDisabled ? '?include_disabled=1' : ''
  const data = await authFetch(`/api/equipment/items${qs}`)
  return data.items || []
}

export async function createEquipmentItem(payload) {
  const data = await authFetch('/api/equipment/items', { method: 'POST', body: JSON.stringify(payload) })
  return data.item
}

export async function updateEquipmentItem(id, patch) {
  const data = await authFetch('/api/equipment/items', { method: 'PATCH', body: JSON.stringify({ id, ...patch }) })
  return data.item
}

export async function deleteEquipmentItem(id) {
  await authFetch(`/api/equipment/items?id=${encodeURIComponent(id)}`, { method: 'DELETE' })
}

// ---- 入出庫 ----

// period: '3m' | '1y' | 'all'
export async function fetchEquipmentTransactions(itemNo, { period = '3m' } = {}) {
  const qs = new URLSearchParams({ item_no: String(itemNo), period })
  const data = await authFetch(`/api/equipment/transactions?${qs}`)
  return data
}

// 全備品分の入出庫を備品IDごとにまとめて取得する（在庫一覧のその場展開表示用）。
// { transactionsByItem: { [item_id]: [...] } } を返す
export async function fetchEquipmentTransactionsAll({ period = '3m' } = {}) {
  const data = await authFetch(`/api/equipment/transactions?period=${encodeURIComponent(period)}`)
  return data.transactionsByItem || {}
}

export async function createEquipmentTransaction(payload) {
  const data = await authFetch('/api/equipment/transactions', { method: 'POST', body: JSON.stringify(payload) })
  return data.transaction
}

export async function updateEquipmentTransaction(id, patch) {
  const data = await authFetch('/api/equipment/transactions', {
    method: 'PATCH',
    body: JSON.stringify({ id, ...patch }),
  })
  return data.transaction
}

export async function deleteEquipmentTransaction(id) {
  await authFetch(`/api/equipment/transactions?id=${encodeURIComponent(id)}`, { method: 'DELETE' })
}

// field: 'staff' | 'location' | 'supplier'
export async function fetchEquipmentSuggest(field) {
  const data = await authFetch(`/api/equipment/suggest?field=${encodeURIComponent(field)}`)
  return data.values || []
}

// ---- テナント ----

export async function fetchEquipmentTenants({ includeMovedOut = false } = {}) {
  const qs = includeMovedOut ? '?include_moved_out=1' : ''
  const data = await authFetch(`/api/equipment/tenants${qs}`)
  return data.tenants || []
}

// ---- 署名（5-5） ----

// txnId の入出庫レコードに署名PNGを登録する（保存と同時・後付けの両方でこの1本を使う）。
// multipart なので authFetch は使わない（Content-Type はブラウザに境界線付きで
// 設定させる必要がある。uploadPhoto と同じ理由。src/lib/reports.js 参照）
export async function uploadEquipmentSignature(txnId, blob, signedAt = '') {
  const form = new FormData()
  form.append('txn_id', txnId)
  form.append('file', blob, 'signature.png')
  // 受領日時（staff のみ。旧 FileMaker の署名を画像から移すとき。空ならサーバーの現在時刻）
  if (signedAt) form.append('signed_at', signedAt)
  const res = await fetch('/api/equipment/signature', {
    method: 'POST',
    headers: { Authorization: `Bearer ${getToken()}` },
    body: form,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || '署名の登録に失敗しました')
  return data.transaction
}

// 署名画像を取得してBlob URLにする（2026-08-25修正。このAPIはJWT認証必須のため、
// 認証ヘッダを送れない<img src>への直指定では常に401になり「サインが壊れて表示される」
// 不具合になっていた。src/lib/reports.js の fetchPhotoObjectUrl と同じ方式に揃える）
export async function fetchEquipmentSignatureObjectUrl(txnId) {
  const res = await fetch(`/api/equipment/signature?txn_id=${encodeURIComponent(txnId)}`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  })
  if (!res.ok) throw new Error('署名画像を取得できませんでした')
  return URL.createObjectURL(await res.blob())
}

// 入出庫明細の日付表示（年月日＋曜日。時刻は出さない。2026-08-12、iPhone幅の一覧で
// 時刻まで出すと列が狭くなりすぎるとの指摘を受けて日付のみに変更。同日に実機フィードバックで
// 曜日も欲しいとの要望があり追加。ja-JPロケールは weekday を含めると自動で
// "yyyy/mm/dd(曜)" の形式になる）
export function formatEquipmentDate(value) {
  return new Date(value).toLocaleDateString('ja-JP', {
    timeZone: 'Asia/Tokyo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
  })
}

// 修理伝票PDF（2026-08-26）専用の和暦表示。「令和8年 7月22日」の形式（紙の様式に合わせ、
// 月日は0埋めしない）。この機能で扱うデータは全て2019-05-01（令和改元）以降のため、
// 令和より前の元号は考慮しない。
export function formatEquipmentDateReiwa(value) {
  const d = new Date(value)
  const parts = d.toLocaleDateString('en-CA', { timeZone: 'Asia/Tokyo' }).split('-').map(Number)
  const [y, m, day] = parts
  const reiwaYear = y - 2018
  return `令和${reiwaYear}年 ${m}月${day}日`
}

// 署名の画像ファイル（旧 FileMaker から書き出した PNG・JPEG やスクリーンショット）を、
// 署名パッドと同じ形（白背景・長辺600px以下の PNG）にする（2026-11-13。移行用）
const SIGNATURE_IMPORT_MAX_EDGE = 600
export async function signatureFileToPng(file) {
  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image()
      el.onload = () => resolve(el)
      el.onerror = () => reject(new Error('画像を読み込めませんでした（PNG・JPEG を選んでください）'))
      el.src = url
    })
    const w = img.naturalWidth
    const h = img.naturalHeight
    if (!w || !h) throw new Error('画像を読み込めませんでした')
    const scale = Math.min(1, SIGNATURE_IMPORT_MAX_EDGE / Math.max(w, h))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(w * scale))
    canvas.height = Math.max(1, Math.round(h * scale))
    const ctx = canvas.getContext('2d')
    // FileMaker の署名は背景が透明の PNG のことがあるため、白で塗ってから描く
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
    if (!blob) throw new Error('画像の変換に失敗しました')
    return blob
  } finally {
    URL.revokeObjectURL(url)
  }
}

// ---- 入出庫・在庫グラフ（2026-12-28） ----

// 直近 years（1・3・5）年の月別集計。
// { months: ['YYYY-MM', …], items: { [item_id]: { in: [], out: [], stock: [] } } } を返す
export async function fetchEquipmentMonthly({ years = 1 } = {}) {
  return authFetch(`/api/equipment/monthly?years=${encodeURIComponent(years)}`)
}
