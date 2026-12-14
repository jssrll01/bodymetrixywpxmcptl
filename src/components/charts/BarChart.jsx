import { useState } from 'react'

const W = 360
const PAD = { l: 8, r: 8, t: 22, b: 24 }

export default function BarChart({ items, height = 180, format = (v) => String(v), ariaLabel = 'Bar chart' }) {
  const [sel, setSel] = useState(null)
  if (!items.length) return null
  const vals = items.map((i) => i.value)
  const max = Math.max(0, ...vals)
  const min = Math.min(0, ...vals)
  const span = max - min || 1
  const ih = height - PAD.t - PAD.b
  const sy = (v) => PAD.t + (1 - (v - min) / span) * ih
  const zero = sy(0)
  const slot = (W - PAD.l - PAD.r) / items.length
  const bw = Math.min(34, slot * 0.62)
  return (
    <svg viewBox={`0 0 ${W} ${height}`} className="chart-svg" role="img" aria-label={ariaLabel}>
      <line x1={PAD.l} x2={W - PAD.r} y1={zero} y2={zero} className="grid-line" />
      {items.map((it, i) => {
        const cx = PAD.l + slot * (i + 0.5)
        const y = sy(it.value)
        const top = Math.min(y, zero)
        const h = Math.max(2, Math.abs(y - zero))
        return (
          <g key={i} onClick={() => setSel(sel === i ? null : i)} style={{ cursor: 'pointer' }}>
            <rect x={cx - slot / 2} y={PAD.t} width={slot} height={ih} fill="transparent" />
            <rect x={cx - bw / 2} y={top} width={bw} height={h} rx="6" className={'bar ' + (it.highlight ? 'gold' : 'accent') + (it.value < 0 ? ' neg' : '') + (sel === i ? ' sel' : '')} style={{ '--i': i }} />
            <text x={cx} y={height - 8} textAnchor="middle" className="axis-text">{it.label}</text>
            {sel === i ? <text x={cx} y={Math.max(12, top - 6)} textAnchor="middle" className="tip-text">{format(it.value)}</text> : null}
          </g>
        )
      })}
    </svg>
  )
}
