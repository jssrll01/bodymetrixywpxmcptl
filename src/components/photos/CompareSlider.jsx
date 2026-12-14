import { useRef, useState } from 'react'
import { ArrowLeftRight } from 'lucide-react'

export default function CompareSlider({ before, after, beforeLabel, afterLabel }) {
  const [pos, setPos] = useState(50)
  const ref = useRef(null)
  const drag = useRef(false)
  const setX = (x) => {
    const r = ref.current.getBoundingClientRect()
    setPos(Math.max(0, Math.min(100, ((x - r.left) / r.width) * 100)))
  }
  const onKey = (e) => {
    if (e.key === 'ArrowLeft') { setPos((v) => Math.max(0, v - 5)); e.preventDefault() }
    if (e.key === 'ArrowRight') { setPos((v) => Math.min(100, v + 5)); e.preventDefault() }
  }
  return (
    <div
      className="cmp"
      ref={ref}
      onPointerDown={(e) => { drag.current = true; e.currentTarget.setPointerCapture(e.pointerId); setX(e.clientX) }}
      onPointerMove={(e) => { if (drag.current) setX(e.clientX) }}
      onPointerUp={() => { drag.current = false }}
      onPointerCancel={() => { drag.current = false }}
    >
      <img src={before} alt="Before" draggable={false} />
      <img src={after} alt="After" draggable={false} style={{ clipPath: 'inset(0 0 0 ' + pos + '%)' }} />
      <span className="cmp-tag cmp-l">{beforeLabel}</span>
      <span className="cmp-tag cmp-r">{afterLabel}</span>
      <div className="cmp-handle" style={{ left: pos + '%' }} role="slider" tabIndex={0} aria-label="Before and after" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pos)} onKeyDown={onKey}>
        <span><ArrowLeftRight size={18} /></span>
      </div>
    </div>
  )
}
