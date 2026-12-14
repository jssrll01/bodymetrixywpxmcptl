import { useEffect, useRef, useState } from 'react'

const full = () => typeof document !== 'undefined' && document.documentElement.getAttribute('data-motion') === 'full'

export default function useCountUp(target, { duration = 900 } = {}) {
  const ok = typeof target === 'number' && Number.isFinite(target)
  const [val, setVal] = useState(() => (ok && !full() ? target : 0))
  const from = useRef(ok && !full() ? target : 0)
  useEffect(() => {
    if (!ok) return undefined
    if (!full()) { setVal(target); from.current = target; return undefined }
    const start = performance.now()
    const a = from.current
    let raf = 0
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration)
      const e = 1 - Math.pow(1 - p, 3)
      const v = a + (target - a) * e
      setVal(v)
      from.current = v
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, duration, ok])
  return val
}
