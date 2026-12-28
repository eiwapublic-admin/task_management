import { useState } from 'react'
import './EquipmentStockChart.css'

// 備品の入出庫・在庫グラフ（2026-12-28〜）。
// 月ごとに 入庫＝上向きの棒（＋）、出庫＝下向きの棒（－）、月末の在庫数＝折れ線。
// 入出庫も在庫も単位は同じ「本・個」なので、目盛りは左の1本だけ（2軸にしない）。
// 警告数量（warn_qty）があればその高さに点線を引く。
// グラフ描画ライブラリは入れていないため、ChlorineChart と同じく SVG で組む。
//   months: ['YYYY-MM', …古い順]
//   data:   { in: number[], out: number[], stock: number[] }（months と同じ長さ）
//   size:   'small'（備品画面のカード）| 'large'（備品の履歴画面）

const SIZES = {
  // B は月の目盛り文字の分。large は出庫の数字（棒の下）が月の文字に重ならないよう広めに取る
  small: { W: 420, H: 150, L: 34, R: 26, T: 12, B: 22, fs: 11, dot: 2.5 },
  large: { W: 860, H: 310, L: 44, R: 34, T: 20, B: 44, fs: 13, dot: 4 },
}

// 目盛りの刻み。上下合わせて6目盛り程度に収まる切りのいい数
function niceStep(range) {
  for (const s of [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000]) {
    if (range / s <= 6) return s
  }
  return 1000
}

// 月の目盛り文字を出す間隔（暦の月で揃える：3なら1・4・7・10月）
function labelStep(n, size) {
  if (n <= 12) return size === 'large' ? 1 : 3
  if (n <= 36) return size === 'large' ? 3 : 6
  return size === 'large' ? 6 : 12
}

function monthLabel(key, n) {
  const y = key.slice(0, 4)
  const m = Number(key.slice(5, 7))
  if (n > 12 && m === 1) return `${y}年`
  return `${m}月`
}

function roundedBar(x, y0, w, h, up) {
  const r = Math.min(4, h, w / 2)
  if (up) {
    const t = y0 - h
    return `M${x},${y0}V${t + r}Q${x},${t} ${x + r},${t}H${x + w - r}Q${x + w},${t} ${x + w},${t + r}V${y0}Z`
  }
  const b = y0 + h
  return `M${x},${y0}V${b - r}Q${x},${b} ${x + r},${b}H${x + w - r}Q${x + w},${b} ${x + w},${b - r}V${y0}Z`
}

export function EquipmentChartLegend({ showWarn = true }) {
  return (
    <div className="esc-legend">
      <span>
        <i className="esc-swatch is-in" />
        入庫（＋）
      </span>
      <span>
        <i className="esc-swatch is-out" />
        出庫（－）
      </span>
      <span>
        <i className="esc-swatch is-line" />
        月末の在庫数
      </span>
      {showWarn && (
        <span>
          <i className="esc-swatch is-warn" />
          警告数量
        </span>
      )}
    </div>
  )
}

