// 勤務表一覧（管理者。現行 FileMaker の「勤務表月締め一覧」にあたる）
//   月ごとに、全スタッフの予定の作成状況（日数・時間・手で直した日）と実績の入力状況を一覧する。
//   2026-11-25: 休館日勤務の列をやめて「出退勤の入力」、実績入力の右に「予実差異」。行のボタンはプリンタ（出勤簿）と「予定再作成」
//   2026-12-08: FileMaker の月締め一覧にならい、通常・残業・休日・皆勤・有休（当月・期間の取得・残）・特休・交通費計の列。
//     行のチェックで選んだスタッフの出勤簿を過去 N か月分まとめて出力。代理入力のスタッフの実績を一括で予定通りに入れるボタン
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../lib/api.js'
import { addMonths, monthRange, todayJst } from '../../../worker/lib/works/time.js'
import { ResultModal } from './Calendar.jsx'
import KeyCell from '../components/KeyCell.jsx'
import Modal, { ModalFoot } from '../components/Modal.jsx'
import AlertBanner from '../components/AlertBanner.jsx'
import useAttendanceSheetPdf from '../components/useAttendanceSheetPdf.jsx'
import HelpTip from '../components/HelpTip.jsx'
import TabIcon from '../components/TabIcons.jsx'
import { transportTotal } from '../lib/fare.js'
import { useFillHeight } from '../components/useFillHeight.js'


// 出退勤の入力方法の略号（出勤簿の印刷ボタンの下に小さく出す。2026-12-24 依頼元の要望）
const METHOD_SHORT = { qr: 'QR', self: '本人', proxy: '管理者' }

const hours2 = (min) => (min / 60).toFixed(2)

function monthLabel(ym) {
  const [y, m] = ym.split('-')
  return `${y}年${Number(m)}月`
}

// 皆勤の欄（2026-12-09 依頼元の要望）: －＝皆勤手当の対象外、✓＝皆勤、×＝皆勤ではない。
//   月の途中は実績がそろっていないので、手で固定した月を除き × は月が終わってから出す
function PerfectMark({ sm, monthOver }) {
  if (!sm) return ''
  if (!sm.perfect_eligible) return <span className="works-muted" title="皆勤手当の対象外">－</span>
  if (sm.perfect) return <span className="works-perfect" title="皆勤">✓</span>
  if (!monthOver && !sm.perfect_overridden) return ''
  return <span className="works-not-perfect" title="皆勤ではありません">×</span>
}

