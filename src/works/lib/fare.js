import { useEffect, useState } from 'react'
import { api } from './api.js'

// その月の交通費（円）= 月額分（定期代など。2026-12-08）+ 日別の合計。
//   days: { [日付]: { transport_fee, transport_note } }、monthFare: { transport_fee } | undefined
export function transportTotal(days = {}, monthFare = null) {
  return (monthFare?.transport_fee || 0) + Object.values(days || {}).reduce((a, d) => a + (d.transport_fee || 0), 0)
}

// そのスタッフの過去の交通費・補足（入力欄の候補。<datalist> で出す。2026-12-02 依頼元の要望）

export function usePastFares(staffId, version = 0) {
  const [past, setPast] = useState({ fees: [], notes: [] })
  useEffect(() => {
    if (!staffId || staffId === 'all') return
    let alive = true
    api(`/api/works/days?${new URLSearchParams({ staff_id: staffId })}`)
      .then((d) => alive && setPast({ fees: d.fees || [], notes: d.notes || [] }))
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [staffId, version])
  return past
}
