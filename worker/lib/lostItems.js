// 落とし物・忘れ物（拾得物）の管理（2026-12-23〜）。
//
// 経緯: 従来 Excel「落とし物・拾得物一覧」で 拾得日付・拾得物・拾得した場所・特記事項・返却済（日付）を
// 管理し、そのシートをそのまま掲示（「下記の拾得物をお預かりしています」）として印刷していた。
// アプリでは記録の一覧・登録・返却の記録と、掲示用 PDF（画面側で作る）を受け持つ。
//
// 権限: 社員（staff/admin）だけ。owner・備品出庫限定ロールは画面ごと見せない（App.jsx の RequireStaff）。
// API も同じ判定（canWrite）で読み取りから断る。

import { json, verifyRequestAuth, canWrite } from './http.js'
import { getAdminClient } from './supabase-admin.js'

const COLUMNS =
  'id, found_on, found_time, item, place, note, status, closed_on, closed_note, created_by, updated_by, created_at, updated_at'
const STATUSES = new Set(['kept', 'returned', 'disposed'])
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d(:00)?$/
const FOOTER_KEY = 'lost_items_notice_footer'
// 掲示の下部（右下）に出す連絡先の既定値。担当者名などは画面の「掲示の設定」で足してもらう
const DEFAULT_FOOTER = '備後町コイズミビル管理事務所\n有限会社栄和\n電話　06-6251-9881'

async function requireStaff(req) {
  const auth = await verifyRequestAuth(req)
  if (!auth) return { error: json({ error: '認証が必要です' }, 401) }
  if (!canWrite(auth)) return { error: json({ error: 'この操作を行う権限がありません' }, 403) }
  return { auth }
}

function trimOrNull(value, max = 1000) {
  if (typeof value !== 'string') return null
  const t = value.trim()
  return t ? t.slice(0, max) : null
}

