import { useEffect } from 'react'

const inField = (t) => !!(t && t.closest && t.closest('input, textarea, [contenteditable="true"]'))

export default function useRestrictions() {
  useEffect(() => {
    const onCtx = (e) => e.preventDefault()
    const onKey = (e) => {
      const k = (e.key || '').toLowerCase()
      const mod = e.ctrlKey || e.metaKey
      if (e.key === 'F12') return e.preventDefault()
      if (mod && e.shiftKey && ['i', 'j', 'c'].includes(k)) return e.preventDefault()
      if (mod && e.altKey && k === 'i') return e.preventDefault()
      if (mod && k === 'u') return e.preventDefault()
      return undefined
    }
    const onSelect = (e) => { if (!inField(e.target)) e.preventDefault() }
    const onDrag = (e) => e.preventDefault()
    const onTouch = (e) => { if (e.touches && e.touches.length > 1) e.preventDefault() }
    const onGesture = (e) => e.preventDefault()
    const onWheel = (e) => { if (e.ctrlKey) e.preventDefault() }
    document.addEventListener('contextmenu', onCtx)
    document.addEventListener('keydown', onKey)
    document.addEventListener('selectstart', onSelect)
    document.addEventListener('dragstart', onDrag)
    document.addEventListener('touchmove', onTouch, { passive: false })
    document.addEventListener('gesturestart', onGesture)
    document.addEventListener('gesturechange', onGesture)
    document.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      document.removeEventListener('contextmenu', onCtx)
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('selectstart', onSelect)
      document.removeEventListener('dragstart', onDrag)
      document.removeEventListener('touchmove', onTouch)
      document.removeEventListener('gesturestart', onGesture)
      document.removeEventListener('gesturechange', onGesture)
      document.removeEventListener('wheel', onWheel)
    }
  }, [])
}
