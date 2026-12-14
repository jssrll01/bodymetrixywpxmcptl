import { AlertTriangle, Info, CheckCircle2, X } from 'lucide-react'

const ICONS = { info: Info, success: CheckCircle2, warning: AlertTriangle, danger: AlertTriangle, gold: CheckCircle2 }

export default function Notice({ tone = 'info', title, children, onClose, className = '' }) {
  const Icon = ICONS[tone] || Info
  return (
    <div className={`notice notice-${tone} ${className}`} role={tone === 'danger' || tone === 'warning' ? 'alert' : 'status'}>
      <Icon size={18} className="notice-ico" />
      <div className="grow">
        {title ? <strong>{title}</strong> : null}
        {children ? <div className="notice-text">{children}</div> : null}
      </div>
      {onClose ? <button type="button" className="notice-x" aria-label="Dismiss" onClick={onClose}><X size={16} /></button> : null}
    </div>
  )
}
