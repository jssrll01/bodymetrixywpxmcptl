import { useEffect, useState } from 'react'
import Sheet from '../ui/Sheet'
import Button from '../ui/Button'
import DatePicker from '../ui/DatePicker'
import Notice from '../ui/Notice'
import { NumberInput } from '../ui/Fields'
import { useToast } from '../ui/Toast'
import { useStore } from '../../store/StoreContext'
import useFormatters from '../../hooks/useFormatters'
import useMetrics from '../../hooks/useMetrics'
import { MEASURE_FIELDS } from '../../utils/constants'
import { addDays, todayISO } from '../../utils/dates'
import { assessGoal, healthyRange } from '../../utils/health'
import { round } from '../../utils/units'

export default function GoalSheet({ open, onClose }) {
  const { activeProfile: p, data, actions } = useStore()
  const f = useFormatters()
  const toast = useToast()
  const m = useMetrics()
  const [t, setT] = useState('')
  const [date, setDate] = useState('')
  const [mg, setMg] = useState({})
  const [err, setErr] = useState('')
  const fields = [...MEASURE_FIELDS, ...data.customMeasures]

  useEffect(() => {
    if (!open) return
    setErr('')
    const g = data.goal
    setT(g ? String(f.wOut(g.targetKg)) : '')
    setDate(g ? g.targetDate : '')
    const o = {}
    if (g) Object.keys(g.measureGoals || {}).forEach((k) => { o[k] = String(f.lOut(g.measureGoals[k])) })
    setMg(o)
  }, [open])

  const kg = f.wIn(t)
  const okT = kg > 20 && kg < 500
  const assess = okT ? assessGoal({ currentKg: m.kg, targetKg: kg, heightCm: p.heightCm, age: p.age, targetDate: date }) : null
  const rng = healthyRange(p.heightCm)

  const save = () => {
    if (!okT) { setErr('Enter a realistic target weight.'); return }
    if (date && date <= todayISO()) { setErr('Pick a target date in the future, or clear it.'); return }
    const measureGoals = {}
    for (const fl of fields) {
      const s = mg[fl.id]
      if (s == null || s === '') continue
      const cm = f.lIn(s)
      if (!(cm > 0 && cm < 500)) { setErr('Check the goal for ' + fl.label + '.'); return }
      measureGoals[fl.id] = round(cm, 1)
    }
    const old = data.goal
    actions.setGoal({
      targetKg: round(kg, 2), targetDate: date || '',
      startKg: old && old.startKg != null ? old.startKg : m.kg != null ? m.kg : null,
      startDate: old && old.startDate ? old.startDate : todayISO(), measureGoals
    })
    if (assess && assess.level !== 'ok') toast.warn('Goal saved', 'Please review the safety note.')
    else toast.success('Goal saved')
    onClose()
  }

  return (
    <Sheet open={open} onClose={onClose} title="Your goal" footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={save}>{assess && assess.level === 'unsafe' ? 'Save anyway' : 'Save goal'}</Button></>}>
      <div className="sheet-stack">
        <NumberInput label="Target weight" suffix={f.wUnit} value={t} onChange={(v) => { setT(v); setErr('') }} error={err} hint={'Healthy adult range for your height: ' + f.fw(rng.min) + ' to ' + f.fw(rng.max)} />
        <DatePicker label="Target date (optional)" value={date} onChange={setDate} min={addDays(todayISO(), 1)} />
        {date ? <Button variant="ghost" size="sm" onClick={() => setDate('')}>Clear date</Button> : null}
        {assess ? (
          <>
            {assess.targetBmi != null ? <p className="small muted">Target BMI: {assess.targetBmi.toFixed(1)}</p> : null}
            {assess.reasons.length ? (
              <Notice tone={assess.level === 'unsafe' ? 'danger' : 'warning'} title="Please review this goal">
                {assess.reasons.map((r, i) => <p key={i}>{r}</p>)}
                <p>This is not medical advice. A doctor can help set a goal that suits you.</p>
              </Notice>
            ) : null}
          </>
        ) : null}
        <div className="field">
          <span className="field-label">Measurement goals (optional)</span>
          <div className="grid2">
            {fields.map((fl) => <NumberInput key={fl.id} label={fl.label} suffix={f.lUnit} value={mg[fl.id] || ''} onChange={(v) => setMg((s) => ({ ...s, [fl.id]: v }))} />)}
          </div>
        </div>
      </div>
    </Sheet>
  )
}
