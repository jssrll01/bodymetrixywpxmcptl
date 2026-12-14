import Button from './Button'

export default function EmptyState({ icon: Icon, title, text, actionLabel, onAction }) {
  return (
    <div className="empty">
      {Icon ? <span className="empty-ico"><Icon size={28} /></span> : null}
      <h3 className="empty-title">{title}</h3>
      {text ? <p className="empty-text">{text}</p> : null}
      {actionLabel ? <Button onClick={onAction}>{actionLabel}</Button> : null}
    </div>
  )
}
