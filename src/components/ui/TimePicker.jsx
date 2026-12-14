import { useEffect, useState } from 'react'
import { Clock } from 'lucide-react'
import Sheet from './Sheet'
import Button from './Button'
import Slider from './Slider'
import { Field } from './Fields'

const pad = (n) => String(n).padStart(2, '0')

export default function TimePicker({ label, value, onChange }) {
  const [open, setOpen] = useState(false)
  const [h, m] = String(value || '08:00').split(':').map(Number)
  const [hh, setHh] = useState(h)
  const [mm, setMm] = useState(m)
  useEffect(() => { if (open) { setHh(h); setMm(m) } }, [open])
  return (
    <Field label={label}>
      <button type="button" className="select-trigger" onClick={() => setOpen(true)}>
        <span>{pad(h)}:{pad(m)}</span>
        <Clock size={18} />
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={label || 'Pick a time'} footer={<Button onClick={() => { onChange(pad(hh) + ':' + pad(mm)); setOpen(false) }}>Set time</Button>}>
        <div className="sheet-stack">
          <div className="center hero-num">{pad(hh)}:{pad(mm)}</div>
          <Slider label="Hour" min={0} max={23} step={1} value={hh} onChange={setHh} format={pad} />
          <Slider label="Minute" min={0} max={55} step={5} value={mm} onChange={setMm} format={pad} />
        </div>
      </Sheet>
    </Field>
  )
}
