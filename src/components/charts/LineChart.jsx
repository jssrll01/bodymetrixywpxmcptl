import { useId, useMemo, useRef, useState } from 'react'

const W = 360
const PAD = { l: 44, r: 14, t: 14, b: 26 }

export default function LineChart({ series, goal = null, goalLabel = 'Goal', height = 220, yFormat = (v) => String(Math.round(v * 10) / 10), xFormat = (x) => String(x), ariaLabel = 'Line chart' }) {
  const H = height
  const iw = W - PAD.l - PAD.r
  const ih = H - PAD.t - PAD.b
  const gid = 'lc' + useId().replace(/:/g, '')
  const svgRef = useRef(null)
  const [active, setActive] = useState(null)
  const m = useMemo(() => {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, count = 0
    series.forEach((s) => s.points.forEach((p) => {
      count++
      if (p.x < x0) x0 = p.x
      if (p.x > x1) x1 = p.x
      if (p.y < y0) y0 = p.y
      if (p.y > y1) y1 = p.y
    }))
    if (!count) return null
    if (goal != null) { if (goal < y0) y0 = goal; if (goal > y1) y1 = goal }
    if (x0 === x1) { x0 -= 86400000; x1 += 86400000 }
    if (y0 === y1) { y0 -= 1; y1 += 1 }
    const py = (y1 - y0) * 0.12
    return { x0, x1, y0: y0 - py, y1: y1 + py, count }
  }, [series, goal])
  if (!m) return null

  const sx = (x) => PAD.l + ((x - m.x0) / (m.x1 - m.x0)) * iw
  const sy = (y) => PAD.t + (1 - (y - m.y0) / (m.y1 - m.y0)) * ih
  const base = PAD.t + ih
  const path = (pts) => pts.map((p, i) => (i ? 'L' : 'M') + sx(p.x).toFixed(1) + ' ' + sy(p.y).toFixed(1)).join(' ')
  const yTicks = [0, 1, 2, 3, 4].map((i) => m.y0 + ((m.y1 - m.y0) * i) / 4)
  const xTicks = [0, 1, 2, 3].map((i) => m.x0 + ((m.x1 - m.x0) * i) / 3)

  const onMove = (e) => {
    const rect = svgRef.current.getBoundingClientRect()
    const px = ((e.clientX - rect.left) / rect.width) * W
    const xv = m.x0 + ((px - PAD.l) / iw) * (m.x1 - m.x0)
    const picks = []
    series.forEach((s) => {
      let best = null, bd = Infinity
      s.points.forEach((p) => { const d = Math.abs(p.x - xv); if (d < bd) { bd = d; best = p } })
      if (best) picks.push({ s, p: best })
    })
    if (picks.length) setActive({ x: picks[0].p.x, picks })
  }

  return (
    <div className="chart">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className="chart-svg"
        role="img"
        aria-label={ariaLabel}
        onPointerDown={onMove}
        onPointerMove={(e) => { if (e.pointerType === 'mouse' || e.buttons) onMove(e) }}
        onPointerLeave={(e) => { if (e.pointerType === 'mouse') setActive(null) }}
      >
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2563EB" stopOpacity=".18" />
            <stop offset="1" stopColor="#2563EB" stopOpacity="0" />
          </linearGradient>
        </defs>
        {yTicks.map((v, i) => (
          <g key={'y' + i}>
            <line x1={PAD.l} x2={W - PAD.r} y1={sy(v)} y2={sy(v)} className="grid-line" />
            <text x={PAD.l - 6} y={sy(v)} textAnchor="end" dominantBaseline="middle" className="axis-text">{yFormat(v)}</text>
          </g>
        ))}
        {xTicks.map((v, i) => (
          <text key={'x' + i} x={sx(v)} y={H - 8} textAnchor={i === 0 ? 'start' : i === xTicks.length - 1 ? 'end' : 'middle'} className="axis-text">{xFormat(v)}</text>
        ))}
        {goal != null ? (
          <g>
            <line x1={PAD.l} x2={W - PAD.r} y1={sy(goal)} y2={sy(goal)} className="goal-line" />
            <text x={W - PAD.r} y={sy(goal) - 5} textAnchor="end" className="axis-text">{goalLabel}</text>
          </g>
        ) : null}
        {series.map((s, si) => {
          if (!s.points.length) return null
          const tone = s.tone || 'accent'
          const d = path(s.points)
          const last = s.points[s.points.length - 1]
          const first = s.points[0]
          return (
            <g key={s.id || si}>
              {s.area ? <path className="area" d={`${d} L ${sx(last.x).toFixed(1)} ${base} L ${sx(first.x).toFixed(1)} ${base} Z`} fill={`url(#${gid})`} stroke="none" /> : null}
              <path className={'ln draw ln-' + tone} d={d} pathLength="1" />
              {m.count <= 45 && s.dots !== false ? s.points.map((p, i) => <circle key={i} cx={sx(p.x)} cy={sy(p.y)} r="3" className={'dot ln-' + tone} />) : null}
            </g>
          )
        })}
        {active ? (() => {
          const ax = sx(active.x)
          const tw = 132
          const th = 12 + (active.picks.length + 1) * 15
          const tx = ax > W / 2 ? ax - tw - 8 : ax + 8
          const ty = PAD.t + 2
          return (
            <g>
              <line x1={ax} x2={ax} y1={PAD.t} y2={base} className="tip-line" />
              {active.picks.map(({ s, p }, i) => <circle key={i} cx={sx(p.x)} cy={sy(p.y)} r="4.5" className={'tip-dot f-' + (s.tone || 'accent')} />)}
              <rect x={tx} y={ty} width={tw} height={th} rx="8" className="tip-box" />
              <text x={tx + 10} y={ty + 16} className="tip-title">{xFormat(active.x)}</text>
              {active.picks.map(({ s, p }, i) => <text key={i} x={tx + 10} y={ty + 31 + i * 15} className="tip-text">{s.label}: {yFormat(p.y)}</text>)}
            </g>
          )
        })() : null}
      </svg>
      <div className="legend">
        {series.map((s, i) => <span key={s.id || i}><i className={'sw f-' + (s.tone || 'accent')} />{s.label}</span>)}
        {goal != null ? <span><i className="sw sw-goal" />{goalLabel}</span> : null}
      </div>
    </div>
  )
}
