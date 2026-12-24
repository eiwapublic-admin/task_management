// スタッフ（現行: eSales 担当者マスタ＋勤怠システムの従業員。決定事項 13）
// 詳細では 基本情報（招待＝初回登録・パスワード再設定を含む）・勤務体系（適用開始日つき）を扱う
import { useEffect, useState } from 'react'
import KeyCell from '../components/KeyCell.jsx'
import Modal, { ModalFoot } from '../components/Modal.jsx'
import { useList } from '../components/useList.js'
import { api, hhmm, STATUS_LABEL, WEEKDAYS } from '../lib/api.js'
import { toHalfWidth } from '../../lib/halfWidthInput.js'
import AddButton from '../components/AddButton.jsx'
import TimeInput from '../../components/TimeInput.jsx'
import { useFillHeight } from '../components/useFillHeight.js'
import { IconTrash } from '../../components/Icons.jsx'

const METHOD_LABEL = { qr: 'QR（現場の QR をかざす）', self: '本人が入力', proxy: '管理者が代理入力' }
// 一覧での短い表記
const METHOD_SHORT = { qr: 'QR', self: '本人', proxy: '管理者' }
const METHOD_NOTE = {
  qr: '本人が現場に掲示した QR をかざして記録します。',
  self: '本人がアプリで出勤・退勤の時刻を入力します（「予定通り」や 1 か月分の一括入力もできます）。日報の担当名を入れると、日報の作業時間がその日の出退勤に入ります（テレワークの日は本人が入力）。',
  proxy: '手書きの出勤簿を見て、管理者がカレンダーから入力します。日報の担当名を入れると、日報の作業時間も入ります。',
}

