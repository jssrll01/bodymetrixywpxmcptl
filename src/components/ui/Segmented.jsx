import { haptic } from '../../utils/haptics'

export default function Segmented({ options, value, onChange, label }) {
  const idx = Math.max(0, options.findIndex((o) => o.id === value))
  return (
    <div className="field">
      {label ? <span className="field-label">{label}</span> : null}
      <div className="seg" role="radiogroup" style={{ '--n': options.length, '--idx': idx }}>
        <span className="seg-pill" />
        {options.map((o) => (
          <button key={o.id} type="button" role="radio" aria-checked={o.id === value} className={'seg-btn' + (o.id === value ? ' on' : '')} onClick={() => { haptic('tap'); onChange(o.id) }}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}
