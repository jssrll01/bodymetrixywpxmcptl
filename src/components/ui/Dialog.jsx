import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import useBodyLock from '../../hooks/useBodyLock'
import useTransitionMount from '../../hooks/useTransitionMount'
import Button from './Button'
import { TextInput } from './Fields'

export default function Dialog({ open, onClose, title, children, footer }) {
  const { mounted, closing } = useTransitionMount(open, 200)
  useBodyLock(mounted)
  useEffect(() => {
    if (!mounted) return undefined
    const k = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [mounted, onClose])
  if (!mounted) return null
  return createPortal(
    <div className={'overlay center' + (closing ? ' closing' : '')}>
      <div className="overlay-bg" onClick={onClose} />
      <div className="dialog" role="dialog" aria-modal="true" aria-label={title}>
        {title ? <h2 className="dialog-title">{title}</h2> : null}
        <div>{children}</div>
        {footer ? <div className="dialog-foot">{footer}</div> : null}
      </div>
    </div>,
    document.body
  )
}
export function ConfirmDialog({ open, onClose, onConfirm, title, message, confirmLabel = 'Confirm', tone = 'danger', requireText }) {
  const [text, setText] = useState('')
  useEffect(() => { if (!open) setText('') }, [open])
  const ok = !requireText || text.trim().toUpperCase() === requireText.toUpperCase()
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button variant={tone === 'danger' ? 'danger' : 'primary'} disabled={!ok} onClick={() => { onConfirm(); onClose() }}>{confirmLabel}</Button>
        </>
      }
    >
      <p className="muted">{message}</p>
      {requireText ? (
        <div className="mt">
          <TextInput label={`Type ${requireText} to confirm`} value={text} onChange={setText} autoCapitalize="characters" />
        </div>
      ) : null}
    </Dialog>
  )
}
