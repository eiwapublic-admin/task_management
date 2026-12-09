import { UNKNOWN_OWNER } from './reports'

// 違反車両の「車（地域+ナンバー）とテナント（所有会社・訪問先）」の紐付けに関する共通処理。
// 一覧画面のダッシュボード（ランキング・テナント別履歴PDF）と、入力欄の自動入力
// （ナンバーから過去の所有会社・訪問先を出す。2026-12-09）の両方で使う。

// 同一ナンバー（地域+番号）の名寄せキー。どちらも未入力なら集計対象外にする
export function plateKey(v) {
  if (!v.plate_region && !v.plate_number) return null
  return `${v.plate_region || ''}|${v.plate_number || ''}`
}

// 「所有会社・訪問先」欄が実質未記入とみなせる値。ここに当たらなければ
// テナントが判明しているものとして扱う（一度でも紐づいた車の名寄せに使う）
export function isUnclearTenant(name) {
  if (!name) return true
  const t = name.trim()
  if (!t) return true
  if (t.includes('不明')) return true
  if (t.includes('外部')) return true
  if (/^\d+\s*[FfＦ階]$/.test(t)) return true // 「5F」「2階」等、階数だけの記載はテナント名ではない
  return false
}

// 車（地域+ナンバー）ごとに、一度でも判明したテナント名があればそれを紐付けとして
// 保持する（同じ車で「不明」の回とテナント判明済みの回が混在するケースがあるため。
// 複数のテナント名が記録されている車は、より多く記録されている方＝同点なら直近の
// ものを採用する）
export function resolveTenantsByPlate(violations) {
  const byPlate = new Map()
  for (const v of violations) {
    const key = plateKey(v)
    if (!key || isUnclearTenant(v.owner_company)) continue
    const tenant = v.owner_company.trim()
    if (!byPlate.has(key)) byPlate.set(key, new Map())
    const stats = byPlate.get(key)
    const cur = stats.get(tenant) || { count: 0, lastAt: 0 }
    cur.count += 1
    cur.lastAt = Math.max(cur.lastAt, new Date(v.checked_at).getTime())
    stats.set(tenant, cur)
  }
  const resolved = new Map()
  for (const [key, stats] of byPlate) {
    let best = null
    for (const [tenant, s] of stats) {
      if (!best || s.count > best.s.count || (s.count === best.s.count && s.lastAt > best.s.lastAt)) best = { tenant, s }
    }
    if (best) resolved.set(key, best.tenant)
  }
  return resolved
}

// ナンバー入力から、同じ車の過去の最新記録の「所有会社・訪問先」を探す（2026-12-09 依頼）。
// - ナンバー（4桁）が一致する記録が対象。地域が入力済みなら地域も一致するもの（記録側の地域が
//   空欄のものは含める）に絞る。入力中の記録自身（excludeId）は除く。
// - テナントが判明している記録（「（不明）」等でない）の最新を優先し、無ければ空欄以外の最新を使う。
// 戻り値: { owner, checkedAt } または null
export function findLatestOwnerByPlate(history, { region, number, excludeId }) {
  const num = (number || '').trim()
  if (!num) return null
  const reg = (region || '').trim()
  let latestClear = null
  let latestAny = null
  for (const v of history) {
    if (v.id === excludeId) continue
    if ((v.plate_number || '').trim() !== num) continue
    const vReg = (v.plate_region || '').trim()
    if (reg && vReg && vReg !== reg) continue
    const owner = (v.owner_company || '').trim()
    if (!owner) continue
    const t = new Date(v.checked_at).getTime()
    if (!latestAny || t > latestAny.t) latestAny = { owner, t, checkedAt: v.checked_at }
    if (!isUnclearTenant(owner) && (!latestClear || t > latestClear.t)) latestClear = { owner, t, checkedAt: v.checked_at }
  }
  const hit = latestClear || latestAny
  return hit ? { owner: hit.owner, checkedAt: hit.checkedAt } : null
}

// 自動入力してよい状態か。空欄・「（不明）」（無断駐車のチェックで自動で入る値）・
// 直前に自動入力した値のままなら置き換えてよい。人が入力・選択した値は上書きしない
export function canAutofillOwner(current, lastAutofilled) {
  const c = (current || '').trim()
  return !c || c === UNKNOWN_OWNER || (lastAutofilled != null && c === lastAutofilled)
}
