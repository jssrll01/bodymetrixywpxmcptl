export default function Card({ children, className = '', index, as: Tag = 'section', flat = false, onClick, ...rest }) {
  const cls = `card${index != null ? ' enter' : ''}${flat ? ' card-flat' : ''}${onClick ? ' card-tap' : ''} ${className}`
  return (
    <Tag className={cls} style={index != null ? { '--i': index } : undefined} onClick={onClick} {...rest}>
      {children}
    </Tag>
  )
}
export function CardHead({ title, icon: Icon, right }) {
  return (
    <div className="card-head">
      <h2 className="card-title">{Icon ? <Icon size={18} /> : null}{title}</h2>
      {right || null}
    </div>
  )
}
