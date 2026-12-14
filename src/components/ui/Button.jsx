import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { haptic } from '../../utils/haptics'

export default function Button({ children, variant = 'primary', size = 'md', icon: Icon, iconRight: IconRight, loading = false, block = false, className = '', onClick, disabled, type = 'button', ...rest }) {
  const [ripples, setRipples] = useState([])
  const handle = (e) => {
    if (disabled || loading) return
    if (document.documentElement.getAttribute('data-motion') === 'full') {
      const r = e.currentTarget.getBoundingClientRect()
      const d = Math.max(r.width, r.height) * 2
      const x = e.detail === 0 ? r.width / 2 : e.clientX - r.left
      const y = e.detail === 0 ? r.height / 2 : e.clientY - r.top
      const id = Math.random()
      setRipples((l) => [...l, { id, d, x: x - d / 2, y: y - d / 2 }])
      setTimeout(() => setRipples((l) => l.filter((q) => q.id !== id)), 620)
    }
    haptic('tap')
    if (onClick) onClick(e)
  }
  const cls = `btn btn-${variant}${size !== 'md' ? ' btn-' + size : ''}${block ? ' btn-block' : ''} ${className}`
  return (
    <button type={type} className={cls} disabled={disabled || loading} onClick={handle} {...rest}>
      <span className="ripples" aria-hidden="true">
        {ripples.map((q) => <span key={q.id} className="ripple" style={{ width: q.d, height: q.d, left: q.x, top: q.y }} />)}
      </span>
      {loading ? <Loader2 size={18} className="spin" /> : Icon ? <Icon size={18} /> : null}
      {children}
      {IconRight ? <IconRight size={18} /> : null}
    </button>
  )
}
