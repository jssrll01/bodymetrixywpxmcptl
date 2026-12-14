export default function Stat({ label, value, sub, tone, icon: Icon, children }) {
  return (
    <div className="stat">
      {Icon ? <span className="stat-ico"><Icon size={16} /></span> : null}
      <span className="stat-label">{label}</span>
      <span className="stat-value num">{children || value}</span>
      {sub ? <span className={'stat-sub' + (tone ? ' tone-' + tone : '')}>{sub}</span> : null}
    </div>
  )
}
