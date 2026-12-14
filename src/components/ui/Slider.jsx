import { useRef } from 'react'
import { haptic } from '../../utils/haptics'

export default function Slider({ value, onChange, min = 0, max = 100, step = 1, label, format, ariaLabel }) {
  const ref = useRef(null)
  const dragging = useRef(false)
  const frac = Math.max(0, Math.min(1, (value - min) / (max - min || 1)))
  const clamp = (v) => Math.min(max, Math.max(min, Number(v.toFixed(6))))
  const set = (v) => { const n = clamp(v); if (n !== value) { haptic('tick'); onChange(n) } }
  const fromX = (x) => {
    const r = ref.current.getBoundingClientRect()
    const f = Math.max(0, Math.min(1, (x - r.left) / r.width))
    set(Math.round((min + f * (max - min)) / step) * step)
  }
  const onKey = (e) => {
    const k = e.key
    if (k === 'ArrowRight' || k === 'ArrowUp') set(value + step)
    else if (k === 'ArrowLeft' || k === 'ArrowDown') set(value - step)
    else if (k === 'Home') set(min)
    else if (k === 'End') set(max)
    else return
    e.preventDefault()
  }
  return (
    <div className="slider">
      {label || format ? (
        <div className="row between">
          <span className="field-label">{label}</span>
          <span className="slider-val num">{format ? format(value) : value}</span>
        </div>
      ) : null}
      <div
        className="slider-hit"
        ref={ref}
        onPointerDown={(e) => { dragging.current = true; e.currentTarget.setPointerCapture(e.pointerId); fromX(e.clientX) }}
        onPointerMove={(e) => { if (dragging.current) fromX(e.clientX) }}
        onPointerUp={() => { dragging.current = false }}
        onPointerCancel={() => { dragging.current = false }}
      >
        <div className="slider-track"><div className="slider-fill" style={{ width: frac * 100 + '%' }} /></div>
        <div className="slider-thumb" role="slider" tabIndex={0} aria-label={ariaLabel || label || 'Slider'} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value} onKeyDown={onKey} style={{ left: frac * 100 + '%' }} />
      </div>
    </div>
  )
}
