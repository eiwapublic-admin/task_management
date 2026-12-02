// 交通費の入力（1 人 1 か月。2026-12-02 依頼元の要望「給与入力時に日別に交通費を入力できるように」）
//   1 日 1 行で、その日の勤務（予定・実績・現場）を見ながら金額（円）と交通機関などの補足を入れ、まとめて保存する。
//   金額・補足の欄は、そのスタッフの過去の入力を候補（ドロップダウン）から選べる。
//   「勤務のある日に同じ金額を入れる」で、金額が空の勤務日に同じ金額をまとめて入れられる（毎日同じ運賃の人向け）
import { useMemo, useState } from 'react'
import Modal, { ModalFoot } from './Modal.jsx'
import { api, WEEKDAYS } from '../lib/api.js'
import { dow, monthRange } from '../../../worker/lib/works/time.js'
import { usePastFares } from '../lib/fare.js'
import FareDatalists from './FareDatalists.jsx'

const yen = (n) => `${Number(n || 0).toLocaleString('ja-JP')}円`
// 全角数字・カンマを許して数値に（空は null）
function toNum(v) {
  const s = String(v ?? '').replace(/[,，円¥￥\s]/g, '').replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
  return /^\d+$/.test(s) ? Number(s) : null
}

export default function TransportMonth({ month, staff, data, onClose, onSaved }) {
  const { days } = monthRange(month)
  const dates = useMemo(() => Array.from({ length: days }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`), [month, days])
  const initial = data.days?.[staff.id] || {}
  const [rows, setRows] = useState(() =>
    Object.fromEntries(dates.map((d) => [d, { fee: initial[d]?.transport_fee ?? '', note: initial[d]?.transport_note || '' }]))
  )
  const [bulk, setBulk] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const past = usePastFares(staff.id)
  const byDate = useMemo(() => {
    const m = {}
    for (const s of data.items) if (s.staff_id === staff.id) (m[s.work_date] ||= []).push(s)
    return m
  }, [data, staff.id])

  const set = (d, k, v) => setRows((r) => ({ ...r, [d]: { ...r[d], [k]: v } }))
  const total = dates.reduce((a, d) => a + (toNum(rows[d].fee) || 0), 0)
  const changed = dates.filter((d) => {
    const a = rows[d]
    const b = initial[d] || {}
    return String(toNum(a.fee) ?? '') !== String(b.transport_fee ?? '') || a.note.trim() !== (b.transport_note || '')
  })
  const bad = dates.filter((d) => String(rows[d].fee).trim() !== '' && toNum(rows[d].fee) == null)

  const fillWorkDays = () => {
    const n = toNum(bulk)
    if (n == null) return setError('まとめて入れる金額を数字で入力してください')
    setError('')
    setRows((r) => {
      const next = { ...r }
      for (const d of dates) if (byDate[d] && String(next[d].fee).trim() === '') next[d] = { ...next[d], fee: String(n) }
      return next
    })
  }

  const save = async () => {
    if (bad.length) return setError(`金額は数字で入力してください（${bad.map((d) => Number(d.slice(8))).join('・')}日）`)
    if (!changed.length) return onClose()
    setBusy(true)
    setError('')
    try {
      await api('/api/works/days', {
        method: 'PUT',
        body: { staff_id: staff.id, items: changed.map((d) => ({ work_date: d, transport_fee: rows[d].fee, transport_note: rows[d].note })) },
      })
      onSaved()
      onClose()
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  const [y, m] = month.split('-')
  return (
    <Modal title={`${y}年${Number(m)}月の交通費　${staff.code} ${staff.name}`} onClose={onClose} size="lg">
      <div className="works-row-actions" style={{ marginBottom: 0 }}>
        <FareDatalists id="tm" past={past} />
        <input className="ui-input works-fare-input" inputMode="numeric" list="tm-fees" placeholder="金額" value={bulk} onChange={(e) => setBulk(e.target.value)} aria-label="まとめて入れる金額" />
        <button type="button" className="btn-plain" onClick={fillWorkDays}>勤務のある日に同じ金額を入れる</button>
        <span className="works-muted" style={{ fontSize: 'var(--fs-xs)' }}>（金額が空の日だけ）</span>
      </div>
      <div className="ui-table-wrap">
        <table className="ui-table works-fare-table">
          <thead>
            <tr>
              <th>日</th>
              <th>勤務</th>
              <th className="num">交通費（円）</th>
              <th>交通機関などの補足</th>
            </tr>
          </thead>
          <tbody>
            {dates.map((d) => {
              const w = dow(d)
              const items = byDate[d] || []
              const holiday = data.holidays?.[d] || data.company_holidays?.[d]
              return (
                <tr key={d} className={items.length ? '' : 'works-fare-off'}>
                  <td className={`works-nowrap ${w === 0 || data.holidays?.[d] ? 'works-fare-sun' : w === 6 ? 'works-fare-sat' : ''}`}>
                    {Number(d.slice(8))}（{WEEKDAYS[w]}）
                  </td>
                  <td className="works-fare-work">
                    {items.map((s) => (
                      <div key={s.id}>
                        {s.actual_start && s.actual_end ? `${s.actual_start}〜${s.actual_end}` : <span className="works-muted">{s.plan_start}〜{s.plan_end}</span>}
                        {s.telework ? '　テレワーク' : s.site ? `　${s.site.name}` : ''}
                      </div>
                    ))}
                    {!items.length && holiday && <span className="works-muted">{holiday}</span>}
                  </td>
                  <td className="num">
                    <input
                      className={`ui-input works-fare-input ${bad.includes(d) ? 'is-error' : ''}`}
                      inputMode="numeric"
                      list="tm-fees"
                      value={rows[d].fee}
                      onChange={(e) => set(d, 'fee', e.target.value)}
                      aria-label={`${Number(d.slice(8))}日の交通費`}
                    />
                  </td>
                  <td>
                    <input className="ui-input" list="tm-notes" value={rows[d].note} maxLength={200} onChange={(e) => set(d, 'note', e.target.value)} placeholder="例: 電車・バス" aria-label={`${Number(d.slice(8))}日の交通機関などの補足`} />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {error && <div className="works-error">{error}</div>}
      <ModalFoot>
        <span className="works-fare-total">交通費計 <strong>{yen(total)}</strong></span>
        <div className="ui-modal-foot-end">
          <button type="button" className="btn-plain" onClick={onClose}>キャンセル</button>
          <button type="button" className="btn-primary works-btn-accent" disabled={busy} onClick={save}>{busy ? '保存中…' : '保存'}</button>
        </div>
      </ModalFoot>
    </Modal>
  )
}