export default function Monthly() {
  const fillRef = useFillHeight()
  const navigate = useNavigate()
  const [month, setMonth] = useState(todayJst().slice(0, 7))
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')
  const [result, setResult] = useState(null)
  const sheetPdf = useAttendanceSheetPdf()

  const load = useCallback(() => {
    setData(null)
    api(`/api/works/shifts?${new URLSearchParams({ month, staff_id: 'all' })}`)
      .then((d) => {
        setData(d)
        setError('')
      })
      .catch((e) => setError(e.message))
  }, [month])
  useEffect(() => {
    load()
  }, [load])
  // この月の未確認の要確認（スタッフごとの件数。月締めの前の確認漏れを防ぐ。8-2）
  const [alertBy, setAlertBy] = useState({})
  useEffect(() => {
    const { from, to } = monthRange(month)
    if (from > todayJst()) return setAlertBy({})
    api(`/api/works/alerts?${new URLSearchParams({ from, to, status: 'open' })}`)
      .then((d) => {
        const m = {}
        for (const a of d.items) (m[a.staff_id] ||= []).push(a)
        setAlertBy(m)
      })
      .catch(() => setAlertBy({}))
  }, [month])

  const rows = useMemo(() => {
    if (!data) return []
    return (data.staff || []).map((st) => ({ ...st, sm: data.summary?.[st.id] || null, fare: transportTotal(data.days?.[st.id], data.month_fares?.[st.id]) }))
  }, [data])
  const total = rows.reduce(
    (a, r) => ({
      planDays: a.planDays + (r.sm?.plan_days || 0),
      actualDays: a.actualDays + (r.sm?.actual_days || 0),
      plan: a.plan + (r.sm?.plan_minutes || 0),
      actual: a.actual + (r.sm?.actual_minutes || 0),
      overtime: a.overtime + (r.sm?.overtime || 0),
      holiday: a.holiday + (r.sm?.holiday || 0),
      fare: a.fare + r.fare,
    }),
    { planDays: 0, actualDays: 0, plan: 0, actual: 0, overtime: 0, holiday: 0, fare: 0 }
  )
  // 月が終わったのに実績の日数が予定より少なければ赤の太字
  const monthOver = month < todayJst().slice(0, 7)
  const missing = rows.filter((r) => !r.sm?.plan_days && r.status === 'active').length
  // 出勤簿の一括印刷の対象（入力方法が「管理者が代理入力」の人）
  const proxyCount = rows.filter((r) => r.punch_method === 'proxy').length
  const [alertOf, setAlertOf] = useState(null)
  // 代理入力のスタッフ全員の、今日までの勤務で出勤・退勤が入っていない日に予定通りの時刻を入れる（2026-12-08）
  const fillProxy = async () => {
    const targets = rows.filter((r) => r.punch_method === 'proxy' && r.status !== 'retired')
    if (!targets.length) return window.alert('入力方法が「管理者が代理入力」のスタッフがいません')
    if (!window.confirm(`${monthLabel(month)}の、入力方法が「管理者が代理入力」のスタッフ ${targets.length} 名について、今日までの勤務で出勤・退勤が入っていない日に予定通りの時刻を入れます。\n入力済みの日はそのままです。よろしいですか？`)) return
    setBusy('fill')
    try {
      // 全員分を 1 回の通信でまとめて入れる（2026-12-08 速くするため）
      const res = await api('/api/works/actuals/plan', { method: 'POST', body: { staff_ids: targets.map((r) => r.id), month } })
      load()
      window.alert(`${targets.length} 名・${res.count || 0} 件を予定通りに入力しました`)
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy('')
    }
  }

  const generate = async (st) => {
    const who = st ? `${st.code} ${st.name} さん` : '在籍の全員'
    if (!window.confirm(`${monthLabel(month)}の予定を、勤務体系から作り直します（${who}）。\n手で追加・変更した日と、出勤・退勤の記録がある日はそのまま残ります。よろしいですか？`)) return
    setBusy(st ? st.id : 'all')
    try {
      setResult(await api('/api/works/shifts/generate', { method: 'POST', body: { month, staff_id: st ? st.id : undefined } }))
      load()
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy('')
    }
  }
  const open = (st) => navigate(`/calendar?${new URLSearchParams({ month, staff: st.id })}`)

  return (
    <>
      <div className="works-sticky">
        <div className="works-row-actions">
          <button type="button" className="works-arrow" onClick={() => setMonth(addMonths(month, -1))} aria-label="前の月">‹</button>
          <strong className="works-month">{monthLabel(month)}</strong>
          <button type="button" className="works-arrow" onClick={() => setMonth(addMonths(month, 1))} aria-label="次の月">›</button>
          <button type="button" className="btn-plain" onClick={() => setMonth(todayJst().slice(0, 7))}>今月</button>
          <span className="works-sep" />
          <button type="button" className="btn-primary works-btn-accent" disabled={!!busy} onClick={() => generate(null)}>
            {busy === 'all' ? '作成中…' : '予定一括作成'}
          </button>
          <button
            type="button"
            className="btn-plain works-print-btn"
            disabled={!!busy || sheetPdf.busy || !data}
            onClick={() => sheetPdf.open(month, 'proxy')}
            title={`入力方法が「管理者が代理入力」のスタッフ全員${data ? `（${proxyCount}名）` : ''}の出勤簿（入力用の用紙）を 1 つの PDF にします`}
          >
            <TabIcon name="printer" size={18} />
            出勤簿一括印刷
          </button>
          <button type="button" className="btn-plain" disabled={!!busy || !data} onClick={fillProxy} title="入力方法が「管理者が代理入力」のスタッフの、今日までの未入力の日に予定通りの時刻を入れます">
            {busy === 'fill' ? '入力中…' : '代理入力の勤務実績を全て予定通りに'}
          </button>
        </div>
      </div>
      <AlertBanner />
      {/* 予定が全員作成済みのときの説明文は出さない（2026-12-09 依頼元の要望） */}
      {data && missing > 0 && (
        <p className="ui-note" style={{ marginTop: 0 }}>
          <span className="works-none">予定が未作成の在籍スタッフが {missing} 名います。</span>
          {data.last_auto_month ? `（最後に自動作成: ${monthLabel(data.last_auto_month)}分）` : ''}
        </p>
      )}
      {error && <p className="works-error">{error}</p>}
      {sheetPdf.error && <p className="works-error">{sheetPdf.error}</p>}
      {!data && !error && <p className="works-muted">読み込み中…</p>}
      {data && (
        <>
          <div className="works-monthly-legend">⚠️：要確認事項あり</div>
          <div className="ui-table-wrap works-scroll" ref={fillRef}>
            {/* 横スクロールしない幅に収める（2026-12-08 依頼元の要望）。見出しは 2 行 */}
            <table className="ui-table works-monthly works-monthly-compact works-clickable">
              <thead>
                <tr>
                  <th className="works-key" rowSpan={2}>氏名</th>
                  <th className="center works-group" colSpan={2}>勤務日数</th>
                  <th className="center works-group" colSpan={2}>勤務時間</th>
                  <th className="num" rowSpan={2}>勤務時間の内<br /><span className="works-sub-head">残業｜休日</span></th>
                  <th className="center" rowSpan={2}>皆勤<HelpTip text="✓：皆勤、×：皆勤ではない、－：皆勤手当の対象外のスタッフ。予定の日がすべて出勤か有休・特休で、特休でない有休が 1 日までなら皆勤です（特休は何日でも可）。月の途中は、月が終わるまで × を出しません。金額は設定の「手当」。" /></th>
                  <th className="center works-group" colSpan={2}>有休</th>
                  <th className="num" rowSpan={2}>特休<br /><span className="works-sub-head">当月</span></th>
                  <th className="num" rowSpan={2}>交通費<HelpTip text="この月の交通費（円）＝月額（定期代など）＋日ごとの交通費の合計です。" /></th>
                  <th className="center" rowSpan={2}>出勤簿</th>
                </tr>
                <tr className="works-head-sub">
                  <th className="num works-col-actual">実績</th>
                  <th className="num">予定</th>
                  <th className="num works-col-actual">実績</th>
                  <th className="num">予定</th>
                  <th className="num">当月</th>
                  <th className="num">残</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const sm = r.sm
                  const alerts = alertBy[r.id] || []
                  return (
                    <tr key={r.id} onClick={() => open(r)}>
                      <KeyCell
                        name={r.name}
                        code={r.code}
                        before={
                        alerts.length > 0 ? (
                          <button
                            type="button"
                            className="works-alert-mark"
                            title={`要確認 ${alerts.length} 件`}
                            aria-label={`要確認 ${alerts.length} 件を見る`}
                            onClick={(e) => {
                              e.stopPropagation()
                              setAlertOf(r)
                            }}
                          >
                            ⚠️
                          </button>
                          ) : null
                        }
                      >
                        {r.status === 'leave' && <span className="ui-badge is-warn" style={{ marginLeft: 6 }}>休職</span>}
                      </KeyCell>
                      {sm?.plan_days ? (
                        <>
                          <td className="num works-col-actual" title={sm.leave_days ? `有休・特休の ${sm.leave_days} 日は実績の日数に入れていません` : undefined}>
                            <span className={monthOver && sm.actual_days < sm.plan_days ? 'works-diff' : ''}>{sm.actual_days}</span>
                          </td>
                          <td className="num">{sm.plan_days}</td>
                          <td className="num works-col-actual">{hours2(sm.actual_minutes)}</td>
                          <td className="num">{hours2(sm.plan_minutes)}</td>
                        </>
                      ) : (
                        <>
                          <td className="num" colSpan={2}><span className={r.status === 'active' ? 'works-none' : 'works-muted'}>未作成</span></td>
                          <td className="num" colSpan={2} />
                        </>
                      )}
                      <td className="num works-nowrap">{sm && (sm.overtime || sm.holiday) ? `${hours2(sm.overtime)}｜${hours2(sm.holiday)}` : ''}</td>
                      <td className="center"><PerfectMark sm={sm} monthOver={monthOver} /></td>
                      <td className="num">{sm ? <span className={sm.leave.month_paid ? 'works-leave-month' : 'works-muted'}>{sm.leave.month_paid}</span> : ''}</td>
                      <td className="num">{sm ? (sm.leave.period ? sm.leave.period.remain : '—') : ''}</td>
                      <td className="num">{sm?.leave.month_special ? <span className="works-leave-month">{sm.leave.month_special}</span> : ''}</td>
                      <td className="num">{r.fare ? r.fare.toLocaleString('ja-JP') : ''}</td>
                      <td className="works-sheet-cell" onClick={(e) => e.stopPropagation()}>
                        <button type="button" className="btn-primary works-btn-accent works-print-btn" disabled={!!busy || sheetPdf.busy} onClick={() => sheetPdf.open(month, r.id)} title="出勤簿を印刷" aria-label="出勤簿を印刷">
                          <TabIcon name="printer" size={18} />
                        </button>
                        <span className="works-sheet-method" title="出退勤の入力方法">{METHOD_SHORT[r.punch_method || 'qr']}</span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
              <tfoot>
                <tr>
                  <th className="works-key">合計（{rows.length}名）</th>
                  <th className="num works-col-actual">{total.actualDays}</th>
                  <th className="num">{total.planDays}</th>
                  <th className="num works-col-actual">{hours2(total.actual)}</th>
                  <th className="num">{hours2(total.plan)}</th>
                  <th className="num works-nowrap">{hours2(total.overtime)}｜{hours2(total.holiday)}</th>
                  <th colSpan={4} />
                  <th className="num">{total.fare ? total.fare.toLocaleString('ja-JP') : ''}</th>
                  <th />
                </tr>
              </tfoot>
            </table>
          </div>
        </>
      )}
      <p className="ui-note">行をタップすると、そのスタッフのカレンダー（スタッフ別）を開きます。予定の作り直しと、何か月分かまとめての出勤簿の印刷はスタッフ別の画面で行えます。⚠️ を押すと、その月のまだ確認していない要確認を見られます。</p>
      {alertOf && (
        <Modal title={`要確認　${alertOf.code} ${alertOf.name}`} onClose={() => setAlertOf(null)}>
          <div className="ui-table-wrap">
            <table className="ui-table">
              <tbody>
                {(alertBy[alertOf.id] || []).map((a) => (
                  <tr key={a.key}>
                    <td className="works-nowrap">{Number(a.work_date.slice(5, 7))}/{Number(a.work_date.slice(8))}</td>
                    <td className="works-nowrap"><span className={`works-cal-alert ${a.level === 'high' ? 'is-high' : ''}`}>{a.label}</span></td>
                    <td>{a.detail || ''}{a.plan ? <span className="works-muted">　予定 {a.plan}</span> : ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ModalFoot>
            <div className="ui-modal-foot-end">
              <button type="button" className="btn-plain" onClick={() => navigate('/alerts')}>要確認の画面へ</button>
              <button type="button" className="btn-primary works-btn-accent" onClick={() => open(alertOf)}>カレンダーで見る</button>
            </div>
          </ModalFoot>
        </Modal>
      )}
      {result && <ResultModal result={result} onClose={() => setResult(null)} />}
      {sheetPdf.ui}
    </>
  )
}
