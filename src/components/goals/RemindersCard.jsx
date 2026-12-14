import { useState } from 'react'
import { Bell, Plus, Trash2 } from 'lucide-react'
import Card, { CardHead } from '../ui/Card'
import Button from '../ui/Button'
import Sheet from '../ui/Sheet'
import Chips from '../ui/Chips'
import Toggle from '../ui/Toggle'
import TimePicker from '../ui/TimePicker'
import Notice from '../ui/Notice'
import { TextInput } from '../ui/Fields'
import { useStore } from '../../store/StoreContext'

const DAYS = [{ id: 1, label: 'Mon' }, { id: 2, label: 'Tue' }, { id: 3, label: 'Wed' }, { id: 4, label: 'Thu' }, { id: 5, label: 'Fri' }, { id: 6, label: 'Sat' }, { id: 0, label: 'Sun' }]
const dayText = (days) => (days.length === 7 ? 'Every day' : DAYS.filter((d) => days.includes(d.id)).map((d) => d.label).join(', ') || 'No days')

export default function RemindersCard({ index }) {
  const { data, actions } = useStore()
  const [open, setOpen] = useState(false)
  const [label, setLabel] = useState('Log my weight')
  const [time, setTime] = useState('08:00')
  const [days, setDays] = useState([0, 1, 2, 3, 4, 5, 6])
  const [err, setErr] = useState('')
  const add = () => {
    if (!label.trim()) { setErr('Give the reminder a name.'); return }
    if (!days.length) { setErr('Pick at least one day.'); return }
    actions.addReminder({ label: label.trim(), time, days })
    setOpen(false)
  }
  return (
    <Card index={index}>
      <CardHead title="Reminders" icon={Bell} right={<button type="button" className="icon-btn sm" aria-label="Add reminder" onClick={() => { setErr(''); setOpen(true) }}><Plus size={18} /></button>} />
      {data.reminders.length === 0 ? <p className="muted small">No reminders yet.</p> : null}
      {data.reminders.map((r) => (
        <div key={r.id} className="row">
          <div className="grow">
            <Toggle checked={r.enabled} onChange={(v) => actions.updateReminder(r.id, { enabled: v })} label={r.time + '  ' + r.label} hint={dayText(r.days)} />
          </div>
          <button type="button" className="icon-btn sm" aria-label={'Delete ' + r.label} onClick={() => actions.deleteReminder(r.id)}><Trash2 size={16} /></button>
        </div>
      ))}
      <p className="small-note mt">Reminders appear inside BODYMETRIX while the app is open.</p>
      <Sheet open={open} onClose={() => setOpen(false)} title="New reminder" footer={<><Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={add}>Add</Button></>}>
        <div className="sheet-stack">
          <TextInput label="Name" value={label} onChange={(v) => { setLabel(v); setErr('') }} maxLength={60} />
          <TimePicker label="Time" value={time} onChange={setTime} />
          <Chips label="Days" multiple options={DAYS} value={days} onChange={setDays} />
          {err ? <Notice tone="danger">{err}</Notice> : null}
        </div>
      </Sheet>
    </Card>
  )
}
