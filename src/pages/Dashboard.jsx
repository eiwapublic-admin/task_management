import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import KanbanBoard from '../components/KanbanBoard'
import AppHeader from '../components/AppHeader'
import { fetchTasks, fetchSettings, updateTaskStatus, setTaskSpam } from '../lib/tasks'
import { createTask, updateTask } from '../lib/api'
import { loadPersisted, savePersisted } from '../lib/persistCache'
import { createReport, addEntry, todayJST, nowHHMM } from '../lib/reports'
import { BILLING_URL } from '../lib/pricing'
import './Dashboard.css'

// バックエンドの取り込み処理を画面に反映するための自動更新間隔（ミリ秒）。
// 取得処理の完了を正確に検知するのは難しいため、一定間隔での再取得と
// タブ復帰時の再取得で最新状態に追従する。
const AUTO_REFRESH_MS = 5 * 60 * 1000

// settings.api_credit_alert（JSON文字列 or 空）を解釈してメッセージを返す
function parseCreditAlert(raw) {
  if (!raw) return null
  try {
    const obj = JSON.parse(raw)
    return obj.message || 'APIクレジットが不足している可能性があります。'
  } catch {
    return String(raw)
  }
}

// settings.api_limit_alert（JSON文字列 or 空）を解釈する。1日あたり上限に達して
// AI処理を停止したときだけ立つ（2026-09-04）。日付が変わった記録は表示しない。
function parseLimitAlert(raw) {
  if (!raw) return null
  try {
    const obj = JSON.parse(raw)
    const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Tokyo' })
    if (obj.day && obj.day !== today) return null
    return obj.message || '本日のAI利用が上限に達したため、AI処理を停止しています。'
  } catch {
    return String(raw)
  }
}

const DEFAULT_ASSIGNEES = ['橋口', '西川', '岡田']

function parseAssignees(raw) {
  if (!raw) return DEFAULT_ASSIGNEES
  try {
    const arr = JSON.parse(raw)
    return Array.isArray(arr) && arr.length > 0 ? arr : DEFAULT_ASSIGNEES
  } catch {
    return DEFAULT_ASSIGNEES
  }
}

// 画面を開き直したときに前回のタスク・設定をすぐ出すための控え（2026-12-09。表示の高速化）。
// メモリに持ち、端末にも控える（lib/persistCache.js。アプリを開き直した直後もすぐ出す）。
// 表示したあと裏で取り直して差し替える
const boardCache = { tasks: null, settings: null }

function restoreBoardCache() {
  if (boardCache.tasks !== null) return
  const saved = loadPersisted('board')
  if (saved && Array.isArray(saved.tasks)) {
    boardCache.tasks = saved.tasks
    boardCache.settings = saved.settings || null
  }
}

