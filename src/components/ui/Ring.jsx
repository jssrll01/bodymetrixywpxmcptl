export default function Ring({ value = 0, size = 120, stroke = 10, tone = 'accent', children }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const v = Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0))
  const h = size / 2
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle className="ring-track" cx={h} cy={h} r={r} strokeWidth={stroke} />
        <circle className={'ring-bar ' + tone} cx={h} cy={h} r={r} strokeWidth={stroke} strokeDasharray={c} strokeDashoffset={c * (1 - v)} transform={`rotate(-90 ${h} ${h})`} style={{ '--c': c }} />
      </svg>
      <div className="ring-center">{children}</div>
    </div>
  )
}
