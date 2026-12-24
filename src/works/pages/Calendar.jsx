// カレンダー（Phase 2。docs/eworks-plan.md 10-3）
//   本人: 自分の月の予定
//   管理者（メニュー名「スタッフ別」）: スタッフを切り替えて同じ月表示／「全員」でスタッフ × 日の表。予定の作成・手での追加と変更。
//     2026-11-24: ホーム・休暇を廃止し、管理者自身の勤務入力（自分を選ぶ）・休暇の申請（日の詳細）・有給休暇の残りもここで行う
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Modal, { ModalFoot } from '../components/Modal.jsx'
import { TimeHint } from '../components/ActualEditor.jsx'
import { IconTrash } from '../../components/Icons.jsx'
import { api, getUser, WEEKDAYS } from '../lib/api.js'
import { addMonths, dow, hoursLabel, monthRange, todayJst } from '../../../worker/lib/works/time.js'
import KeyCell from '../components/KeyCell.jsx'
import DayAlerts from '../components/DayAlerts.jsx'
import LeaveRequestForm from '../components/LeaveRequestForm.jsx'
import MonthWorkCards from '../components/MonthWorkCards.jsx'
import StaffLeavePanel from '../components/StaffLeavePanel.jsx'
import useAttendanceSheetPdf from '../components/useAttendanceSheetPdf.jsx'
import TabIcon from '../components/TabIcons.jsx'
import TimeInput from '../../components/TimeInput.jsx'
import TransportMonth from '../components/TransportMonth.jsx'
import { usePastFares } from '../lib/fare.js'
import FareDatalists from '../components/FareDatalists.jsx'
import { useFillHeight } from '../components/useFillHeight.js'

function monthLabel(ym) {
  const [y, m] = ym.split('-')
  return `${y}年${Number(m)}月`
}