export default function Dashboard() {
  restoreBoardCache()
  const cachedSettings = boardCache.settings || {}
  const [tasks, setTasks] = useState(() => boardCache.tasks || [])
  const [assignees, setAssignees] = useState(() => parseAssignees(cachedSettings.assignees))
  const [lastFetchAt, setLastFetchAt] = useState(() => cachedSettings.last_fetch_at || null)
  const [loading, setLoading] = useState(() => boardCache.tasks === null)
  const [error, setError] = useState('')
  const [creditAlert, setCreditAlert] = useState(() => parseCreditAlert(cachedSettings.api_credit_alert))
  // 1日あたり上限に達してAI処理を停止した旨の通知（2026-09-04）
  const [limitAlert, setLimitAlert] = useState(() => parseLimitAlert(cachedSettings.api_limit_alert))
  const [sharedGmail, setSharedGmail] = useState(() => cachedSettings.shared_gmail || '')
  const navigate = useNavigate()
  // 楽観的更新中のステータス書き込み件数。0 より大きい間は自動更新をスキップし、
  // 未確定の変更が背景の再取得で巻き戻されるのを防ぐ。
  const pendingWrites = useRef(0)

  const load = useCallback(async ({ silent = false } = {}) => {
    // 手動反映（silent=false）以外ではエラー表示をクリアしない
    if (!silent) setError('')
    try {
      const [taskList, settings] = await Promise.all([fetchTasks(), fetchSettings()])
      boardCache.settings = settings
      setTasks(taskList)
      setAssignees(parseAssignees(settings.assignees))
      setLastFetchAt(settings.last_fetch_at || null)
      setCreditAlert(parseCreditAlert(settings.api_credit_alert))
      setLimitAlert(parseLimitAlert(settings.api_limit_alert))
      setSharedGmail(settings.shared_gmail || '')
    } catch (err) {
      if (!silent) setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  // 画面の操作（ステータス変更など）で変わったタスクも控えに反映する
  useEffect(() => {
    if (loading) return
    boardCache.tasks = tasks
    savePersisted('board', { tasks, settings: boardCache.settings })
  }, [tasks, loading])

  // 自動更新: 一定間隔での再取得 + タブ復帰時の再取得（C2）。
  // 未確定のステータス変更がある間や手動取得中はスキップする。
  useEffect(() => {
    function silentRefresh() {
      if (pendingWrites.current > 0) return
      if (document.hidden) return
      load({ silent: true })
    }
    const timer = setInterval(silentRefresh, AUTO_REFRESH_MS)
    function onVisible() {
      if (!document.hidden) silentRefresh()
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [load])

  async function handleStatusChange(task, status) {
    const prev = tasks
    // 楽観的更新: 先に画面を更新し、失敗したら戻す
    setTasks((list) => list.map((t) => (t.id === task.id ? { ...t, status } : t)))
    pendingWrites.current += 1
    try {
      // 操作ログは Worker（サーバー側）が更新と同時に記録する
      await updateTaskStatus(task.id, status)
    } catch (err) {
      setTasks(prev)
      setError(err.message)
    } finally {
      pendingWrites.current -= 1
    }
  }

  // タスク詳細の「スパム」ボタン。スパムフラグを立てるとサーバー側で完了＋アーカイブへ
  // 移るため、カンバンからは即座に消す。続けて他のタスクを処理できるよう、画面は
  // メイン（カンバン）に留まる（2026-07-31。従来はアーカイブ画面へ遷移していた）。
  async function handleSpamTask(task) {
    const prev = tasks
    setTasks((list) => list.filter((t) => t.id !== task.id))
    pendingWrites.current += 1
    try {
      await setTaskSpam(task.id, true)
    } catch (err) {
      setTasks(prev)
      setError(err.message)
    } finally {
      pendingWrites.current -= 1
    }
  }

  // タスクの手動登録（未処理列の「＋」から）。登録後に一覧を再取得する。
  async function handleCreateTask(values) {
    const res = await createTask(values)
    await load()
    return res.task
  }

  // タスク詳細の「日報に追加」。当日の日報（未作成なら作成）に、タスクのタイトルを
  // 内容とした作業記録を追加し、日報の該当日入力画面へ遷移する。
  async function handleAddToReport(task) {
    const today = todayJST()
    const report = await createReport(today)
    await addEntry(report.id, {
      entry_time: nowHHMM(),
      content: task.title,
      source_task_id: task.id,
    })
    navigate(`/reports/${today}`)
  }

  // 詳細画面での担当者・期限・留意事項の編集保存。更新後のタスクを返す。
  async function handleUpdateTask(id, values) {
    const res = await updateTask(id, values)
    // 楽観的にローカルへ反映しつつ、確定値で一覧を再取得する
    if (res.task) {
      setTasks((list) => list.map((t) => (t.id === id ? { ...t, ...res.task } : t)))
    }
    load({ silent: true })
    return res.task
  }

  return (
    <div className="ui-page">
      <AppHeader lastFetchAt={lastFetchAt} />

      <div className="app-scroll">
        {creditAlert && (
          <div className="dashboard-banner dashboard-credit-alert" role="alert">
            <span>
              ⚠️ APIクレジットが不足し、メールの自動分類が停止しています。チャージ後にハンバーガーメニューの「今すぐ取得」で再開できます。
            </span>
            <a
              className="dashboard-credit-button"
              href={BILLING_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              APIクレジットをチャージ
            </a>
          </div>
        )}
        {limitAlert && (
          <div className="dashboard-banner dashboard-credit-alert" role="alert">
            <span>⚠️ {limitAlert}</span>
            <Link className="dashboard-credit-button" to="/usage">
              上限を変更
            </Link>
          </div>
        )}
        {error && (
          <p className="dashboard-banner dashboard-error" role="alert">
            {error}
          </p>
        )}

        {loading ? (
          <p className="dashboard-loading">読み込み中…</p>
        ) : tasks.length === 0 ? (
          <div className="dashboard-empty">
            <p>まだタスクがありません。</p>
            <p className="dashboard-empty-hint">
              ハンバーガーメニューの「今すぐ取得」を押すと共有メールを取得・分類します。
              まだ配信が始まったばかりの場合は、メールが届いてから取得してください。
            </p>
          </div>
        ) : (
          <KanbanBoard
            tasks={tasks}
            assignees={assignees}
            onStatusChange={handleStatusChange}
            onCreateTask={handleCreateTask}
            onUpdateTask={handleUpdateTask}
            onOpenArchive={() => navigate('/archive')}
            onSpamTask={handleSpamTask}
            onAddToReport={handleAddToReport}
            sharedGmail={sharedGmail}
          />
        )}
      </div>
    </div>
  )
}
