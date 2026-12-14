import { useEffect, useState } from 'react'
import { Trash2 } from 'lucide-react'
import Sheet from '../ui/Sheet'
import Button from '../ui/Button'
import DatePicker from '../ui/DatePicker'
import Notice from '../ui/Notice'
import Chips from '../ui/Chips'
import { NumberInput, TextArea } from '../ui/Fields'
import { useToast } from '../ui/Toast'
import { useStore } from '../../store/StoreContext'
import useFormatters from '../../hooks/useFormatters'
import { MOODS, TIMES_OF_DAY } from '../../utils/constants'
import { todayISO } from '../../utils/dates'
import { findDuplicateDay, latestEntry } from '../../utils/stats'
import { round } from '../../utils/units'

export function timeOfDayNow() {
  const h = new Date().getHours()
  return h < 12 ? 'morning' : h < 17 ? 'afternoon' : h < 21 ? 'evening' : 'night'
}

export default function WeightSheet({ open, onClose, entry, defaultDate }) {
  const { data, actions } = useStore()
  const f = useFormatters()
  const toast = useToast()
  const [date, setDate] = useState(todayISO())
  const [w, setW] = useState('')
  const [time, setTime] = useState('morning')
  const [mood, setMood] = useState('')
  const [note, setNote] = useState('')
  const [err, setErr] = useState('')

  useEffect(() => {
    if (!open) return
    setErr('')
    if (entry) {
      setDate(entry.date); setW(String(f.wOut(entry.kg))); setTime(entry.time || 'morning'); setMood(entry.mood || ''); setNote(entry.note || '')
    } else {
      const l = latestEntry(data.weights)
      setDate(defaultDate || todayISO()); setW(l ? String(f.wOut(l.kg)) : ''); setTime(timeOfDayNow()); setMood(''); setNote('')
    }
  }, [open, entry])

  const dup = findDuplicateDay(data.weights, date, entry ? entry.id : undefined)

  const save = () => {
    const kg = f.wIn(w)
    if (!Number.isFinite(kg) || kg < 20 || kg > 500) { setErr('Enter a realistic weight.'); return }
    if (date > todayISO()) { setErr('The date cannot be in the future.'); return }
    const clean = round(kg, 2)
    if (entry) {
      actions.updateWeight(entry.id, { date, kg: clean, time, mood, note: note.trim() })
      toast.success('Entry updated')
    } else {
      const e = actions.addWeight({ date, kg: clean, time, mood, note: note.trim() })
      toast.show({ title: 'Weight logged', message: f.fw(clean), tone: 'success', action: { label: 'Undo', onClick: () => actions.deleteWeight(e.id) } })
    }
    onClose()
  }
  const del = () => {
    const snap = entry
    actions.deleteWeight(snap.id)
    onClose()
    toast.show({ title: 'Entry deleted', tone: 'info', action: { label: 'Undo', onClick: () => actions.restoreWeight(snap) } })
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={entry ? 'Edit weigh-in' : 'Log weight'}
      footer={entry ? (
        <>
          <Button variant="danger" icon={Trash2} onClick={del}>Delete</Button>
          <Button onClick={save}>Save</Button>
        </>
      ) : (
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={save}>Save</Button>
        </>
      )}
    >
      <div className="sheet-stack">
        <NumberInput label="Weight" suffix={f.wUnit} value={w} onChange={(v) => { setW(v); setErr('') }} error={err} autoFocus={!entry} />
        <DatePicker label="Date" value={date} onChange={setDate} max={todayISO()} />
        {dup ? <Notice tone="warning" title="Already logged on this date">Saving adds another entry. Averages use the daily mean of all entries for that day.</Notice> : null}
        <Chips label="Time of day" options={TIMES_OF_DAY} value={time} onChange={setTime} />
        <Chips label="Mood (optional)" options={MOODS} value={mood} onChange={(id) => setMood(mood === id ? '' : id)} />
        <TextArea label="Note (optional)" value={note} onChange={setNote} maxLength={500} placeholder="Anything worth remembering" />
      </div>
    </Sheet>
  )
}
