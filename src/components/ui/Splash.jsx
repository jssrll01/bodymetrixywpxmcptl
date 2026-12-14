import { useEffect, useRef, useState } from 'react'
import Logo from './Logo'
import TextReveal from './TextReveal'

export default function Splash({ onDone, minMs = 1400 }) {
  const [leaving, setLeaving] = useState(false)
  const cb = useRef(onDone)
  cb.current = onDone
  useEffect(() => {
    const a = setTimeout(() => setLeaving(true), minMs)
    const b = setTimeout(() => { if (cb.current) cb.current() }, minMs + 380)
    return () => { clearTimeout(a); clearTimeout(b) }
  }, [minMs])
  return (
    <div className={'splash' + (leaving ? ' leaving' : '')} role="status" aria-label="Loading BODYMETRIX">
      <div className="splash-logo"><Logo size={96} /></div>
      <div className="splash-name">BODYMETRIX</div>
      <TextReveal as="p" className="splash-tag" text="Measure. Track. Transform." delay={500} />
    </div>
  )
}
