import { useState } from 'react'
import { Calendar as CalendarIcon } from 'lucide-react'
import Sheet from './Sheet'
import Calendar from './Calendar'
import Button from './Button'
import { Field } from './Fields'
import useFormatters from '../../hooks/useFormatters'
import { todayISO } from '../../utils/dates'

export default function DatePicker({ label, value, onChange, min, max, hint, error }) {
  const [open, setOpen] = useState(false)
  const { fd, weekStart } = useFormatters()
  return (
    <Field label={label} hint={hint} error={error}>
      <button type="button" className="select-trigger" onClick={() => setOpen(true)}>
        <span className={value ? '' : 'ph'}>{value ? fd(value) : 'Pick a date'}</span>
        <CalendarIcon size={18} />
      </button>
      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title={label || 'Pick a date'}
        footer={<Button variant="secondary" onClick={() => { onChange(todayISO()); setOpen(false) }}>Today</Button>}
      >
        <Calendar value={value} min={min} max={max} weekStart={weekStart} onPick={(iso) => { onChange(iso); setOpen(false) }} />
      </Sheet>
    </Field>
  )
}
