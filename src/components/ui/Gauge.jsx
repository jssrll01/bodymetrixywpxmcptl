import { useEffect, useState } from 'react'

const MIN = 12
const MAX = 40
const CX = 120
const CY = 112
const R = 84
const ang = (b) => Math.PI * (1 - (Math.max(MIN, Math.min(MAX, b)) - MIN) / (MAX - MIN))
const pt = (a, r) => [CX + r * Math.cos(a), CY - r * Math.sin(a)]
const SEGS = [[12, 18.5, 'seg-warn'], [18.5, 25, 'seg-ok'], [25, 30, 'seg-warn'], [30, 40, 'seg-bad']]

export default function Gauge({ bmi }) {
  const [on, setOn] = useState(false)
  useEffect(() => {
    const r = requestAnimationFrame(() => setOn(true))
    return () => cancelAnimationFrame(r)
  }, [])
  const has = bmi != null && Number.isFinite(bmi)
  const deg = has ? (1 - ang(bmi) / Math.PI) * 180 : 0
  return (
    <svg viewBox="0 0 240 132" className="gauge" role="img" aria-label={has ? `BMI ${bmi.toFixed(1)}` : 'BMI gauge'}>
      {SEGS.map(([a, b, c], i) => {
        const [x1, y1] = pt(ang(a), R)
        const [x2, y2] = pt(ang(b), R)
        return <path key={i} className={'gseg ' + c} d={`M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${R} ${R} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`} />
      })}
      {[18.5, 25, 30].map((v) => {
        const [x, y] = pt(ang(v), R + 15)
        return <text key={v} x={x} y={y} textAnchor="middle" dominantBaseline="middle" className="axis-text">{v}</text>
      })}
      {has ? (
        <g style={{ transformOrigin: `${CX}px ${CY}px`, transformBox: 'view-box', transform: `rotate(${on ? deg : 0}deg)`, transition: 'transform 1.1s cubic-bezier(.22,1,.36,1)' }}>
          <line x1={CX} y1={CY} x2={CX - R + 12} y2={CY} className="needle" />
        </g>
      ) : null}
      <circle cx={CX} cy={CY} r="7" className="needle-hub" />
    </svg>
  )
}
