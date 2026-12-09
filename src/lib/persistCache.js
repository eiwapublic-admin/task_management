// 画面の前回の内容を端末（localStorage）に控え、アプリを開き直した直後にすぐ出すための部品
// （2026-12-09。表示の高速化の続き。依頼「2回目からは速くなった」→ 初回も）。
// 出したあとは必ずサーバーから取り直して差し替える前提の控えで、正はサーバー側。
// ログインした利用者ごとに持ち、別の人の控えは使わない。ログアウトで消す（auth.js の logout）。
// 7日より古い控えは使わない。保存に失敗しても（容量超過など）画面の動作には影響させない。

export const PERSIST_PREFIX = 'view_cache_v1:'
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000

function currentUserId() {
  try {
    return JSON.parse(localStorage.getItem('task_management_user') || 'null')?.id || null
  } catch {
    return null
  }
}

export function loadPersisted(name) {
  try {
    const user = currentUserId()
    if (!user) return null
    const raw = localStorage.getItem(PERSIST_PREFIX + name)
    if (!raw) return null
    const saved = JSON.parse(raw)
    if (saved.user !== user || Date.now() - saved.at > MAX_AGE_MS) return null
    return saved.data
  } catch {
    return null
  }
}

export function savePersisted(name, data) {
  try {
    const user = currentUserId()
    if (!user) return
    localStorage.setItem(PERSIST_PREFIX + name, JSON.stringify({ user, at: Date.now(), data }))
  } catch {
    // 容量超過などは無視する（次回の起動が従来どおりサーバー待ちになるだけ）
  }
}

export function clearPersisted() {
  try {
    for (const key of Object.keys(localStorage)) if (key.startsWith(PERSIST_PREFIX)) localStorage.removeItem(key)
  } catch {
    // 無視
  }
}