export default function Calendar() {
  const me = getUser()
  const isAdmin = !!me?.works_admin
  // 勤務表一覧から開いたときは ?month=YYYY-MM&staff=<id> で月とスタッフを受け取る
  const [params] = useSearchParams()
  const [month, setMonth] = useState(/^\d{4}-\d{2}$/.test(params.get('month') || '') ? params.get('month') : todayJst().slice(0, 7))
  const [staffId, setStaffId] = useState((isAdmin && params.get('staff')) || me?.staff?.id || (isAdmin ? 'all' : ''))
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [day, setDay] = useState(null)
  const [sites, setSites] = useState([])
  const [result, setResult] = useState(null)
  const [busy, setBusy] = useState(false)
  const [leaveForm, setLeaveForm] = useState(null)
  const [leaveSummary, setLeaveSummary] = useState(null)
  const [leaveVersion, setLeaveVersion] = useState(0)
  const [fareOpen, setFareOpen] = useState(false)
  const sheetPdf = useAttendanceSheetPdf()
  const [printMonths, setPrintMonths] = useState(1)

  const load = useCallback(() => {
    const q = new URLSearchParams({ month })
    if (isAdmin && staffId) q.set('staff_id', staffId)
    api(`/api/works/shifts?${q}`)
      .then((d) => {
        setData(d)
        setError('')
      })
      .catch((e) => setError(e.message))
  }, [month, staffId, isAdmin])
  useEffect(() => {
    load()
  }, [load])
  // 「予定通り」の結果（実績の時刻と入れた交通費）を、読み直しを待たずに画面へ反映する（2026-12-08 表示を速く）
  const applyPlan = useCallback((r) => {
    if (!r) return
    const byId = new Map((r.shifts || []).map((x) => [x.id, x]))
    setData((d) => {
      if (!d) return d
      const items = d.items.map((s) => {
        const x = byId.get(s.id)
        return x ? { ...s, actual_start: x.actual_start, actual_end: x.actual_end } : s
      })
      const days = { ...(d.days || {}) }
      for (const [sid, fees] of Object.entries(r.fees || {})) {
        days[sid] = { ...(days[sid] || {}) }
        for (const [date, fee] of Object.entries(fees)) days[sid][date] = { transport_fee: fee, transport_note: '曜日別（勤務体系）', transport_auto: true }
      }
      return { ...d, items, days, month_fares: { ...(d.month_fares || {}), ...(r.month_fares || {}) } }
    })
  }, [])
  // この月の要確認（カレンダーの日に印を出す。本人にも同じ印。8-2）
  const [alerts, setAlerts] = useState({})
  const loadAlerts = useCallback(() => {
    if (!staffId || staffId === 'all') return setAlerts({})
    const { from, to } = monthRange(month)
    if (from > todayJst()) return setAlerts({})
    api(`/api/works/alerts?${new URLSearchParams({ from, to, staff_id: staffId, status: 'open' })}`)
      .then((d) => {
        const m = {}
        for (const a of d.items) (m[a.work_date] ||= []).push(a)
        setAlerts(m)
      })
      .catch(() => setAlerts({}))
  }, [month, staffId])
  useEffect(() => {
    loadAlerts()
  }, [loadAlerts])
  useEffect(() => {
    if (isAdmin) api('/api/works/sites').then((d) => setSites(d.items.filter((s) => s.active))).catch(() => {})
  }, [isAdmin])

  const staffList = data?.staff || []
  const idx = staffList.findIndex((s) => s.id === staffId)
  const current = staffList[idx]

  // 実績を入力できるか（管理者、または入力方法が「本人」の本人）
  const selfInput = !isAdmin && me?.staff?.punch_method === 'self'
  const canActual = isAdmin || selfInput
  const fillMonth = async () => {
    const who = isAdmin ? `${current.code} ${current.name} さんの` : ''
    if (!window.confirm(`${monthLabel(month)}の${who}今日までの勤務で、出勤・退勤が入っていない日に予定通りの時刻を入れます。よろしいですか？`)) return
    setBusy(true)
    try {
      const r = await api('/api/works/actuals/plan', { method: 'POST', body: { staff_id: staffId, month } })
      applyPlan(r)
      load()
      window.alert(`${r.count} 日分を予定通りに入力しました`)
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  const generate = async (onlyThis) => {
    const who = onlyThis ? `${current.code} ${current.name} さん` : '在籍の全員'
    if (!window.confirm(`${monthLabel(month)}の予定を、勤務体系から作り直します（${who}）。\n手で追加・変更した日と、出勤・退勤の記録がある日はそのまま残ります。よろしいですか？`)) return
    setBusy(true)
    try {
      const r = await api('/api/works/shifts/generate', { method: 'POST', body: { month, staff_id: onlyThis ? staffId : undefined } })
      setResult(r)
      load()
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <div className="works-sticky">
        <div className="works-row-actions works-cal-nav">
          <button type="button" className="works-arrow" onClick={() => setMonth(addMonths(month, -1))} aria-label="前の月">‹</button>
          <strong className="works-month">{monthLabel(month)}</strong>
          <button type="button" className="works-arrow" onClick={() => setMonth(addMonths(month, 1))} aria-label="次の月">›</button>
          <button type="button" className="btn-plain" onClick={() => setMonth(todayJst().slice(0, 7))}>今月</button>
          {isAdmin && (
            <>
              <span className="works-sep" />
              <select className="ui-select works-staff-select" value={staffId} onChange={(e) => setStaffId(e.target.value)}>
                <option value="all">全員を表で表示</option>
                {staffList.map((s) => (
                  <option key={s.id} value={s.id}>{s.code} {s.name}{s.status === 'leave' ? '（休職）' : ''}{s.id === me?.staff?.id ? '（自分）' : ''}</option>
                ))}
              </select>
              {current && (
                <button type="button" className="btn-plain works-regen-btn" disabled={busy} onClick={() => generate(true)}>{busy ? '作成中…' : '予定再作成'}</button>
              )}
            </>
          )}
        </div>
        {((isAdmin && current) || selfInput) && (
          <div className="works-row-actions works-cal-tools">
            <button type="button" className="btn-primary works-btn-accent" disabled={busy} onClick={fillMonth}>実績を予定通りに</button>
            {isAdmin && current && data && (
              <button type="button" className="btn-plain" onClick={() => setFareOpen(true)}>交通費入力</button>
            )}
            {/* 右寄せ: 出勤簿の印刷（期間を選んでプリンタのボタン。2026-12-09 依頼元の要望） */}
            {isAdmin && current && (
              <span className="works-multi-print works-row-right">
                <select className="ui-select" value={printMonths} onChange={(e) => setPrintMonths(Number(e.target.value))} aria-label="印刷する期間">
                  {[1, 2, 3, 4, 6, 12].map((n) => <option key={n} value={n}>{n === 1 ? '当月' : `過去${n}か月`}</option>)}
                </select>
                <button
                  type="button"
                  className="btn-primary works-btn-accent works-print-btn"
                  disabled={busy || sheetPdf.busy}
                  onClick={() => (printMonths === 1
                    ? sheetPdf.open(month, current.id)
                    : sheetPdf.openMany(Array.from({ length: printMonths }, (_, i) => addMonths(month, i - printMonths + 1)), [current.id]))}
                  title={printMonths === 1 ? `${monthLabel(month)}の出勤簿を印刷` : `${monthLabel(addMonths(month, 1 - printMonths))}〜${monthLabel(month)}の出勤簿を 1 つの PDF にします`}
                  aria-label="出勤簿を印刷"
                >
                  <TabIcon name="printer" size={20} />
                  <span className="works-pc-only">出勤簿</span>
                </button>
              </span>
            )}
          </div>
        )}
      </div>
      {error && <p className="works-error">{error}</p>}
      {sheetPdf.error && <p className="works-error">{sheetPdf.error}</p>}
      {!isAdmin && !me?.staff && <p className="works-muted">スタッフ情報が紐づいていません。管理者にお問い合わせください。</p>}
      {data && staffId === 'all' && <AllTable data={data} month={month} onPick={(id) => setStaffId(id)} />}
      {data && staffId !== 'all' && staffId && (
        <MonthGrid data={data} month={month} alerts={alerts} days={data.days?.[staffId] || {}} leaves={data.leaves?.[staffId] || {}} onDay={(d) => setDay(d)} />
      )}
      {isAdmin && current && <StaffLeavePanel staff={current} month={month} sm={data?.summary?.[current.id]} version={leaveVersion} onLoaded={setLeaveSummary} />}
      {!isAdmin && staffId && data?.summary?.[staffId] && (
        <section className="works-leave-panel">
          <h2 className="works-subtitle">{Number(month.slice(5))}月のまとめ</h2>
          <div className="works-sum-grid"><MonthWorkCards sm={data.summary[staffId]} /></div>
        </section>
      )}
      {day && (
        <DayModal
          date={day}
          data={data}
          staff={isAdmin ? current || null : null}
          staffId={staffId}
          sites={sites}
          editable={isAdmin}
          actualEditable={canActual}
          canRequest={!isAdmin && (me?.staff?.punch_method || 'qr') === 'qr'}
          onLeaveChanged={() => setLeaveVersion((v) => v + 1)}
          onPlanned={applyPlan}
          onLeave={isAdmin && current ? (d) => {
            setDay(null)
            setLeaveForm({ date: d })
          } : null}
          onClose={() => setDay(null)}
          onSaved={() => {
            load()
            loadAlerts()
          }}
        />
      )}
      {result && <ResultModal result={result} onClose={() => setResult(null)} />}
      {fareOpen && current && data && <TransportMonth month={month} staff={current} data={data} onClose={() => setFareOpen(false)} onSaved={load} />}
      {sheetPdf.ui}
      {leaveForm && current && (
        <LeaveRequestForm
          date={leaveForm.date}
          // 自分の分は今までどおり申請（もう一人の管理者が承認）。ほかのスタッフの分は管理者の入力なので承認済みで登録
          staff={current.id === me?.staff?.id ? null : current}
          summary={leaveSummary}
          onClose={() => setLeaveForm(null)}
          onSaved={() => {
            setLeaveForm(null)
            setLeaveVersion((v) => v + 1)
          }}
        />
      )}
    </>
  )
}

function useDays(month) {
  return useMemo(() => {
    const { days } = monthRange(month)
    return Array.from({ length: days }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`)
  }, [month])
}

function dayClass(date, data) {
  const w = dow(date)
  if (data.holidays[date] || w === 0) return 'is-holiday'
  if (data.company_holidays[date]) return 'is-company'
  if (w === 6) return 'is-sat'
  return ''
}

function MonthGrid({ data, month, alerts = {}, days: fares = {}, leaves = {}, onDay }) {
  const days = useDays(month)
  const today = todayJst()
  const byDate = useMemo(() => {
    const m = {}
    for (const s of data.items) (m[s.work_date] ||= []).push(s)
    return m
  }, [data])
  const lead = dow(days[0])
  return (
    <>
      <div className="works-cal">
        {WEEKDAYS.map((w, i) => (
          <div key={w} className={`works-cal-head ${i === 0 ? 'is-holiday' : i === 6 ? 'is-sat' : ''}`}>{w}</div>
        ))}
        {Array.from({ length: lead }, (_, i) => <div key={`b${i}`} className="works-cal-blank" />)}
        {days.map((d) => (
          <button type="button" key={d} className={`works-cal-day ${dayClass(d, data)} ${d === today ? 'is-today' : ''}`} onClick={() => onDay(d)}>
            <span className="works-cal-date">{Number(d.slice(8))}</span>
            {(data.holidays[d] || data.company_holidays[d]) && (
              <span className="works-cal-hname">{data.holidays[d] || data.company_holidays[d]}</span>
            )}
            {leaves[d] && (leaves[d].special || leaves[d].paid) && (
              // 2026-12-09: 「特休」「有休」を右寄せ。特別休暇の日は有給休暇も付くので両方出る
              <span className="works-cal-leaves">
                {leaves[d].special && <span className="works-cal-leave is-special">特休</span>}
                {leaves[d].paid && <span className="works-cal-leave is-paid">有休</span>}
              </span>
            )}
            {alerts[d]?.length > 0 && (
              <span className={`works-cal-alert ${alerts[d].some((a) => a.level === 'high') ? 'is-high' : ''}`} title={alerts[d].map((a) => a.label).join('・')}>
                {alerts[d].length === 1 ? alerts[d][0].label : `要確認 ${alerts[d].length}`}
              </span>
            )}
            {(byDate[d] || []).map((s) => (
              <span key={s.id} className={`works-cal-shift ${s.source === 'manual' ? 'is-manual' : ''} ${!s.actual_start ? 'is-no-actual' : s.holiday_day || s.holiday > 0 ? 'is-holiday-work' : ''}`}>
                {s.plan_start.replace(/^0/, '')}<span className="works-cal-end">–{s.plan_end.replace(/^0/, '')}</span>
                {s.site && <span className="works-cal-site">{s.site.name}</span>}
                {recentlyChanged(s, today) && <span className="works-cal-changed">変更あり</span>}
                {s.actual_start && (
                  <span className="works-cal-actual">
                    記録 <Diff value={s.actual_start} plan={s.plan_start} short />
                    <span className="works-cal-end">–{s.actual_end && <Diff value={s.actual_end} plan={s.plan_end} short />}</span>
                  </span>
                )}
              </span>
            ))}
            {fares[d]?.transport_fee != null && <span className="works-cal-fare">交通費 {fares[d].transport_fee.toLocaleString('ja-JP')}円</span>}
          </button>
        ))}
      </div>
      <p className="ui-note">紫の線のある予定は、管理者が手で追加・変更したものです（作り直しても残ります）。「変更あり」は、この 2 週間に管理者が変えた今日以降の予定です。赤・橙の印は要確認（日を押すと内容を見られます）。</p>
    </>
  )
}

// 管理者がこの 2 週間に変えた、今日以降の予定（13-1 の 10）
function recentlyChanged(s, today) {
  if (!s.plan_changed_at || s.work_date < today) return false
  return Date.now() - new Date(s.plan_changed_at).getTime() < 14 * 24 * 3600e3
}

// 実績（記録）の時刻。予定と違うときは赤の太字（2026-11-19 依頼元の要望）
function Diff({ value, plan, short = false }) {
  const text = short ? value.replace(/^0/, '') : value
  return value !== plan ? <span className="works-diff">{text}</span> : text
}

function AllTable({ data, month, onPick }) {
  const fillRef = useFillHeight()
  const days = useDays(month)
  const map = useMemo(() => {
    const m = {}
    for (const s of data.items) ((m[s.staff_id] ||= {})[s.work_date] ||= []).push(s)
    return m
  }, [data])
  return (
    <div className="ui-table-wrap works-all works-scroll" ref={fillRef}>
      <table className="ui-table">
        <thead>
          <tr>
            <th className="works-key">スタッフ</th>
            {days.map((d) => (
              <th key={d} className={dayClass(d, data)}>
                {Number(d.slice(8))}
                <br />
                {WEEKDAYS[dow(d)]}
              </th>
            ))}
            <th>計</th>
          </tr>
        </thead>
        <tbody>
          {(data.staff || []).map((st) => {
            const row = map[st.id] || {}
            const total = Object.values(row).flat().reduce((a, s) => a + s.minutes, 0)
            return (
              <tr key={st.id}>
                <td className="works-key">
                  <button type="button" className="works-linklike works-key-btn" onClick={() => onPick(st.id)}>
                    <strong className="works-key-name">{st.name}</strong>
                    <span className="works-key-code">{st.code}</span>
                  </button>
                </td>
                {days.map((d) => (
                  <td key={d} className={dayClass(d, data)}>
                    {(row[d] || []).map((s) => (
                      <div key={s.id} className={`${s.source === 'manual' ? 'works-all-manual' : ''} ${s.actual_start && s.actual_end ? 'works-all-done' : s.actual_start ? 'works-all-working' : ''}`} title={s.actual_start ? `記録 ${s.actual_start}〜${s.actual_end || ''}` : undefined}>{s.plan_start.replace(/^0/, '')}</div>
                    ))}
                  </td>
                ))}
                <td>{total ? hoursLabel(total) : ''}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

// 日の詳細（2026-12-25 依頼元の要望で配置を変更）
//   「予定」「実績」「現場」の見出しの右に入力欄を並べ、その場で入力・変更できる（「変更」ボタンは廃止）。
//   実績の欄の右に「打刻：hh:mm 〜 hh:mm」（打刻の記録の表は廃止）。
//   保存はフッタの 1 つのボタンで、予定・実績・残業・休日・交通費の変わったものだけを保存する。削除はフッタ左のゴミ箱
export function DayModal({ date, data, staff, staffId, sites, editable, actualEditable, canRequest = false, onLeave = null, onLeaveChanged = null, onPlanned = null, onClose, onSaved }) {
  const shifts = data.items.filter((s) => s.work_date === date)
  const [edit, setEdit] = useState(null)
  const [error, setError] = useState('')
  const [msg, setMsg] = useState('')
  const [logVersion, setLogVersion] = useState(0)
  // 管理者がほかのスタッフの分を入れる＝代理入力（理由の欄を出す）
  const proxy = !!(editable && staff && staff.id !== getUser()?.staff?.id)
  const title = `${Number(date.slice(5, 7))}月${Number(date.slice(8))}日（${WEEKDAYS[dow(date)]}）${staff ? ` ${staff.name}` : ''}`
  const oneStaff = !!(staffId && staffId !== 'all')
  const fare = oneStaff ? data.days?.[staffId]?.[date] : null
  const punches = useDayPunches(oneStaff ? date : null, staffId, logVersion)

  // 予定の無い日に予定を追加する（「＋ 予定を追加」）
  const saveNew = async () => {
    setError('')
    try {
      await api('/api/works/shifts', { method: 'POST', body: { ...edit, staff_id: staffId, work_date: date } })
      onSaved()
      setEdit(null)
    } catch (e) {
      setError(e.message)
    }
  }
  // 「予定通り」（見出しのボタン。2026-12-08 依頼元の要望で実績の欄から移した）: この日の勤務すべてに予定の時刻を入れる
  const [busy, setBusy] = useState(false)
  const planAble = actualEditable && shifts.length > 0 && (editable || date <= todayJst())
  const asPlanned = async () => {
    setBusy(true)
    setError('')
    setMsg('')
    try {
      const r = await api('/api/works/actuals/plan', { method: 'POST', body: { shift_ids: shifts.map((s) => s.id) } })
      onPlanned?.(r)
      onSaved()
      setLogVersion((v) => v + 1)
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }
  const remove = async (s) => {
    const m = s.source === 'auto' ? 'この予定を削除します。\n勤務体系から自動で作った予定なので、「作り直す」と元に戻ります。よろしいですか？' : 'この予定を削除します。よろしいですか？'
    if (!window.confirm(m)) return
    setError('')
    setMsg('')
    try {
      await api(`/api/works/shifts?id=${s.id}`, { method: 'DELETE' })
      onSaved()
    } catch (e) {
      setError(e.message)
    }
  }
  // 読み直した内容が変わったら入力欄を作り直す
  const sig = JSON.stringify([
    shifts.map((s) => [s.id, s.plan_start, s.plan_end, s.site_id, s.note, s.actual_start, s.actual_end, s.overtime, s.holiday, s.overtime_minutes, s.holiday_minutes]),
    fare?.transport_fee ?? null,
    fare?.transport_note ?? null,
  ])

  return (
    <Modal
      title={title}
      onClose={onClose}
      headExtra={
        !edit && editable && onLeave ? (
          <>
            {editable && onLeave && (
              <button type="button" className="btn-primary works-leave-btn" onClick={() => onLeave(date)}>
                <span className="works-pc-only works-icon-wrap"><TabIcon name="coffee" size={18} /></span>
                <span>休暇申請</span>
              </button>
            )}
          </>
        ) : null
      }
    >
      {(data.holidays[date] || data.company_holidays[date]) && (
        <p className="works-error" style={{ margin: 0 }}>{data.holidays[date] || data.company_holidays[date]}</p>
      )}
      {proxy && !edit && (
        <LeaveButtons
          date={date}
          staffId={staffId}
          leave={data.leaves?.[staffId]?.[date] || {}}
          isHoliday={!!data.holidays[date]}
          onChanged={() => {
            onSaved()
            onLeaveChanged?.()
          }}
        />
      )}
      {oneStaff && !edit && (
        <DayAlerts date={date} staffId={staffId} shifts={shifts} admin={editable} canRequest={canRequest} onChanged={onSaved} />
      )}
      {shifts.length === 0 && !edit && <p className="works-day-empty">予定はありません。</p>}
      {/* 「＋ この日に予定を追加」は 2026-11-25 依頼元の要望で廃止。ただし予定の無い日（代勤など）に予定を入れる手段が
          ほかに無いので、予定が 1 件も無い日だけ「＋ 予定を追加」を残す */}
      {editable && !edit && shifts.length === 0 && (
        <div className="works-row-actions" style={{ marginBottom: 0 }}>
          <button type="button" className="works-link-blue" onClick={() => setEdit({ plan_start: '09:00', plan_end: '17:00', site_id: '', note: '' })}>
            ＋ 予定を追加
          </button>
        </div>
      )}
      {edit && (
        <>
          <div className="ui-field-row">
            <label className="ui-field"><span>開始</span><TimeInput className="ui-input" value={edit.plan_start} onChange={(v) => setEdit((x) => ({ ...x, plan_start: v }))} selectOnFocus /></label>
            <label className="ui-field"><span>終了</span><TimeInput className="ui-input" value={edit.plan_end} onChange={(v) => setEdit((x) => ({ ...x, plan_end: v }))} selectOnFocus /></label>
          </div>
          <TimeHint />
          <label className="ui-field">
            <span>現場</span>
            <select className="ui-select" value={edit.site_id} onChange={(e) => setEdit({ ...edit, site_id: e.target.value })}>
              <option value="">（指定なし）</option>
              {sites.map((s) => <option key={s.id} value={s.id}>{s.code} {s.name}</option>)}
            </select>
          </label>
          <label className="ui-field"><span>メモ（代勤・時間変更の理由など）</span><input className="ui-input" value={edit.note} onChange={(e) => setEdit({ ...edit, note: e.target.value })} /></label>
          <ModalFoot>
            <div className="ui-modal-foot-end">
              <button type="button" className="btn-plain" onClick={() => setEdit(null)}>キャンセル</button>
              <button type="button" className="btn-primary works-btn-accent" onClick={saveNew}>保存</button>
            </div>
          </ModalFoot>
        </>
      )}
      {!edit && (shifts.length > 0 || oneStaff) && (
        <DayBody
          key={sig}
          date={date}
          shifts={shifts}
          fare={fare}
          staffId={oneStaff ? staffId : null}
          sites={sites}
          editable={editable}
          actualEditable={actualEditable}
          proxy={proxy}
          punches={punches}
          planButton={planAble ? (
            // 「予定通り」は 2026-12-25 依頼元の要望で見出しから「現場」の行の右へ
            <button type="button" className="btn-primary works-btn-accent works-day-asplan" disabled={busy} onClick={asPlanned} title="この日の出勤・退勤に予定の時刻を入れて保存します（交通費も勤務体系どおり）">
              予定通り
            </button>
          ) : null}
          onRemove={remove}
          setError={setError}
          msg={msg}
          setMsg={setMsg}
          onSaved={() => {
            onSaved()
            setLogVersion((v) => v + 1)
          }}
        />
      )}
      {error && <div className="works-error">{error}</div>}
    </Modal>
  )
}

// その日の打刻（QR・本人入力・日報から・代理打刻）。手で直した記録（manual・correction）は打刻に数えない
function useDayPunches(date, staffId, version) {
  const [items, setItems] = useState([])
  useEffect(() => {
    if (!date || date > todayJst()) return setItems([])
    let alive = true
    api(`/api/works/punches?${new URLSearchParams({ staff_id: staffId, date })}`)
      .then((d) => alive && setItems((d.items || []).filter((p) => p.method !== 'manual' && p.method !== 'correction')))
      .catch(() => alive && setItems([]))
    return () => {
      alive = false
    }
  }, [date, staffId, version])
  return items
}

// 勤務ごとの打刻の時刻（最初の出勤〜最後の退勤）。勤務が 1 件の日は勤務の紐づけの無い打刻も含める
function punchRange(punches, shift, single) {
  const mine = punches.filter((p) => p.shift_id === shift.id || (single && !p.shift_id))
  const ins = mine.filter((p) => p.kind === 'in')
  const outs = mine.filter((p) => p.kind === 'out')
  if (!ins.length && !outs.length) return null
  return { in: ins[0]?.time || '', out: outs[outs.length - 1]?.time || '' }
}

const toHoursText = (min) => (min ? String(Math.round((min / 60) * 100) / 100) : '0')
// 残業・休日時間の欄（時間。例 1.5）を分に。空は 0、読めなければ null
const parseHours = (v) => {
  const t = String(v).replace(/[０-９．]/g, (c) => (c === '．' ? '.' : String.fromCharCode(c.charCodeAt(0) - 0xfee0))).trim()
  if (t === '') return 0
  if (!/^\d+(\.\d+)?$/.test(t) || Number(t) > 24) return null
  return Math.round(Number(t) * 60)
}
const initDraft = (s) => ({
  plan_start: s.plan_start,
  plan_end: s.plan_end,
  site_id: s.site_id || '',
  note: s.note || '',
  actual_start: s.actual_start || '',
  actual_end: s.actual_end || '',
  ot: toHoursText(s.overtime),
  hol: toHoursText(s.holiday),
})

function DayBody({ date, shifts, fare, staffId, sites, editable, actualEditable, proxy, punches, planButton = null, onRemove, setError, msg, setMsg, onSaved }) {
  const [drafts, setDrafts] = useState(() => Object.fromEntries(shifts.map((s) => [s.id, initDraft(s)])))
  const [fee, setFee] = useState(fare?.transport_fee ?? '')
  const [fareNote, setFareNote] = useState(fare?.transport_note || '')
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)
  const past = usePastFares(editable ? staffId : null)
  const actualOpen = actualEditable && (editable || date <= todayJst())
  const canSave = editable || (actualOpen && shifts.length > 0)
  const set = (id, k, v) => {
    setMsg('')
    setDrafts((d) => ({ ...d, [id]: { ...d[id], [k]: v } }))
  }
  const planDirty = (s, d) => d.plan_start !== s.plan_start || d.plan_end !== s.plan_end || d.site_id !== (s.site_id || '') || d.note !== (s.note || '')
  const actualDirty = (s, d) => d.actual_start !== (s.actual_start || '') || d.actual_end !== (s.actual_end || '')
  const extraDirty = (s, d) => parseHours(d.ot) !== s.overtime || parseHours(d.hol) !== s.holiday
  const fareDirty = String(fee) !== String(fare?.transport_fee ?? '') || fareNote !== (fare?.transport_note || '')

  const save = async () => {
    setError('')
    setMsg('')
    // 先に全部を確かめてから保存する
    const jobs = []
    for (const s of shifts) {
      const d = drafts[s.id]
      if (editable && planDirty(s, d)) {
        if (!d.plan_start || !d.plan_end) return setError('予定の時刻を入力してください')
        if (d.plan_start >= d.plan_end) return setError('予定の終了は開始より後にしてください')
        jobs.push(() => api('/api/works/shifts', { method: 'PATCH', body: { id: s.id, plan_start: d.plan_start, plan_end: d.plan_end, site_id: d.site_id, note: d.note } }))
      }
      if (actualOpen && actualDirty(s, d)) {
        if (d.actual_start && d.actual_end && d.actual_end <= d.actual_start) return setError('実績の退勤は出勤より後の時刻にしてください')
        jobs.push(() => api('/api/works/actuals', { method: 'POST', body: { shift_id: s.id, start: d.actual_start, end: d.actual_end, note: proxy ? reason.trim() : undefined } }))
      }
      if (editable && extraDirty(s, d)) {
        const o = parseHours(d.ot)
        const h = parseHours(d.hol)
        if (o == null || h == null) return setError('残業・休日時間は 0〜24 の数（例: 1.5）で入力してください')
        // 自動計算と同じ値なら手入力にしない（自動のまま）
        jobs.push(() => api('/api/works/actuals', { method: 'POST', body: { shift_id: s.id, overtime_minutes: o === s.overtime_auto ? null : o, holiday_minutes: h === s.holiday_auto ? null : h } }))
      }
    }
    if (editable && staffId && fareDirty) {
      jobs.push(() => api('/api/works/days', { method: 'PUT', body: { staff_id: staffId, work_date: date, transport_fee: fee, transport_note: fareNote } }))
    }
    if (!jobs.length) return setMsg('変更はありません')
    setBusy(true)
    let done = 0
    try {
      // 予定 → 実績 → 残業・休日 の順（実績で自動計算が変わるため 1 件ずつ）
      for (const job of jobs) {
        await job()
        done += 1
      }
      setMsg('保存しました')
    } catch (e) {
      setError(done ? `${e.message}（一部は保存済みです）` : e.message)
    } finally {
      setBusy(false)
      if (done) onSaved()
    }
  }
  const resetAuto = async (s) => {
    setBusy(true)
    setError('')
    try {
      await api('/api/works/actuals', { method: 'POST', body: { shift_id: s.id, overtime_minutes: null, holiday_minutes: null } })
      onSaved()
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  const single = shifts.length === 1
  return (
    <>
      {shifts.map((s) => {
        const d = drafts[s.id]
        const pr = date <= todayJst() ? punchRange(punches, s, single) : null
        const manual = s.overtime_minutes != null || s.holiday_minutes != null
        return (
          <div key={s.id} className="ui-card works-day-card">
            {!single && editable && (
              <button type="button" className="icon-btn-delete works-day-del works-day-card-del" title="この予定を削除" aria-label="この予定を削除" onClick={() => onRemove(s)}>
                <IconTrash size={28} />
              </button>
            )}
            <div className="works-day-grid">
              <div className="works-day-label">予定</div>
              <div className="works-day-value">
                {editable ? (
                  <span className="works-day-times">
                    <TimeInput className="ui-input" value={d.plan_start} onChange={(v) => set(s.id, 'plan_start', v)} selectOnFocus aria-label="予定の開始" />
                    <span>〜</span>
                    <TimeInput className="ui-input" value={d.plan_end} onChange={(v) => set(s.id, 'plan_end', v)} selectOnFocus aria-label="予定の終了" />
                  </span>
                ) : (
                  <strong>{s.plan_start}〜{s.plan_end}</strong>
                )}
                <span className="works-day-sub">{hoursLabel(s.minutes)} 時間{s.break_minutes ? `（休憩 ${s.break_minutes} 分）` : ''}</span>
              </div>

              <div className="works-day-label">実績</div>
              <div className="works-day-value">
                {actualOpen ? (
                  <span className="works-day-times">
                    <TimeInput className="ui-input" value={d.actual_start} onChange={(v) => set(s.id, 'actual_start', v)} selectOnFocus aria-label="出勤の時刻" />
                    <span>〜</span>
                    <TimeInput className="ui-input" value={d.actual_end} onChange={(v) => set(s.id, 'actual_end', v)} selectOnFocus aria-label="退勤の時刻" />
                  </span>
                ) : s.actual_start ? (
                  <strong>
                    <Diff value={s.actual_start} plan={s.plan_start} />〜{s.actual_end ? <Diff value={s.actual_end} plan={s.plan_end} /> : '（退勤なし）'}
                  </strong>
                ) : date <= todayJst() ? (
                  <span>まだありません</span>
                ) : (
                  <span>—</span>
                )}
                {date <= todayJst() && (
                  <span className="works-day-punch">打刻：{pr ? `${pr.in || '—'} 〜 ${pr.out || '—'}` : 'なし'}</span>
                )}
              </div>

              <div className="works-day-label">現場</div>
              <div className="works-day-value">
                {editable ? (
                  <select className="ui-select works-day-site" value={d.site_id} onChange={(e) => set(s.id, 'site_id', e.target.value)} aria-label="現場">
                    <option value="">（指定なし）</option>
                    {s.site_id && !sites.some((x) => x.id === s.site_id) && s.site && <option value={s.site_id}>{s.site.code} {s.site.name}</option>}
                    {sites.map((x) => <option key={x.id} value={x.id}>{x.code} {x.name}</option>)}
                  </select>
                ) : (
                  <span>{s.site ? `${s.site.code} ${s.site.name}` : '指定なし'}</span>
                )}
                {s.id === shifts[0].id && planButton}
              </div>

              {(editable || s.note) && (
                <>
                  <div className="works-day-label">メモ</div>
                  <div className="works-day-value">
                    {editable ? (
                      <input className="ui-input works-day-note" value={d.note} maxLength={200} placeholder="代勤・時間変更の理由など" onChange={(e) => set(s.id, 'note', e.target.value)} aria-label="メモ" />
                    ) : (
                      <span>{s.note}</span>
                    )}
                  </div>
                </>
              )}
            </div>

            {editable && (
              <div className="works-extra">
                <div className="works-extra-row">
                  <span className="works-extra-item">作業 <strong>{s.actual_minutes != null ? hoursLabel(s.actual_minutes) : '—'}</strong></span>
                  <label className="works-extra-item">
                    残業
                    <input className="ui-input works-extra-input" inputMode="decimal" value={d.ot} onFocus={(e) => e.currentTarget.select()} onChange={(e) => set(s.id, 'ot', e.target.value)} aria-label="残業時間" />
                  </label>
                  <label className="works-extra-item">
                    休日
                    <input className="ui-input works-extra-input" inputMode="decimal" value={d.hol} onFocus={(e) => e.currentTarget.select()} onChange={(e) => set(s.id, 'hol', e.target.value)} aria-label="休日時間" />
                  </label>
                  <span className="works-extra-item">通常 <strong>{s.actual_minutes != null ? hoursLabel(s.normal) : '—'}</strong></span>
                  <span className="works-extra-unit">（時間）</span>
                  {manual && (
                    <span className="works-extra-tools">
                      <button type="button" className="btn-plain" disabled={busy} onClick={() => resetAuto(s)} title={`自動計算: 残業 ${toHoursText(s.overtime_auto)}・休日 ${toHoursText(s.holiday_auto)}`}>自動に戻す</button>
                    </span>
                  )}
                </div>
                <div className="works-time-hint">
                  {s.holiday_day ? '予定勤務日以外の日のため、勤務時間は休日時間になります。' : '予定の時間帯の外で働いた時間を残業時間にします。'}
                  {manual ? '（手で直した値）' : '（自動計算）'}
                </div>
              </div>
            )}
            {!editable && (s.overtime > 0 || s.holiday > 0) && (
              <div>{s.overtime > 0 ? `残業 ${hoursLabel(s.overtime)} 時間　` : ''}{s.holiday > 0 ? `休日 ${hoursLabel(s.holiday)} 時間` : ''}</div>
            )}
            {s.warn_no_break && <div className="ui-note is-danger">6 時間を超える勤務で、休憩が 45 分未満です</div>}
            <div className="works-time-hint">{s.source === 'manual' ? '手で追加・変更した予定' : '勤務体系から自動作成'}</div>
          </div>
        )
      })}
      {(editable || actualOpen) && shifts.length > 0 && <TimeHint />}
      {proxy && shifts.length > 0 && (
        <label className="ui-field works-actual-reason">
          <span>代理入力理由（スマートフォンなし・打刻忘れなど）</span>
          <input className="ui-input" value={reason} maxLength={200} onChange={(e) => setReason(e.target.value)} />
        </label>
      )}
      {staffId && editable && (
        <div className="works-day-fare">
          <div className="works-day-label">交通費</div>
          <div className="works-day-fare-row">
            <FareDatalists id="df" past={past} />
            <input className="ui-input works-fare-input" inputMode="numeric" list="df-fees" placeholder="円" value={fee} onChange={(e) => { setMsg(''); setFee(e.target.value) }} aria-label="交通費（円）" />
            <input className="ui-input" list="df-notes" style={{ flex: '1 1 10em', minWidth: 0 }} placeholder="交通機関などの補足" maxLength={200} value={fareNote} onChange={(e) => { setMsg(''); setFareNote(e.target.value) }} aria-label="交通機関などの補足" />
          </div>
        </div>
      )}
      {staffId && !editable && (fare?.transport_fee != null || fare?.transport_note) && (
        <div className="works-day-fare">
          <div className="works-day-label">交通費</div>
          <div>
            {fare.transport_fee != null ? `${fare.transport_fee.toLocaleString('ja-JP')}円` : ''}
            {fare.transport_note && <span>　{fare.transport_note}</span>}
          </div>
        </div>
      )}
      {(canSave || (editable && single)) && (
        <ModalFoot>
          {editable && single && (
            <div className="ui-modal-foot-start">
              <button type="button" className="icon-btn-delete works-day-del" title="この予定を削除" aria-label="この予定を削除" disabled={busy} onClick={() => onRemove(shifts[0])}>
                <IconTrash size={28} />
              </button>
            </div>
          )}
          {canSave && (
            <div className="ui-modal-foot-end">
              {msg && <span className="works-day-msg">{msg}</span>}
              <button type="button" className="btn-primary works-btn-accent" disabled={busy} onClick={save}>{busy ? '保存中…' : '保存'}</button>
            </div>
          )}
        </ModalFoot>
      )}
    </>
  )
}

// 有給休暇・特別休暇のボタン（管理者の代理入力。2026-12-08 依頼元の要望「クリックだけで指定できるように」）
//   押すと登録、もう一度押すと取り消し。特別休暇にすると有給休暇も同時に付く（特休日は有休も 1 日として数える。決定 10）。
//   特別休暇は祝日・振替休日だけ。特別休暇の日の「有給休暇」は特別休暇を外すと一緒に外れる
function LeaveButtons({ date, staffId, leave, isHoliday, onChanged }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const run = async (fn) => {
    setBusy(true)
    setError('')
    try {
      await fn()
      onChanged()
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }
  const add = (kind) => run(() => api('/api/works/leave', { method: 'POST', body: { staff_id: staffId, date, kind, note: '管理者が入力' } }))
  const remove = (id) => run(() => api(`/api/works/leave?id=${id}`, { method: 'DELETE' }))
  const paidOn = !!(leave.paid || leave.special)
  const specialOn = !!leave.special
  return (
    <div className="works-leave-toggle">
      <button
        type="button"
        className={`works-leave-chip ${paidOn ? 'is-on' : ''}`}
        disabled={busy || specialOn}
        aria-pressed={paidOn}
        title={specialOn ? '特別休暇の日は有給休暇としても数えます（外すときは特別休暇を外します）' : undefined}
        onClick={() => (paidOn ? remove(leave.paid) : add('paid'))}
      >
        {paidOn ? '✓ ' : ''}有給休暇
      </button>
      <button
        type="button"
        className={`works-leave-chip ${specialOn ? 'is-on' : ''}`}
        disabled={busy || (!specialOn && !isHoliday)}
        aria-pressed={specialOn}
        title={!specialOn && !isHoliday ? '特別休暇は祝日・振替休日だけ指定できます' : '特別休暇にすると有給休暇も付きます'}
        onClick={() => (specialOn ? remove(leave.special) : add('special'))}
      >
        {specialOn ? '✓ ' : ''}特別休暇
      </button>
      <span className="works-muted works-leave-toggle-note">{!isHoliday && !specialOn ? '特別休暇は祝日だけ' : '特別休暇にすると有給休暇も付きます'}</span>
      {error && <div className="works-error">{error}</div>}
    </div>
  )
}

export function ResultModal({ result, onClose }) {
  return (
    <Modal title={`${monthLabel(result.month)}の予定を作成しました`} onClose={onClose}>
      <p style={{ margin: 0 }}>作成: <strong>{result.created.length}</strong> 名（{result.created.reduce((a, c) => a + (c.days || 0), 0)} 件）</p>
      {result.skipped.length > 0 && (
        <>
          <p style={{ margin: 0 }}>予定を作らなかったスタッフ: {result.skipped.length} 名</p>
          <div className="ui-table-wrap">
            <table className="ui-table">
              <tbody>
                {result.skipped.map((s) => (
                  <tr key={s.code}><KeyCell name={s.name} code={s.code} /><td>{s.reason}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </Modal>
  )
}