export default function EquipmentStockChart({ months, data, warnQty = null, trackStock = true, size = 'large', name = '' }) {
  const [hover, setHover] = useState(null)
  const cfg = SIZES[size] || SIZES.large
  const { W, H, L, R, T, B, fs } = cfg
  const n = months.length
  const ins = data?.in || new Array(n).fill(0)
  const outs = data?.out || new Array(n).fill(0)
  const stock = data?.stock || new Array(n).fill(0)
  const showLine = trackStock
  const showWarn = trackStock && warnQty != null

  const maxUp = Math.max(1, ...ins, ...(showLine ? stock : []), showWarn ? warnQty : 0)
  // 出庫が1件も無い（在庫もマイナスにならない）ときは 0 を下端にして、下側の空白を作らない
  const maxDown = Math.max(0, ...outs, ...(showLine ? stock.map((v) => -v) : []))
  const step = niceStep(maxUp + maxDown)
  const top = Math.ceil(maxUp / step) * step
  const bottom = Math.ceil(maxDown / step) * step
  const plotH = H - T - B
  const plotW = W - L - R
  const y = (v) => T + ((top - v) / (top + bottom)) * plotH
  const bw = plotW / n
  const barW = Math.max(1.5, Math.min(bw * 0.6, size === 'large' ? 24 : 16))
  const cx = (i) => L + bw * (i + 0.5)
  const ls = labelStep(n, size)
  const showBarValues = size === 'large' && n <= 12

  const ticks = []
  for (let v = -bottom; v <= top; v += step) ticks.push(v)

  const line = stock.map((v, i) => `${cx(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')
  const totalIn = ins.reduce((a, b) => a + b, 0)
  const totalOut = outs.reduce((a, b) => a + b, 0)
  const aria = `${name ? `${name}の` : ''}入出庫と在庫の月別グラフ（${n}か月、入庫${totalIn}・出庫${totalOut}${
    showLine ? `、現在の在庫${stock[n - 1] ?? 0}` : ''
  }）`

  const h = hover
  return (
    <div className={`esc esc-${size}`} onMouseLeave={() => setHover(null)}>
      <svg viewBox={`0 0 ${W} ${H}`} className="esc-svg" role="img" aria-label={aria} fontSize={fs}>
        {h != null && <rect x={cx(h) - bw / 2} y={T} width={bw} height={plotH} className="esc-hover-band" />}
        {ticks.map((v) => (
          <g key={v}>
            <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} className={v === 0 ? 'esc-zero' : 'esc-grid'} />
            <text x={L - 6} y={y(v) + fs * 0.35} textAnchor="end" className="esc-axis">
              {v > 0 ? `+${v}` : v}
            </text>
          </g>
        ))}
        {months.map((k, i) => {
          const m = Number(k.slice(5, 7))
          if ((m - 1) % ls !== 0) return null
          return (
            <text key={k} x={cx(i)} y={H - 7} textAnchor="middle" className="esc-axis">
              {monthLabel(k, n)}
            </text>
          )
        })}
        {showWarn && (
          <>
            <line x1={L} x2={W - R} y1={y(warnQty)} y2={y(warnQty)} className="esc-warn" />
            <text x={L + 4} y={warnQty > 0 ? y(warnQty) + fs + 1 : y(warnQty) - 4} className="esc-warn-label">
              警告数量 {warnQty}
            </text>
          </>
        )}
        {months.map((k, i) => (
          <g key={k}>
            {ins[i] > 0 && <path d={roundedBar(cx(i) - barW / 2, y(0), barW, y(0) - y(ins[i]), true)} className="esc-bar-in" />}
            {outs[i] > 0 && <path d={roundedBar(cx(i) - barW / 2, y(0), barW, y(-outs[i]) - y(0), false)} className="esc-bar-out" />}
            {showBarValues && ins[i] > 0 && (
              <text x={cx(i)} y={y(ins[i]) - 4} textAnchor="middle" className="esc-value">
                +{ins[i]}
              </text>
            )}
            {showBarValues && outs[i] > 0 && (
              <text x={cx(i)} y={y(-outs[i]) + fs + 2} textAnchor="middle" className="esc-value">
                -{outs[i]}
              </text>
            )}
          </g>
        ))}
        {showLine && (
          <>
            <polyline points={line} className="esc-line" />
            {n <= 36 &&
              stock.map((v, i) => <circle key={months[i]} cx={cx(i)} cy={y(v)} r={cfg.dot} className="esc-dot" />)}
            <circle cx={cx(n - 1)} cy={y(stock[n - 1])} r={cfg.dot + 0.5} className="esc-dot" />
            {/* 現在の在庫は最後の点の右に（上に置くと上端で切れるため） */}
            <text x={cx(n - 1) + cfg.dot + 4} y={y(stock[n - 1]) + fs * 0.35} className="esc-last">
              {stock[n - 1]}
            </text>
          </>
        )}
        {/* マウスを乗せた月の数字を出すための当たり判定（棒より広い月の幅いっぱい） */}
        {months.map((k, i) => (
          <rect
            key={k}
            x={L + bw * i}
            y={T}
            width={bw}
            height={plotH}
            className="esc-hit"
            onMouseEnter={() => setHover(i)}
            onClick={size === 'large' ? () => setHover((cur) => (cur === i ? null : i)) : undefined}
          />
        ))}
      </svg>
      {h != null && (
        <div
          className={`esc-tip${cx(h) > W * 0.6 ? ' is-left' : ''}`}
          style={{ left: `${(cx(h) / W) * 100}%` }}
          role="status"
        >
          <strong>
            {months[h].slice(0, 4)}年{Number(months[h].slice(5, 7))}月
          </strong>
          <span>
            <i className="esc-swatch is-in" />
            入庫 +{ins[h]}
          </span>
          <span>
            <i className="esc-swatch is-out" />
            出庫 -{outs[h]}
          </span>
          {showLine && (
            <span>
              <i className="esc-swatch is-dot" />
              {h === n - 1 ? '現在の在庫' : '月末在庫'} {stock[h]}
            </span>
          )}
        </div>
      )}
    </div>
  )
}
