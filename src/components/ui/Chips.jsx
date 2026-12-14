import { haptic } from '../../utils/haptics'

export default function Chips({ options, value, onChange, multiple = false, label }) {
  const isSel = (id) => (multiple ? value.includes(id) : value === id)
  const toggle = (id) => {
    if (multiple) onChange(value.includes(id) ? value.filter((v) => v !== id) : [...value, id])
    else onChange(id)
  }
  return (
    <div className="field">
      {label ? <span className="field-label">{label}</span> : null}
      <div className="chips" role={multiple ? 'group' : 'radiogroup'}>
        {options.map((o) => (
          <button key={o.id} type="button" className={'chip' + (isSel(o.id) ? ' sel' : '')} aria-pressed={isSel(o.id)} onClick={() => { haptic('tap'); toggle(o.id) }}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}
