import { useEffect, useState } from 'react'
import { Trash2, Plus } from 'lucide-react'
import Sheet from '../ui/Sheet'
import Button from '../ui/Button'
import DatePicker from '../ui/DatePicker'
import Notice from '../ui/Notice'
import { NumberInput, TextArea, TextInput } from '../ui/Fields'
import { useToast } from '../ui/Toast'
import { useStore } from '../../store/StoreContext'
import useFormatters from '../../hooks/useFormatters'
import { latestTape } from '../../hooks/useMetrics'
import { MEASURE_FIELDS } from '../../utils/constants'
import { todayISO } from '../../utils/dates'
import { round } from '../../utils/units'

export default function MeasureSheet({ open, onClose, entry }) {
  const { data, actions } = useStore()
  const f = useFormatters()
  const toast = useToast()
  const [date, setDate] = useState(todayISO())
  const [vals, setVals] = useState({})
  const [note, setNote] = useState('')
  const [err, setErr] = useState('')
  const [custom, setCustom] = useState('')
  const fields = [...MEASURE_FIELDS, ...data.customMeasures]
  const tape = latestTape(data.measurements)

  useEffect(() => {
    if (!open) return
    setErr(''); setCustom('')
    if (entry) {
      const v = {}
      Object.keys(entry.values).forEach((k) => { v[k] = String(f.lOut(entry.values[k])) })
      setVals(v); setDate(entry.date); setNote(entry.note || '')
    } else { setVals({}); setDate(todayISO()); setNote('') }
  }, [open, entry])

  const dup = data.measurements.find((x) => x.date === date && (!entry || x.id !== entry.id))

  const save = () => {
    const values = {}
    for (const fl of fields) {
      const s = vals[fl.id]
      if (s == null || s === '') continue
      const cm = f.lIn(s)
      if (!Number.isFinite(cm) || cm <= 0 || cm >= 500) { setErr('Check the value for ' + fl.label + '.'); return }
      values[fl.id] = round(cm, 1)
    }
    if (!Object.keys(values).length) { setErr('Enter at least one measurement.'); return }
    if (date > todayISO()) { setErr('The date cannot be in the future.'); return }
    if (entry) { actions.updateMeasurement(entry.id, { date, values, note: note.trim() }); toast.success('Measurements updated') }
    else { actions.addMeasurement({ date, values, note: note.trim() }); toast.success('Measurements saved') }
    onClose()
  }
  const del = () => {
    const snap = entry
    actions.deleteMeasurement(snap.id)
    onClose()
    toast.show({ title: 'Log deleted', tone: 'info', action: { label: 'Undo', onClick: () => actions.restoreMeasurement(snap) } })
  }
  const addCustom = () => {
    const t = custom.trim()
    if (!t) return
    if (fields.some((x) => x.label.toLowerCase() === t.toLowerCase())) { toast.warn('Already added'); return }
    actions.addCustomMeasure(t)
    setCustom('')
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={entry ? 'Edit measurements' : 'Log measurements'}
      footer={entry ? (<><Button variant="danger" icon={Trash2} onClick={del}>Delete</Button><Button onClick={save}>Save</Button></>) : (<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={save}>Save</Button></>)}
    >
      <div className="sheet-stack">
        <DatePicker label="Date" value={date} onChange={setDate} max={todayISO()} />
        {dup ? <Notice tone="warning" title="Already measured on this date">Saving adds a second log for the same day.</Notice> : null}
        <div className="grid2">
          {fields.map((fl) => (
            <NumberInput key={fl.id} label={fl.label} suffix={f.lUnit} value={vals[fl.id] || ''} placeholder={tape[fl.id] != null ? String(f.lOut(tape[fl.id])) : ''} onChange={(v) => { setVals((s) => ({ ...s, [fl.id]: v })); setErr('') }} />
          ))}
        </div>
        {err ? <Notice tone="danger">{err}</Notice> : null}
        <TextArea label="Note (optional)" value={note} onChange={setNote} maxLength={500} />
        <div className="field">
          <span className="field-label">Custom measurement</span>
          <div className="quick-row">
            <TextInput placeholder="For example Forearm" value={custom} onChange={setCustom} maxLength={30} />
            <Button icon={Plus} onClick={addCustom}>Add</Button>
          </div>
        </div>
        {data.customMeasures.map((c) => (
          <div key={c.id} className="row between">
            <span>{c.label}</span>
            <button type="button" className="icon-btn sm" aria-label={'Remove ' + c.label} onClick={() => actions.deleteCustomMeasure(c.id)}><Trash2 size={16} /></button>
          </div>
        ))}
      </div>
    </Sheet>
  )
}
