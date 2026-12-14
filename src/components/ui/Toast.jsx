import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { CheckCircle2, AlertCircle, AlertTriangle, Info } from 'lucide-react'
import { uid } from '../../utils/id'
import { haptic } from '../../utils/haptics'

const Ctx = createContext(null)
const ICONS = { success: CheckCircle2, danger: AlertCircle, warning: AlertTriangle, info: Info }

export function useToast() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useToast must be used inside ToastProvider')
  return c
}
export function ToastProvider({ children }) {
  const [items, setItems] = useState([])
  const timers = useRef({})
  const dismiss = useCallback((id) => {
    clearTimeout(timers.current[id])
    delete timers.current[id]
    setItems((l) => l.map((t) => (t.id === id ? { ...t, leaving: true } : t)))
    setTimeout(() => setItems((l) => l.filter((t) => t.id !== id)), 230)
  }, [])
  const show = useCallback((opts) => {
    const id = uid()
    const t = { id, tone: 'info', duration: opts.action ? 6500 : 3600, ...opts }
    setItems((l) => [...l.slice(-2), t])
    timers.current[id] = setTimeout(() => dismiss(id), t.duration)
    haptic(t.tone === 'success' ? 'success' : t.tone === 'danger' ? 'warn' : 'tap')
    return id
  }, [dismiss])
  const api = useMemo(() => ({
    show, dismiss,
    success: (title, message) => show({ title, message, tone: 'success' }),
    error: (title, message) => show({ title, message, tone: 'danger' }),
    warn: (title, message) => show({ title, message, tone: 'warning' }),
    info: (title, message) => show({ title, message, tone: 'info' })
  }), [show, dismiss])
  return (
    <Ctx.Provider value={api}>
      {children}
      {createPortal(
        <div className="toasts" aria-live="polite">
          {items.map((t) => {
            const Icon = ICONS[t.tone] || Info
            return (
              <div key={t.id} className={`toast toast-${t.tone}${t.leaving ? ' leaving' : ''}`} role="status">
                <Icon size={20} className="toast-ico" />
                <div className="toast-body">
                  <span className="toast-title">{t.title}</span>
                  {t.message ? <span className="toast-msg">{t.message}</span> : null}
                </div>
                {t.action ? <button type="button" className="toast-act" onClick={() => { t.action.onClick(); dismiss(t.id) }}>{t.action.label}</button> : null}
              </div>
            )
          })}
        </div>,
        document.body
      )}
    </Ctx.Provider>
  )
}