export default function Staff() {
  const fillRef = useFillHeight()
  const { items, error, reload } = useList('/api/works/staff')
  const { items: patterns } = useList('/api/works/patterns')
  const { items: sites } = useList('/api/works/sites')
  const [filter, setFilter] = useState('current')
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(null)
  const siteName = new Map((sites || []).map((x) => [x.id, x.name]))
  // フリー検索（2026-11-25）: 空白で区切った語がすべて、コード・氏名・ふりがな・所属・入力方法・日報の担当名・メモのどれかに含まれる人
  const words = toHalfWidth(q).toLowerCase().split(/\s+/).filter(Boolean)
  const list = (items || [])
    .filter((s) => filter === 'all' || s.status !== 'retired')
    .filter((s) => {
      if (!words.length) return true
      const hay = toHalfWidth([s.code, s.name, s.kana, s.dept, METHOD_SHORT[s.punch_method || 'qr'], s.report_name, s.note, STATUS_LABEL[s.status]].filter(Boolean).join(' ')).toLowerCase()
      return words.every((w) => hay.includes(w))
    })

  return (
    <>
      <div className="works-sticky works-head">
        <div className="works-row-actions">
          <div className="ui-segmented">
            <button type="button" className={`ui-segmented-btn ${filter === 'current' ? 'is-active' : ''}`} onClick={() => setFilter('current')}>在籍・休職</button>
            <button type="button" className={`ui-segmented-btn ${filter === 'all' ? 'is-active' : ''}`} onClick={() => setFilter('all')}>退職者も表示</button>
          </div>
          <input className="ui-input works-search" type="search" placeholder="検索（氏名・コード・ふりがななど）" value={q} onChange={(e) => setQ(e.target.value)} aria-label="スタッフを検索" />
        </div>
        <AddButton label="新しいスタッフ" onClick={() => setOpen({ code: '', name: '', kana: '', dept: '', hired_on: '', status: 'active', punch_method: 'qr', report_name: '', note: '' })} />
      </div>
      {error && <p className="works-error">{error}</p>}
      <div className="ui-table-wrap works-scroll" ref={fillRef}>
        {/* PC では横スクロールしない幅に収める（2026-12-03）: 見出しを短く・余白を詰め、主な現場と日報の担当名は折り返す */}
        <table className="ui-table works-clickable works-staff-table works-master-table">
          <thead>
            <tr><th className="works-key">氏名</th><th>所属</th><th className="works-wrap">主な現場</th><th>出退勤</th><th>状態</th><th>アプリ</th></tr>
          </thead>
          <tbody>
            {list.map((s) => (
              <tr key={s.id} onClick={() => setOpen(s)}>
                <KeyCell name={s.name} code={s.code} />
                <td>{s.dept}</td>
                <td className="works-wrap">{siteName.get(s.main_site_id) || <span className="works-muted">—</span>}</td>
                <td className="works-wrap">{METHOD_SHORT[s.punch_method || 'qr']}{s.report_name ? <span className="works-muted works-sub">日報: {s.report_name}</span> : ''}</td>
                <td>{s.status === 'active' ? STATUS_LABEL.active : <span className={`ui-badge ${s.status === 'leave' ? 'is-warn' : ''}`}>{STATUS_LABEL[s.status]}</span>}</td>
                <td>{s.user_id ? '登録済み' : <span className="works-muted">未登録</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {items && list.length === 0 && <div className="ui-empty">{words.length ? '検索に合うスタッフがいません' : 'スタッフがいません'}</div>}
      </div>
      {open && (
        <StaffDetail
          value={open}
          patterns={patterns || []}
          sites={sites || []}
          onClose={() => setOpen(null)}
          onDone={() => { reload(); setOpen(null) }}
        />
      )}
    </>
  )
}

function StaffDetail({ value, patterns, sites, onClose, onDone }) {
  const [tab, setTab] = useState('basic')
  const isNew = !value.id
  return (
    <Modal title={isNew ? 'スタッフを登録' : `${value.code} ${value.name}`} onClose={onClose} size="xl">
      {/* タブだと気づきにくいとの依頼元の要望（2026-12-08）で、画面幅いっぱいの大きなタブにして説明を添える */}
      {!isNew && (
        <div className="works-tabs" role="tablist">
          {[['basic', '基本情報'], ['schedule', '勤務体系']].map(([k, label]) => (
            <button key={k} type="button" role="tab" aria-selected={tab === k} className={`works-tab ${tab === k ? 'is-active' : ''}`} onClick={() => setTab(k)}>
              <span className="works-tab-label">{label}</span>
            </button>
          ))}
        </div>
      )}
      {tab === 'basic' && (
        <>
          <BasicForm value={value} onDone={onDone} />
          {!isNew && (
            <section className="works-section">
              <h3 className="works-section-title">アプリの利用</h3>
              <Invites staff={value} />
            </section>
          )}
        </>
      )}
      {tab === 'schedule' && <Schedules staff={value} patterns={patterns} sites={sites} onDone={onDone} />}
    </Modal>
  )
}

function BasicForm({ value, onDone }) {
  const [v, setV] = useState({ ...value, hired_on: value.hired_on || '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value })
  const save = async () => {
    setError('')
    setBusy(true)
    try {
      const { code, name, kana, dept, hired_on, status, note, punch_method, report_name } = v
      const fields = { code, name, kana, dept, hired_on, status, note, punch_method: punch_method || 'qr', report_name: report_name || '' }
      const body = v.id ? { id: v.id, ...fields } : fields
      await api('/api/works/staff', { method: v.id ? 'PATCH' : 'POST', body })
      onDone()
    } catch (e) {
      setError(e.message)
      setBusy(false)
    }
  }
  return (
    <>
      <div className="works-staff-row1">
        <label className="ui-field"><span>担当者コード</span><input className="ui-input" value={v.code} onChange={set('code')} /></label>
        <label className="ui-field"><span>氏名</span><input className="ui-input" value={v.name} onChange={set('name')} /></label>
        <label className="ui-field"><span>ふりがな</span><input className="ui-input" value={v.kana || ''} onChange={set('kana')} /></label>
        <label className="ui-field"><span>所属コード</span><input className="ui-input" value={v.dept || ''} onChange={set('dept')} /></label>
      </div>
      <div className="works-staff-row2">
        <label className="ui-field"><span>入社日</span><input className="ui-input" type="date" value={v.hired_on} onChange={set('hired_on')} /></label>
        <label className="ui-field">
          <span>在籍状態</span>
          <select className="ui-select" value={v.status} onChange={set('status')}>
            {Object.entries(STATUS_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </label>
        <label className="ui-field"><span>メモ</span><input className="ui-input" value={v.note || ''} onChange={set('note')} /></label>
      </div>
      <div className="works-staff-row3">
        <label className="ui-field">
          <span>出勤・退勤の入力方法</span>
          <select className="ui-select" value={v.punch_method || 'qr'} onChange={set('punch_method')}>
            {Object.entries(METHOD_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </label>
        <label className="ui-field">
          <span>日報の担当名（日報の時刻を出退勤に写す）</span>
          <input className="ui-input" value={v.report_name || ''} onChange={set('report_name')} placeholder="例: 西川" />
        </label>
      </div>
      <p className="ui-note" style={{ margin: 0 }}>{METHOD_NOTE[v.punch_method || 'qr']}</p>
      <p className="ui-note" style={{ margin: 0 }}>入社日は有給休暇の付与に使います。電話番号・住所などの個人情報はこのシステムには登録しません。</p>
      {error && <div className="works-error">{error}</div>}
      <ModalFoot>
        <div className="ui-modal-foot-end">
          <button type="button" className="btn-primary works-btn-accent" disabled={busy} onClick={save}>{busy ? '保存中…' : '保存'}</button>
        </div>
      </ModalFoot>
    </>
  )
}

// パターンの表示名（勤務時間つき）
const patternLabel = (p) => `${p.name}（${hhmm(p.start_time)}〜${hhmm(p.end_time)}）`

const emptySchedule = () => ({
  valid_from: new Date().toISOString().slice(0, 10),
  main_site_id: '',
  weekday_pattern_ids: [null, null, null, null, null, null, null],
  break_overrides: [],
  holiday_weekdays: [],
  monthly_transport_fee: '',
  weekday_transport_fees: [null, null, null, null, null, null, null, null, null],
  special_patterns: {},
  weekday_site_ids: [null, null, null, null, null, null, null, null, null],
})

// 勤務体系の行: 日〜土・祝日・休館日（2026-12-08。番号は worker/lib/works/plans.js の dayRule と同じ）
const SLOTS = [...WEEKDAYS.map((w, i) => ({ i, label: w })), { i: 7, label: '祝日' }, { i: 8, label: '休館日' }]
const SPECIAL_KEY = { 7: 'holiday', 8: 'closed' }
const slotPattern = (sch, i) => (i < 7 ? sch.weekday_pattern_ids?.[i] : sch.special_patterns?.[SPECIAL_KEY[i]]) || null
const withSlotPattern = (sch, i, v) =>
  i < 7
    ? { ...sch, weekday_pattern_ids: sch.weekday_pattern_ids.map((x, j) => (j === i ? v || null : x)) }
    : { ...sch, special_patterns: { ...(sch.special_patterns || {}), [SPECIAL_KEY[i]]: v || null } }
// 曜日別の例外の休憩（break_overrides: [{ dow, start, end }]。dow は 0=日〜6=土）。表の 1 行に 1 つ（2026-12-10）
const breakOf = (sch, dow) => (sch.break_overrides || []).find((o) => o.dow === dow) || null
const withBreak = (sch, dow, key, v) => {
  const cur = breakOf(sch, dow) || { dow, start: '', end: '' }
  const next = { ...cur, [key]: v }
  const rest = (sch.break_overrides || []).filter((o) => o.dow !== dow)
  const list = next.start || next.end ? [...rest, next] : rest
  return { ...sch, break_overrides: list.sort((a, b) => a.dow - b.dow) }
}

function Schedules({ staff, patterns, sites, onDone }) {
  const [perfect, setPerfect] = useState(!!staff.perfect_attendance)
  const path = `/api/works/schedules?staff_id=${staff.id}`
  const [items, setItems] = useState(null)
  const [edit, setEdit] = useState(null)
  const [error, setError] = useState('')
  // 例外の休憩が空欄のときに薄い字で見せる標準の休憩時間（設定の休憩時間帯の 1 つめ）
  const [stdBreak, setStdBreak] = useState(null)
  useEffect(() => {
    api('/api/works/settings').then(({ settings }) => setStdBreak(settings?.break_windows?.[0] || null)).catch(() => {})
  }, [])
  const reload = () => api(path).then((d) => setItems(d.items)).catch((e) => setError(e.message))
  useEffect(() => {
    api(path).then((d) => setItems(d.items)).catch((e) => setError(e.message))
  }, [path])
  const patternName = (id) => { const p = patterns.find((x) => x.id === id); return p ? patternLabel(p) : '' }
  const siteName = (id) => sites.find((s) => s.id === id)?.name || ''

  const save = async () => {
    setError('')
    if ((edit.break_overrides || []).some((o) => !o.start || !o.end)) {
      setError('例外の休憩は開始と終了の両方を入力してください（標準どおりなら両方とも空欄）')
      return
    }
    if ((edit.break_overrides || []).some((o) => o.start >= o.end)) {
      setError('例外の休憩は終了を開始より後にしてください')
      return
    }
    try {
      await api('/api/works/schedules', { method: 'POST', body: { ...edit, staff_id: staff.id } })
      // 「休館日も勤務する」はスタッフごとの設定（勤務体系の適用開始日には左右されない）
      // 「皆勤手当の対象」もスタッフごとの設定（2026-12-08）
      if (perfect !== !!staff.perfect_attendance) {
        await api('/api/works/staff', { method: 'PATCH', body: { id: staff.id, perfect_attendance: perfect } })
      }
      onDone()
    } catch (e) {
      setError(e.message)
    }
  }
  const remove = async (id) => {
    try {
      await api(`/api/works/schedules?id=${id}`, { method: 'DELETE' })
      reload()
    } catch (e) {
      setError(e.message)
    }
  }

  if (edit) {
    return (
      <>
        {/* 上段は下の曜日別の表と同じ列幅の grid。主な現場＝「勤務場所（例外）」列、月額の交通費＝「交通費」列に揃える（2026-12-10） */}
        <div className="works-sched-top">
          <div className="works-sched-top-left">
            <label className="ui-field works-sched-from"><span>適用開始日</span><input className="ui-input" type="date" value={edit.valid_from} onChange={(e) => setEdit({ ...edit, valid_from: e.target.value })} /></label>
            <label className="works-sched-perfect"><input type="checkbox" checked={perfect} onChange={(e) => setPerfect(e.target.checked)} /> 皆勤手当の対象</label>
          </div>
          <label className="ui-field works-sched-main">
            <span>主な現場</span>
            <select className="ui-select" value={edit.main_site_id || ''} onChange={(e) => setEdit({ ...edit, main_site_id: e.target.value })}>
              <option value="">（なし）</option>
              {sites.filter((s) => s.active || s.id === edit.main_site_id).map((s) => <option key={s.id} value={s.id}>{s.code} {s.name}</option>)}
            </select>
          </label>
          <label className="ui-field works-sched-month">
            <span>月額交通費</span>
            <input className="ui-input works-sched-fee" inputMode="numeric" value={edit.monthly_transport_fee ?? ''} onChange={(e) => setEdit({ ...edit, monthly_transport_fee: e.target.value })} aria-label="月額の交通費（円）" />
          </label>
        </div>
        <div className="ui-label">曜日別の設定</div>
        {/* 表は 1 行 = 曜日（祝日・休館日を含む）。タブキーは同じ列の中を縦に進むよう、列ごとに並べた grid で作る（2026-12-08） */}
        <div className="works-sched-grid" role="table" aria-label="曜日別の設定">
          <div className="works-sched-head" role="columnheader" />
          {SLOTS.map((sl) => (
            <div key={`l${sl.i}`} className={`works-sched-label ${sl.i >= 7 ? 'is-special' : ''}`} role="rowheader">{sl.label}</div>
          ))}

          <div className="works-sched-head" role="columnheader">出勤パターン</div>
          {SLOTS.map((sl) => (
            <div key={`p${sl.i}`} className="works-sched-cell">
              <select className="ui-select" value={slotPattern(edit, sl.i) || ''} onChange={(e) => setEdit(withSlotPattern(edit, sl.i, e.target.value))} aria-label={`${sl.label}の出勤パターン`}>
                <option value="">休み</option>
                {sl.i >= 7 && <option value="weekday">曜日どおり</option>}
                {patterns.filter((p) => p.active || p.id === slotPattern(edit, sl.i)).map((p) => <option key={p.id} value={p.id}>{patternLabel(p)}</option>)}
              </select>
            </div>
          ))}

          <div className="works-sched-head" role="columnheader">休憩（例外）</div>
          {SLOTS.map((sl) => {
            // 祝日・休館日の行は、その日の曜日の例外休憩を使う（plans.js は曜日で引く）ので入力欄なし
            if (sl.i >= 7) return <div key={`b${sl.i}`} className="works-sched-cell works-sched-break-na" title="その日の曜日の休憩を使います">—</div>
            const o = breakOf(edit, sl.i)
            return (
              <div key={`b${sl.i}`} className="works-sched-cell works-sched-break">
                <TimeInput className="ui-input" value={o?.start?.slice(0, 5) || ''} onChange={(v) => setEdit((x) => withBreak(x, sl.i, 'start', v))} placeholder={stdBreak ? hhmm(stdBreak.start) : ''} selectOnFocus aria-label={`${sl.label}の休憩の開始`} />
                <span className="works-sched-break-sep">〜</span>
                <TimeInput className="ui-input" value={o?.end?.slice(0, 5) || ''} onChange={(v) => setEdit((x) => withBreak(x, sl.i, 'end', v))} placeholder={stdBreak ? hhmm(stdBreak.end) : ''} selectOnFocus aria-label={`${sl.label}の休憩の終了`} />
              </div>
            )
          })}

          <div className="works-sched-head" role="columnheader">勤務場所（例外）</div>
          {SLOTS.map((sl) => {
            const ids = edit.weekday_site_ids || []
            return (
              <div key={`s${sl.i}`} className="works-sched-cell">
                <select
                  className="ui-select"
                  value={ids[sl.i] || ''}
                  onChange={(e) => setEdit({ ...edit, weekday_site_ids: Array.from({ length: 9 }, (_, j) => (j === sl.i ? e.target.value || null : ids[j] || null)) })}
                  aria-label={`${sl.label}の勤務場所`}
                >
                  <option value="">（主な現場）</option>
                  {sites.filter((x) => x.active || x.id === ids[sl.i]).map((x) => <option key={x.id} value={x.id}>{x.code} {x.name}</option>)}
                </select>
              </div>
            )
          })}

          <div className="works-sched-head is-red" role="columnheader">休日勤務</div>
          {SLOTS.map((sl) => (
            <div key={`h${sl.i}`} className="works-sched-cell is-center">
              <input
                type="checkbox"
                className="works-holiday-box"
                checked={(edit.holiday_weekdays || []).map(Number).includes(sl.i)}
                onChange={(e) => setEdit({ ...edit, holiday_weekdays: e.target.checked ? [...(edit.holiday_weekdays || []), sl.i] : (edit.holiday_weekdays || []).filter((d) => Number(d) !== sl.i) })}
                aria-label={`${sl.label}を休日勤務扱いにする`}
              />
            </div>
          ))}

          <div className="works-sched-head" role="columnheader">交通費（円）</div>
          {SLOTS.map((sl) => {
            const fees = edit.weekday_transport_fees || []
            return (
              <div key={`f${sl.i}`} className="works-sched-cell">
                <input
                  className="ui-input works-sched-fee"
                  inputMode="numeric"
                  value={fees[sl.i] ?? ''}
                  onChange={(e) => setEdit({ ...edit, weekday_transport_fees: Array.from({ length: 9 }, (_, j) => (j === sl.i ? e.target.value : fees[j] ?? null)) })}
                  aria-label={`${sl.label}の交通費（円）`}
                />
              </div>
            )
          })}
        </div>
        <p className="ui-note works-holiday-note" style={{ margin: 0 }}>＊休日勤務：休日勤務扱いとする曜日にチェックを入れてください。</p>
        <p className="ui-note" style={{ margin: 0 }}>＊交通費は曜日別、または月額で入力してください。</p>
        <p className="ui-note" style={{ margin: 0 }}>＊休憩（例外）：空欄の曜日は標準の休憩時間（設定の休憩時間帯）を使います。祝日・休館日はその日の曜日の休憩を使います。</p>
        {error && <div className="works-error">{error}</div>}
        <p className="ui-note" style={{ margin: 0 }}>同じ適用開始日がすでにあれば上書きします。</p>
        <ModalFoot>
          <div className="ui-modal-foot-end">
            <button type="button" className="btn-plain" onClick={() => setEdit(null)}>キャンセル</button>
            <button type="button" className="btn-primary works-btn-accent" onClick={save}>保存</button>
          </div>
        </ModalFoot>
      </>
    )
  }

  return (
    <>
      <div className="works-row-actions">
        <button type="button" className="btn-primary works-btn-accent" onClick={() => setEdit(items?.[0] ? { ...items[0], valid_from: emptySchedule().valid_from } : emptySchedule())}>
          ＋ 新しい勤務体系（適用開始日から）
        </button>
      </div>
      {error && <div className="works-error">{error}</div>}
      {items && items.length === 0 && <div className="ui-empty">勤務体系がまだありません</div>}
      {(items || []).map((s, idx) => (
        <div key={s.id} className={`ui-card ${idx === 0 ? 'works-today' : ''}`}>
          <div className="ui-card-title">
            {s.valid_from} から{idx === 0 ? '（最新）' : ''}
            <span style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
              <button type="button" className="btn-primary works-btn-accent works-sched-edit" onClick={() => setEdit({ ...s, main_site_id: s.main_site_id || '' })}>変更</button>
              <button type="button" className="icon-btn-delete" onClick={() => remove(s.id)} aria-label="この勤務体系を削除" title="削除"><IconTrash size={22} /></button>
            </span>
          </div>
          <div className="works-muted">主な現場: {siteName(s.main_site_id) || 'なし'}</div>
          <div className="works-week works-week-9" style={{ marginTop: 8 }}>
            {SLOTS.map((sl) => {
              const v = slotPattern(s, sl.i)
              return (
                <div key={sl.label}>
                  <strong>{sl.label}</strong> {v === 'weekday' ? '曜日どおり' : patternName(v) || <span className="works-muted">休み</span>}
                  {s.weekday_site_ids?.[sl.i] ? <span className="works-muted"> ＠{siteName(s.weekday_site_ids[sl.i])}</span> : null}
                  {(s.holiday_weekdays || []).map(Number).includes(sl.i) && <span className="works-holiday-check"> 休日勤務</span>}
                  {s.weekday_transport_fees?.[sl.i] ? <span className="works-muted"> 交通費 {Number(s.weekday_transport_fees[sl.i]).toLocaleString('ja-JP')}円</span> : null}
                </div>
              )
            })}
          </div>
          <div className="works-muted" style={{ marginTop: 8 }}>
            {s.break_overrides?.length ? `例外休憩: ${s.break_overrides.map((o) => `${WEEKDAYS[o.dow]} ${o.start}〜${o.end}`).join('、')}　` : ''}
            {s.monthly_transport_fee ? `月額の交通費 ${Number(s.monthly_transport_fee).toLocaleString('ja-JP')}円　` : ''}
            {staff.perfect_attendance ? '皆勤手当の対象　' : ''}
          </div>
        </div>
      ))}
    </>
  )
}

function Invites({ staff }) {
  const path = `/api/works/invites?staff_id=${staff.id}`
  const [items, setItems] = useState(null)
  const [link, setLink] = useState(null)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const reload = () => api(path).then((d) => setItems(d.items)).catch((e) => setError(e.message))
  useEffect(() => {
    api(path).then((d) => setItems(d.items)).catch((e) => setError(e.message))
  }, [path])
  const registered = !!staff.user_id

  const issue = async () => {
    setError('')
    setCopied(false)
    try {
      setLink(await api('/api/works/invites', { method: 'POST', body: { staff_id: staff.id, kind: registered ? 'reset' : 'register' } }))
      reload()
    } catch (e) {
      setError(e.message)
    }
  }
  const revoke = async (id) => {
    try {
      await api(`/api/works/invites?id=${id}`, { method: 'DELETE' })
      setLink(null)
      reload()
    } catch (e) {
      setError(e.message)
    }
  }
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link.url)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }
  const state = (i) =>
    i.used_at ? '使用済み' : i.revoked_at ? '取り消し' : new Date(i.expires_at) < new Date() ? '期限切れ' : '有効'

  return (
    <>
      <p style={{ margin: 0 }}>
        {registered ? 'このスタッフはアプリに登録済みです。パスワードを忘れたときは「再設定のリンク」を発行して本人に送ってください。' : 'まだアプリに登録されていません。「招待リンク」を発行して本人に送ると、本人がログインIDとパスワードを決めて使い始められます。'}
      </p>
      {staff.status === 'retired' ? (
        <p className="works-muted">退職のスタッフには発行できません。</p>
      ) : (
        <div className="works-row-actions">
          <button type="button" className="btn-primary works-btn-accent" onClick={issue}>
            {registered ? '再設定のリンクを発行' : '招待リンクを発行'}
          </button>
        </div>
      )}
      {link && (
        <div className="ui-card">
          <div className="ui-card-title">リンク（この画面を閉じると二度と表示できません）</div>
          <div className="works-link-box">{link.url}</div>
          <div className="works-row-actions" style={{ marginTop: 8 }}>
            <button type="button" className="btn-plain" onClick={copy}>{copied ? 'コピーしました' : 'コピー'}</button>
            <span className="works-muted">有効期限: {new Date(link.expires_at).toLocaleString('ja-JP')}（1 回使うと無効）</span>
          </div>
          <p className="ui-note">LINE やメールで本人だけに送ってください。新しく発行すると、前のリンクは使えなくなります。</p>
        </div>
      )}
      {error && <div className="works-error">{error}</div>}
      {items && items.length > 0 && (
        <div className="ui-table-wrap">
          <table className="ui-table">
            <thead><tr><th>発行日時</th><th>種類</th><th>有効期限</th><th>状態</th><th /></tr></thead>
            <tbody>
              {items.map((i) => (
                <tr key={i.id}>
                  <td>{new Date(i.created_at).toLocaleString('ja-JP')}</td>
                  <td>{i.kind === 'reset' ? '再設定' : '招待'}</td>
                  <td>{new Date(i.expires_at).toLocaleString('ja-JP')}</td>
                  <td>{state(i)}</td>
                  <td>{state(i) === '有効' && <button type="button" className="btn-plain" onClick={() => revoke(i.id)}>取り消す</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