function isValidDate(value) {
  return typeof value === 'string' && DATE_RE.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`))
}

async function displayName(supabase, auth) {
  const { data } = await supabase.from('users').select('display_name').eq('id', auth.sub).maybeSingle()
  return data?.display_name || auth.email || null
}

// 登録・修正の入力を検証して行にする。partial=true（PATCH）のときは送られた項目だけを見る
function buildRow(payload, { partial = false } = {}) {
  const row = {}
  const has = (k) => Object.prototype.hasOwnProperty.call(payload || {}, k)

  if (!partial || has('found_on')) {
    if (!isValidDate(payload?.found_on)) return { error: '拾得日付を正しく入れてください' }
    row.found_on = payload.found_on
  }
  if (!partial || has('found_time')) {
    // 拾得した時刻（任意。'HH:MM'）。貼り紙・メールに「14:30ごろ」と出す
    const t = typeof payload?.found_time === 'string' ? payload.found_time.trim() : ''
    if (t && !TIME_RE.test(t)) return { error: '拾得した時刻を正しく入れてください' }
    row.found_time = t ? t.slice(0, 5) : null
  }
  if (!partial || has('item')) {
    const item = trimOrNull(payload?.item, 200)
    if (!item) return { error: '拾得物は必須です' }
    row.item = item
  }
  if (!partial || has('place')) row.place = trimOrNull(payload?.place, 200)
  if (!partial || has('note')) row.note = trimOrNull(payload?.note, 1000)
  if (!partial || has('status')) {
    const status = payload?.status || 'kept'
    if (!STATUSES.has(status)) return { error: '状態が正しくありません' }
    row.status = status
  }
  if (!partial || has('closed_on') || has('status')) {
    if (row.status === 'kept') {
      row.closed_on = null
    } else if (payload?.closed_on) {
      if (!isValidDate(payload.closed_on)) return { error: '返却日・処分日を正しく入れてください' }
      row.closed_on = payload.closed_on
    } else if (row.status) {
      return { error: '返却日・処分日を入れてください' }
    }
  }
  if (!partial || has('closed_note')) row.closed_note = trimOrNull(payload?.closed_note, 1000)
  if (row.closed_on && row.found_on && row.closed_on < row.found_on) {
    return { error: '返却日・処分日は拾得日付より後にしてください' }
  }
  return { row }
}

// GET /api/lost-items — 一覧（拾得日付の新しい順）と掲示の連絡先
export async function handleLostItemList(req) {
  const { error } = await requireStaff(req)
  if (error) return error
  try {
    const supabase = getAdminClient()
    const [items, footer] = await Promise.all([
      supabase.from('lost_items').select(COLUMNS).order('found_on', { ascending: false }).order('created_at', { ascending: false }),
      supabase.from('settings').select('value').eq('key', FOOTER_KEY).maybeSingle(),
    ])
    if (items.error) {
      console.error('lost-items-list:', items.error.message)
      return json({ error: '落とし物の一覧の取得に失敗しました' }, 500)
    }
    return json({ items: items.data || [], notice_footer: footer.data?.value ?? DEFAULT_FOOTER })
  } catch (err) {
    console.error('lost-items-list 失敗:', err)
    return json({ error: '落とし物の一覧の取得に失敗しました' }, 500)
  }
}

// POST /api/lost-items — 新規登録
export async function handleLostItemCreate(req) {
  const { auth, error } = await requireStaff(req)
  if (error) return error
  try {
    const payload = await req.json().catch(() => null)
    const { row, error: vErr } = buildRow(payload)
    if (vErr) return json({ error: vErr }, 400)
    const supabase = getAdminClient()
    const name = await displayName(supabase, auth)
    const { data, error: err } = await supabase
      .from('lost_items')
      .insert({ ...row, created_by: name, updated_by: name })
      .select(COLUMNS)
      .single()
    if (err) {
      console.error('lost-items-create:', err.message)
      return json({ error: '落とし物の登録に失敗しました' }, 500)
    }
    return json({ item: data })
  } catch (err) {
    console.error('lost-items-create 失敗:', err)
    return json({ error: '落とし物の登録に失敗しました' }, 500)
  }
}

// PATCH /api/lost-items — 修正・返却の記録（{ id, ...変える項目 }）
export async function handleLostItemUpdate(req) {
  const { auth, error } = await requireStaff(req)
  if (error) return error
  try {
    const payload = await req.json().catch(() => null)
    const id = typeof payload?.id === 'string' ? payload.id : ''
    if (!id) return json({ error: 'id は必須です' }, 400)
    const supabase = getAdminClient()
    const { data: current, error: curErr } = await supabase.from('lost_items').select(COLUMNS).eq('id', id).maybeSingle()
    if (curErr) {
      console.error('lost-items-update:', curErr.message)
      return json({ error: '落とし物の更新に失敗しました' }, 500)
    }
    if (!current) return json({ error: '落とし物が見つかりません' }, 404)
    // 一部の項目だけ送られても、日付の前後などは今の値と合わせて確かめる
    const { row, error: vErr } = buildRow({ ...current, ...payload })
    if (vErr) return json({ error: vErr }, 400)
    const { data, error: err } = await supabase
      .from('lost_items')
      .update({ ...row, updated_by: await displayName(supabase, auth) })
      .eq('id', id)
      .select(COLUMNS)
      .single()
    if (err) {
      console.error('lost-items-update:', err.message)
      return json({ error: '落とし物の更新に失敗しました' }, 500)
    }
    return json({ item: data })
  } catch (err) {
    console.error('lost-items-update 失敗:', err)
    return json({ error: '落とし物の更新に失敗しました' }, 500)
  }
}

// DELETE /api/lost-items?id= — 削除（誤登録の取り消し用。返却・処分は状態で記録する）
export async function handleLostItemDelete(req) {
  const { error } = await requireStaff(req)
  if (error) return error
  try {
    const id = new URL(req.url).searchParams.get('id') || ''
    if (!id) return json({ error: 'id は必須です' }, 400)
    const supabase = getAdminClient()
    const { error: err } = await supabase.from('lost_items').delete().eq('id', id)
    if (err) {
      console.error('lost-items-delete:', err.message)
      return json({ error: '落とし物の削除に失敗しました' }, 500)
    }
    return json({ ok: true })
  } catch (err) {
    console.error('lost-items-delete 失敗:', err)
    return json({ error: '落とし物の削除に失敗しました' }, 500)
  }
}

// PUT /api/lost-items/notice — 掲示の下部に出す連絡先（{ footer }）。空なら既定に戻す
export async function handleLostItemNoticeSave(req) {
  const { error } = await requireStaff(req)
  if (error) return error
  try {
    const payload = await req.json().catch(() => null)
    const footer = typeof payload?.footer === 'string' ? payload.footer.replace(/\r\n/g, '\n').trim().slice(0, 500) : ''
    const supabase = getAdminClient()
    const { error: err } = footer
      ? await supabase.from('settings').upsert({ key: FOOTER_KEY, value: footer }, { onConflict: 'key' })
      : await supabase.from('settings').delete().eq('key', FOOTER_KEY)
    if (err) {
      console.error('lost-items-notice-save:', err.message)
      return json({ error: '掲示の設定の保存に失敗しました' }, 500)
    }
    return json({ notice_footer: footer || DEFAULT_FOOTER })
  } catch (err) {
    console.error('lost-items-notice-save 失敗:', err)
    return json({ error: '掲示の設定の保存に失敗しました' }, 500)
  }
}
