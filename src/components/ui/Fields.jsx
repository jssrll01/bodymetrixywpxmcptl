import { useId } from 'react'

export function Field({ label, hint, error, htmlFor, children }) {
  const Lbl = htmlFor ? 'label' : 'span'
  return (
    <div className="field">
      {label ? <Lbl className="field-label" htmlFor={htmlFor}>{label}</Lbl> : null}
      {children}
      {error ? <span className="field-error" role="alert">{error}</span> : hint ? <span className="field-hint">{hint}</span> : null}
    </div>
  )
}
export function TextInput({ label, hint, error, value, onChange, ...rest }) {
  const id = useId()
  return (
    <Field label={label} hint={hint} error={error} htmlFor={id}>
      <input id={id} className={'input' + (error ? ' err' : '')} value={value} onChange={(e) => onChange(e.target.value)} {...rest} />
    </Field>
  )
}
export function NumberInput({ label, hint, error, value, onChange, suffix, ...rest }) {
  const id = useId()
  const clean = (s) => {
    let v = s.replace(/,/g, '.').replace(/[^0-9.]/g, '')
    const p = v.split('.')
    if (p.length > 2) v = p[0] + '.' + p.slice(1).join('')
    return v
  }
  return (
    <Field label={label} hint={hint} error={error} htmlFor={id}>
      <div className="input-wrap">
        <input id={id} className={'input' + (error ? ' err' : '')} inputMode="decimal" autoComplete="off" value={value} onChange={(e) => onChange(clean(e.target.value))} {...rest} />
        {suffix ? <span className="input-suffix">{suffix}</span> : null}
      </div>
    </Field>
  )
}
export function TextArea({ label, hint, error, value, onChange, rows = 3, ...rest }) {
  const id = useId()
  return (
    <Field label={label} hint={hint} error={error} htmlFor={id}>
      <textarea id={id} rows={rows} className={'input' + (error ? ' err' : '')} value={value} onChange={(e) => onChange(e.target.value)} {...rest} />
    </Field>
  )
}
