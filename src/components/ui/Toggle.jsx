import { haptic } from '../../utils/haptics'

export default function Toggle({ checked, onChange, label, hint, disabled = false }) {
  return (
    <button type="button" role="switch" aria-checked={checked} disabled={disabled} className="toggle-row" onClick={() => { haptic('tap'); onChange(!checked) }}>
      {label ? (
        <span className="toggle-text">
          <span className="toggle-label">{label}</span>
          {hint ? <span className="toggle-hint">{hint}</span> : null}
        </span>
      ) : null}
      <span className={'toggle' + (checked ? ' on' : '')}><span className="toggle-knob" /></span>
    </button>
  )
}
