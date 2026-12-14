import { useState } from 'react'
import { ChevronDown, Check } from 'lucide-react'
import Sheet from './Sheet'
import { Field } from './Fields'

export default function Select({ label, value, options, onChange, placeholder = 'Select', hint, error, title }) {
  const [open, setOpen] = useState(false)
  const cur = options.find((o) => o.id === value)
  return (
    <Field label={label} hint={hint} error={error}>
      <button type="button" className="select-trigger" aria-haspopup="listbox" onClick={() => setOpen(true)}>
        <span className={cur ? '' : 'ph'}>{cur ? cur.label : placeholder}</span>
        <ChevronDown size={18} />
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={title || label}>
        <ul className="option-list" role="listbox">
          {options.map((o) => (
            <li key={o.id}>
              <button type="button" role="option" aria-selected={o.id === value} className={'option' + (o.id === value ? ' sel' : '')} onClick={() => { onChange(o.id); setOpen(false) }}>
                <span>{o.label}{o.hint ? <small>{o.hint}</small> : null}</span>
                {o.id === value ? <Check size={18} /> : null}
              </button>
            </li>
          ))}
        </ul>
      </Sheet>
    </Field>
  )
}
