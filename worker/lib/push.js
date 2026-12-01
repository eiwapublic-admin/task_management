import { sendPushNotification, deserializeVapidKeys } from 'web-push-browser'
import { getAdminClient } from './supabase-admin.js'

// 購読済みの全端末へWeb Push通知を送る汎用の送信関数（2026-09-04に切り出し。
// 従来は新規タスク通知専用だったが、APIクレジット不足・利用上限到達の通知でも使うため）。
// VAPID鍵（Secrets）が未設定の間は機能オフとして何もしない（デプロイ自体は壊さない）。
// userIds を渡すと、その利用者の端末だけへ送る（管理者向けの警告・エラー通知。2026-11-25〜）。
// 空配列・未指定なら従来どおり購読中の全端末へ送る。
export async function sendPush({ title, body, url = '/', userIds = null }) {
  const { VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT } = process.env
  if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) return

  const supabase = getAdminClient()
  let subs
  try {
    let query = supabase.from('push_subscriptions').select('id, endpoint, p256dh, auth')
    if (Array.isArray(userIds) && userIds.length > 0) query = query.in('user_id', userIds)
    const { data, error } = await query
    if (error) throw error
    subs = data || []
  } catch (err) {
    console.error('push: 購読一覧の取得に失敗', err)
    return
  }
  if (subs.length === 0) return 0

  let vapidKeys
  try {
    vapidKeys = await deserializeVapidKeys({ publicKey: VAPID_PUBLIC_KEY, privateKey: VAPID_PRIVATE_KEY })
  } catch (err) {
    console.error('push: VAPID鍵の読み込みに失敗', err)
    return
  }
  const email = (VAPID_SUBJECT || 'eiwa.public@gmail.com').replace(/^mailto:/, '')
  const payload = JSON.stringify({
    title: String(title || '').slice(0, 80),
    body: String(body || '').slice(0, 200),
    url,
  })

  let sent = 0
  await Promise.all(
    subs.map(async (sub) => {
      try {
        const res = await sendPushNotification(
          vapidKeys,
          { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
          email,
          payload
        )
        // 404/410 = 購読が失効（ブラウザ側で解除・端末削除・権限取消など）。DBからも削除する。
        if (res.status === 404 || res.status === 410) {
          await supabase.from('push_subscriptions').delete().eq('id', sub.id)
        } else if (res.ok) {
          sent += 1
        }
      } catch (err) {
        console.error('push 送信失敗:', err)
      }
    })
  )
  return sent
}

// 新しいタスクが自動登録された（メール/フォーム/FAX/カレンダー取り込み）際の通知
export async function notifyNewTask({ title }) {
  await sendPush({
    title: '新しいタスクが追加されました',
    body: String(title || ''),
    url: '/',
  })
}

// 1回の巡回で自動登録したタスクをまとめて1通で知らせる（2026-12-01〜）。
// 以前はタスク1件ごとに notifyNewTask を呼んでいて、1件あたり「購読一覧の取得 1 回＋
// 端末数ぶんの送信」の外部リクエストを使っていた（端末3台なら1件で4回）。夜間のメールが
// 溜まる朝8時の巡回では、これが無料プランの上限（1回50件）を食い潰し、取得位置と処理ログの
// 記録まで失敗していた（12/1 8:00。4件で16回）。まとめれば件数によらず「1＋端末数」で済む。
export async function notifyNewTasks({ titles }) {
  const list = (titles || []).map((t) => String(t || '').trim()).filter(Boolean)
  if (list.length === 0) return
  if (list.length === 1) {
    await notifyNewTask({ title: list[0] })
    return
  }
  const shown = list.slice(0, 3).join('、')
  await sendPush({
    title: `新しいタスクが${list.length}件追加されました`,
    body: list.length > 3 ? `${shown} ほか${list.length - 3}件` : shown,
    url: '/',
  })
}

// APIクレジット不足・AI利用の1日あたり上限到達の通知（2026-09-04。依頼）。
// 気づかないうちに自動分類が止まっていると業務メールを取りこぼすため、
// 停止した時点で担当者の端末へ知らせる。連続送信の抑止は呼び出し側で行う
// （クレジット不足は巡回のたび、上限到達は1日に何度も起こり得るため）。
export async function notifyApiAlert({ title, body, url = '/usage' }) {
  await sendPush({ title, body, url })
}

// リマインダーの通知タイミングが来たときの通知（2026-09-07）。タップするとそのリマインダーへ
// 直接ジャンプできるよう、url にリマインダーIDを含める（sw.js は data.url を汎用的に開く）
export async function notifyReminder({ id, title, dueDate }) {
  await sendPush({
    title: 'リマインダー',
    body: `${title}（期限: ${dueDate}）`,
    url: `/reminders/${id}`,
  })
}

// 備品の在庫警告（2026-10-02〜。docs/equipment-plan.md 10-1）。在庫が警告数量を下回った瞬間に1回だけ送る
// （連続送信の抑止は呼び出し側＝equipment.js の refreshWarning で warned_at を使って行う）。
// タップで在庫一覧を開く。発注は誰が気づいてもよいため、購読中の全端末へ送る
export async function notifyStockWarning({ name, qty, warnQty }) {
  await sendPush({
    title: '在庫警告',
    body: `${name} の在庫が ${qty} になりました（警告数量 ${warnQty}）。発注をご検討ください。`,
    url: '/equipment',
  })
}
