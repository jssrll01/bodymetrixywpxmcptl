export default function Sparkline({ values, width = 120, height = 36, tone = 'accent' }) {
  if (!values || values.length < 2) return <div style={{ width, height }} />
  let min = Infinity, max = -Infinity
  values.forEach((v) => { if (v < min) min = v; if (v > max) max = v })
  const span = max - min || 1
  const d = values.map((v, i) => {
    const x = (i / (values.length - 1)) * (width - 4) + 2
    const y = height - 4 - ((v - min) / span) * (height - 8)
    return (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1)
  }).join(' ')
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      <path d={d} pathLength="1" className={'ln draw ln-' + tone} />
    </svg>
  )
}
