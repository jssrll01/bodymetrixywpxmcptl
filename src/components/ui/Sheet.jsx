import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import useBodyLock from '../../hooks/useBodyLock'
import useTransitionMount from '../../hooks/useTransitionMount'

export default function Sheet({ open, onClose, title, children, footer }) {
  const { mounted, closing } = useTransitionMount(open, 260)
  const [dragY, setDragY] = useState(0)
  const [dragging, setDragging] = useState(false)
  const startY = useRef(0)
  useBodyLock(mounted)
  useEffect(() => {
    if (!mounted) return undefined
    const k = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [mounted, onClose])
  useEffect(() => { if (!open) { setDragY(0); setDragging(false) } }, [open])
  if (!mounted) return null
  const down = (e) => { startY.current = e.clientY; setDragging(true); e.currentTarget.setPointerCapture(e.pointerId) }
  const move = (e) => { if (dragging) setDragY(Math.max(0, e.clientY - startY.current)) }
  const up = () => {
    setDragging(false)
    if (dragY > 100) onClose()
    else setDragY(0)
  }
  return createPortal(
    <div className={'overlay' + (closing ? ' closing' : '')}>
      <div className="overlay-bg" onClick={onClose} />
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} style={dragY ? { transform: `translateY(${dragY}px)`, transition: dragging ? 'none' : undefined } : undefined}>
        <div className="sheet-grab" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
        {title ? (
          <div className="sheet-head">
            <h2 className="sheet-title">{title}</h2>
            <button type="button" className="icon-btn sm" aria-label="Close" onClick={onClose}><X size={18} /></button>
          </div>
        ) : null}
        <div className="sheet-body">{children}</div>
        {footer ? <div className="sheet-foot">{footer}</div> : null}
      </div>
    </div>,
    document.body
  )
}
