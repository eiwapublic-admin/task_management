// 設定（現行: Parm）
// 保存ボタンは置かず、項目ごとにすぐ保存する（保存に気づかず画面を移動するのを防ぐ。2026-12-03 依頼元の要望）。
//   選択・追加・削除 … その場で保存
//   文字・数字・時刻 … 入力が止まって少したつか、欄を離れたときに保存（画面を移動したときも保存）
// サーバーの PUT は設定全体を受け取るので、「最後に保存できた設定」に変えた項目だけを重ねて送る
// （入力途中で正しくない別の項目があっても、ほかの項目の保存を止めないため）。
import { useEffect, useRef, useState } from 'react'
import { api } from '../lib/api.js'
import PushCard from '../components/PushCard.jsx'
import { IconTrash } from '../../components/Icons.jsx'
import { formatBuildTime } from '../../lib/version.js'
import { reloadApp } from '../../pwa/reloadApp.js'

const RULES = [
  ['absent_min', '未出勤: 出勤予定から何分過ぎても出勤がないとき（管理者に通知）'],
  ['late_min', '遅刻: 出勤が予定より何分を超えて遅いとき'],
  ['early_min', '早退: 退勤が予定より何分を超えて早いとき'],
  ['no_out_min', '退勤漏れ: 退勤予定から何分過ぎても退勤がないとき（本人に通知）'],
  ['overtime_min', '超過: 退勤が予定より何分を超えて遅いとき'],
]
const DEFAULT_RULES = { absent_min: 10, late_min: 5, early_min: 5, no_out_min: 60, overtime_min: 30 }
const TYPE_DELAY = 800

