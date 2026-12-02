// 日別の交通費の合計（円）。days: { [日付]: { transport_fee, transport_note } }
export function transportTotal(days = {}) {
  return Object.values(days || {}).reduce((a, d) => a + (d.transport_fee || 0), 0)
}
