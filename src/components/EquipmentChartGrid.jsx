import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import EquipmentStockChart, { EquipmentChartLegend } from './EquipmentStockChart'
import { fetchEquipmentMonthly } from '../lib/equipment'

// 備品画面の並べ順「グラフ」（2026-12-28〜）。
// 表示中の備品（「無効品込み」オフなら現在有効な備品）を1品1枚の小さなグラフで並べる。
// 並びは最近動きのあった順（最後の入出庫日が新しい順。記録が無い備品は最後）＝依頼元の指定。
// カードを押すとその備品の履歴画面（大きなグラフ＋明細）へ移る。
//   items: fetchEquipmentItems の結果（last_moved_at・stock_qty・warn_qty を使う）
//   years: 1 | 3 | 5（期間の選択は Equipment.jsx の機能ヘッダ側に置く）
export default function EquipmentChartGrid({ items, years }) {
  const navigate = useNavigate()
  const [monthly, setMonthly] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    setError('')
    fetchEquipmentMonthly({ years })
      .then((d) => alive && setMonthly(d))
      .catch((err) => alive && setError(err.message))
    return () => {
      alive = false
    }
  }, [years])

  const sorted = useMemo(() => {
    const list = [...items]
    list.sort((a, b) => {
      const ta = a.last_moved_at ? new Date(a.last_moved_at).getTime() : -Infinity
      const tb = b.last_moved_at ? new Date(b.last_moved_at).getTime() : -Infinity
      if (ta !== tb) return tb - ta
      return (a.sort_order ?? 99) - (b.sort_order ?? 99) || a.item_no - b.item_no
    })
    return list
  }, [items])

  if (error) {
    return (
      <p className="dashboard-error dashboard-banner" role="alert">
        {error}
      </p>
    )
  }
  if (!monthly || monthly.months?.length !== years * 12) return <p className="dashboard-loading">読み込み中…</p>
  if (sorted.length === 0) return <p className="ui-empty">表示する備品がありません。</p>

  const { months } = monthly
  return (
    <div className="equipment-chart-view">
      <EquipmentChartLegend />
      <p className="equipment-chart-note">最近動きのあった順。カードを押すと、その備品の履歴（大きなグラフと明細）を開きます。</p>
      <div className="equipment-chart-grid">
        {sorted.map((item) => {
          const data = monthly.items?.[item.id]
          const totalIn = data ? data.in.reduce((a, b) => a + b, 0) : 0
          const totalOut = data ? data.out.reduce((a, b) => a + b, 0) : 0
          return (
            <button
              type="button"
              key={item.id}
              className={`equipment-chart-card${item.disabled ? ' is-disabled' : ''}`}
              // 履歴画面の「＜戻る」でこの一覧（選んでいた期間も）へ戻れるよう、期間を渡す（2026-12-28 の依頼）
              onClick={() => navigate(`/equipment/items/${item.item_no}`, { state: { fromChartYears: years } })}
            >
              <span className="equipment-chart-card-head">
                <span className="equipment-chart-card-name">
                  {item.short_name || item.name}
                  {item.disabled && <span className="equipment-chart-card-badge">無効</span>}
                </span>
                <span className="equipment-chart-card-stat">
                  {item.track_stock && (
                    <>
                      在庫 <strong>{item.stock_qty}</strong>
                    </>
                  )}
                  <span>
                    {years}年間 入{totalIn} 出{totalOut}
                  </span>
                </span>
              </span>
              <EquipmentStockChart
                months={months}
                data={data}
                warnQty={item.warn_qty}
                trackStock={item.track_stock}
                size="small"
                name={item.short_name || item.name}
              />
            </button>
          )
        })}
      </div>
    </div>
  )
}