const parseHolidays = (text) => text.split(/[\s,、]+/).map((s) => s.trim().replace(/\//g, '-')).filter(Boolean)
const sameJson = (a, b) => JSON.stringify(a) === JSON.stringify(b)

// カード見出しの右に出す保存の状態
function SaveState({ s }) {
  if (!s) return null
  if (s === 'saving') return <span className="works-save-state">保存中…</span>
  if (s === 'saved') return <span className="works-save-state is-ok">✓ 保存しました</span>
  return null
}
function SaveError({ s }) {
  return s && typeof s === 'object' ? <p className="works-error" style={{ margin: '8px 0 0' }}>{s.error}</p> : null
}
function CardTitle({ children, s }) {
  return (
    <div className="ui-card-title works-card-title-row">
      <span>{children}</span>
      <SaveState s={s} />
    </div>
  )
}

export default function Settings() {
  const [v, setV] = useState(null)
  const [holidayText, setHolidayText] = useState('')
  const [error, setError] = useState('')
  const [status, setStatus] = useState({})
  const [staff, setStaff] = useState([])
  const [blankManagers, setBlankManagers] = useState(0) // 労務管理者の「まだ選んでいない」行の数
  const savedRef = useRef(null) // 最後に保存できた（サーバーにある）設定
  const queueRef = useRef(Promise.resolve()) // 保存は 1 件ずつ順に送る
  const pendingRef = useRef({}) // 入力中でまだ送っていない項目
  const timerRef = useRef({})

  useEffect(() => {
    api('/api/works/staff')
      .then((d) => setStaff(d.items.filter((s) => s.status !== 'retired')))
      .catch(() => {})
  }, [])
  useEffect(() => {
    api('/api/works/settings')
      .then(({ settings }) => {
        savedRef.current = settings
        setV(settings)
        setHolidayText((settings.company_holidays || []).join('\n'))
      })
      .catch((e) => setError(e.message))
  }, [])

  // patch を保存する。sync=true なら保存後の値（サーバーで整えた値）を画面にも反映する
  // （入力中の欄は打っている途中の文字を消さないよう sync しない）
  const commit = (section, patch, { sync = false, after } = {}) => {
    queueRef.current = queueRef.current.then(async () => {
      setStatus((s) => ({ ...s, [section]: 'saving' }))
      try {
        const base = savedRef.current
        const body = {
          ...base,
          alert_rules: { ...DEFAULT_RULES, ...base.alert_rules },
          ...patch,
        }
        const { settings } = await api('/api/works/settings', { method: 'PUT', body })
        savedRef.current = settings
        if (sync) setV((cur) => ({ ...cur, ...Object.fromEntries(Object.keys(patch).map((k) => [k, settings[k]])) }))
        after?.(settings)
        setStatus((s) => ({ ...s, [section]: 'saved' }))
      } catch (e) {
        setStatus((s) => ({ ...s, [section]: { error: e.message } }))
      }
    })
  }
  // 入力中の項目: 少し待ってから保存。makePatch が null を返したら（変更なし・空欄）送らない
  const later = (key, section, makePatch, delay = TYPE_DELAY) => {
    pendingRef.current[key] = { section, makePatch }
    clearTimeout(timerRef.current[key])
    timerRef.current[key] = setTimeout(() => flush(key), delay)
  }
  const flush = (key, opts) => {
    clearTimeout(timerRef.current[key])
    const p = pendingRef.current[key]
    if (!p) return
    delete pendingRef.current[key]
    const patch = p.makePatch()
    if (patch && typeof patch === 'object' && patch.error) {
      setStatus((s) => ({ ...s, [p.section]: patch }))
      return
    }
    if (patch) commit(p.section, patch, opts)
  }
  // 画面を移動する・アプリを閉じるときも、入力途中の項目を保存する
  useEffect(() => {
    const flushAll = () => Object.keys(pendingRef.current).forEach((k) => flush(k))
    window.addEventListener('pagehide', flushAll)
    return () => {
      window.removeEventListener('pagehide', flushAll)
      flushAll()
    }
    // flush・commit は ref と setState だけを使うので、最初の描画のものでよい
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (!v) return error ? <p className="works-error">{error}</p> : <p className="works-muted">読み込み中…</p>

  // --- 労務管理者 ---
  const managerIds = v.labor_manager_ids || []
  const saveManagers = (ids) => {
    setV({ ...v, labor_manager_ids: ids })
    commit('managers', { labor_manager_ids: ids }, { sync: true })
  }
  const staffLabel = (s) => `${s.code} ${s.name}${s.user_id ? '' : '（アプリ未登録）'}`
  const managerOptions = (current) => staff.filter((s) => s.id === current || !managerIds.includes(s.id))
  const managerRows = [...managerIds.map((id) => ({ id })), ...Array.from({ length: blankManagers }, () => ({ id: '' }))]
  const changeManager = (i, id) => {
    if (!id) return
    if (i < managerIds.length) {
      saveManagers(managerIds.map((x, j) => (j === i ? id : x)))
    } else {
      setBlankManagers((n) => n - 1)
      saveManagers([...managerIds, id])
    }
  }
  const removeManager = (i) => {
    if (i < managerIds.length) saveManagers(managerIds.filter((_, j) => j !== i))
    else setBlankManagers((n) => n - 1)
  }

  // --- 休憩 ---
  const saveBreaksNow = (windows) => {
    delete pendingRef.current.breaks
    clearTimeout(timerRef.current.breaks)
    setV({ ...v, break_windows: windows })
    commit('breaks', { break_windows: windows })
  }
  const setWin = (i, k, val) => {
    const windows = v.break_windows.map((w, j) => (j === i ? { ...w, [k]: val } : w))
    setV({ ...v, break_windows: windows })
    later('breaks', 'breaks', () => (sameJson(windows, savedRef.current.break_windows) ? null : { break_windows: windows }))
  }

  // --- 数字の欄（打刻と予定） ---
  const numberField = (key, section) => ({
    value: v[key] ?? '',
    onChange: (e) => {
      const val = e.target.value
      setV({ ...v, [key]: val })
      later(key, section, () => {
        if (String(val).trim() === '') return { error: '数字を入力してください' }
        const n = Number(val)
        return n === savedRef.current[key] ? null : { [key]: n }
      })
    },
    onBlur: () => flush(key),
  })
  // 要確認のしきい値（alert_rules の中の 1 項目）
  const ruleField = (k) => ({
    value: v.alert_rules?.[k] ?? DEFAULT_RULES[k],
    onChange: (e) => {
      const val = e.target.value
      setV({ ...v, alert_rules: { ...DEFAULT_RULES, ...v.alert_rules, [k]: val } })
      later(`rule_${k}`, 'alerts', () => {
        if (String(val).trim() === '') return { error: '数字を入力してください' }
        const saved = { ...DEFAULT_RULES, ...savedRef.current.alert_rules }
        if (Number(val) === saved[k]) return null
        // 最後に保存できたしきい値に、この 1 項目だけ重ねる
        return { alert_rules: { ...saved, [k]: Number(val) } }
      })
    },
    onBlur: () => flush(`rule_${k}`),
  })

  // --- 会社の休日 ---
  const holidayChange = (e) => {
    const text = e.target.value
    setHolidayText(text)
    later('holidays', 'holidays', () => {
      const list = parseHolidays(text)
      return sameJson(list, savedRef.current.company_holidays) ? null : { company_holidays: list }
    }, 1500)
  }
  // 欄を離れたら、保存した形（日付順・重複なし）に表示を整える。保存できなかったときは打った文字を残す
  const holidayBlur = () => {
    const text = holidayText
    flush('holidays')
    queueRef.current = queueRef.current.then(() => {
      const saved = savedRef.current.company_holidays || []
      const list = [...new Set(parseHolidays(text).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)))].sort()
      if (sameJson(list, saved)) setHolidayText(saved.join('\n'))
    })
  }

  return (
    <>
      <p className="ui-note" style={{ marginTop: 0 }}>変更はその場で自動的に保存されます（保存ボタンはありません）。</p>
      <div className="ui-card">
        <CardTitle s={status.managers}>労務管理者</CardTitle>
        <p className="ui-note" style={{ marginTop: 0 }}>
          休暇の申請を承認・却下できる人です（複数名可）。申請が来るとこの人たちに通知します。自分の申請は、ほかの労務管理者が承認します。だれも選ばないときは、eWorks の管理者全員が承認できます。※ アプリの管理者（ログインして管理画面を使える人）である必要があります。
        </p>
        {managerRows.length === 0 && <p className="works-muted" style={{ margin: '0 0 8px' }}>未設定（管理者全員が承認できます）</p>}
        {managerRows.map((row, i) => {
          const known = !row.id || staff.length === 0 || staff.some((s) => s.id === row.id)
          return (
            <div key={row.id || `blank-${i}`} className="works-manager-row">
              <select className="ui-select" value={row.id} onChange={(e) => changeManager(i, e.target.value)} aria-label={`労務管理者 ${i + 1}`}>
                {!row.id && <option value="">選択してください</option>}
                {!known && <option value={row.id}>（退職したスタッフ）</option>}
                {managerOptions(row.id).map((s) => (
                  <option key={s.id} value={s.id}>{staffLabel(s)}</option>
                ))}
              </select>
              <button type="button" className="icon-btn-delete" title="この労務管理者を外す" aria-label="この労務管理者を外す" onClick={() => removeManager(i)}>
                <IconTrash />
              </button>
            </div>
          )
        })}
        <button
          type="button"
          className="icon-btn-add works-add-btn is-inline"
          title="労務管理者を追加"
          aria-label="労務管理者を追加"
          disabled={blankManagers > 0 || managerIds.length >= staff.length}
          onClick={() => setBlankManagers((n) => n + 1)}
        >
          ＋
        </button>
        <SaveError s={status.managers} />
      </div>
      <div className="ui-card" style={{ marginTop: 12 }}>
        <CardTitle s={status.breaks}>休憩</CardTitle>
        <p className="ui-note" style={{ marginTop: 0 }}>勤務がこの時間帯をまたぐとき（開始より前に始まり、終了より後に終わる）だけ休憩を差し引きます。スタッフごとの例外は勤務体系で設定します。</p>
        {v.break_windows.map((w, i) => (
          <div key={i} className="works-row-actions works-break-row">
            <input className="ui-input" style={{ width: 'auto' }} type="time" value={w.start} onChange={(e) => setWin(i, 'start', e.target.value)} onBlur={() => flush('breaks')} />
            〜
            <input className="ui-input" style={{ width: 'auto' }} type="time" value={w.end} onChange={(e) => setWin(i, 'end', e.target.value)} onBlur={() => flush('breaks')} />
            <button type="button" className="icon-btn-delete" title="この休憩時間帯を削除" aria-label="この休憩時間帯を削除" onClick={() => saveBreaksNow(v.break_windows.filter((_, j) => j !== i))}>
              <IconTrash />
            </button>
          </div>
        ))}
        <button type="button" className="btn-plain" onClick={() => saveBreaksNow([...v.break_windows, { start: '12:00', end: '13:00' }])}>＋ 休憩時間帯を追加</button>
        <SaveError s={status.breaks} />
      </div>
      <div className="ui-card" style={{ marginTop: 12 }}>
        <CardTitle s={status.schedule}>打刻と予定</CardTitle>
        <div className="works-grid-2">
          <label className="ui-field">
            <span>打刻の丸め単位（出勤は切り上げ・退勤は切り捨て）</span>
            <select
              className="ui-select"
              value={v.rounding_minutes}
              onChange={(e) => {
                const n = Number(e.target.value)
                setV({ ...v, rounding_minutes: n })
                commit('schedule', { rounding_minutes: n }, { sync: true })
              }}
            >
              {[1, 5, 10, 15, 30, 60].map((n) => <option key={n} value={n}>{n} 分</option>)}
            </select>
          </label>
          <label className="ui-field">
            <span>翌月の予定を作る日（毎月）</span>
            <input className="ui-input" inputMode="numeric" {...numberField('schedule_create_day', 'schedule')} />
          </label>
          <label className="ui-field">
            <span>招待リンクの有効日数</span>
            <input className="ui-input" inputMode="numeric" {...numberField('invite_valid_days', 'schedule')} />
          </label>
        </div>
        <SaveError s={status.schedule} />
      </div>
      <div className="ui-card" style={{ marginTop: 12 }}>
        <CardTitle s={status.alerts}>要確認</CardTitle>
        <p className="ui-note" style={{ marginTop: 0 }}>未出勤・退勤漏れは、入力方法が「QR」でアプリに登録済みのスタッフだけを見ます。位置の不一致は、現場の緯度・経度を登録した現場だけで判定します（許容距離は現場ごと。既定 300m）。</p>
        <div className="works-grid-2">
          {RULES.map(([k, label]) => (
            <label key={k} className="ui-field">
              <span>{label}</span>
              <input className="ui-input" inputMode="numeric" {...ruleField(k)} />
            </label>
          ))}
          <label className="ui-field">
            <span>要確認を出し始める日（これより前の日は出しません）</span>
            <input
              className="ui-input"
              type="date"
              value={v.alerts_from || ''}
              onChange={(e) => {
                const val = e.target.value
                setV({ ...v, alerts_from: val })
                later('alerts_from', 'alerts', () => ((val || null) === (savedRef.current.alerts_from || null) ? null : { alerts_from: val || null }))
              }}
              onBlur={() => flush('alerts_from')}
            />
          </label>
        </div>
        <SaveError s={status.alerts} />
      </div>
      <div className="ui-card" style={{ marginTop: 12 }}>
        <CardTitle s={status.holidays}>会社の休日（年末年始など）</CardTitle>
        <p className="ui-note" style={{ marginTop: 0 }}>タスク管理の日報カレンダーで「休館日」にした日は、自動で会社の休日になります（ここに入れる必要はありません）。それ以外に休みにしたい日だけ、1 行に 1 日、2026-12-30 の形で入力します。国民の祝日も入力は不要です。</p>
        <textarea className="ui-textarea" rows={6} value={holidayText} onChange={holidayChange} onBlur={holidayBlur} />
        <SaveError s={status.holidays} />
      </div>
      <PushCard admin />
      {/* 版の表示と「最新に更新」（ホームを廃止したのでここへ。2026-11-24） */}
      <div className="ui-card" style={{ marginTop: 12 }}>
        <div className="ui-card-title">アプリ</div>
        <div className="works-row-actions" style={{ marginBottom: 0 }}>
          <span className="works-muted">ver.{formatBuildTime()}</span>
          <button type="button" className="btn-plain" onClick={() => reloadApp({ to: '/settings' })}>最新に更新</button>
        </div>
      </div>
    </>
  )
}
