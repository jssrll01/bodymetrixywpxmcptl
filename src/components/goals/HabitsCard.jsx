import { useState } from 'react'
import { ListChecks, Check, Plus, Trash2 } from 'lucide-react'
import Card, { CardHead } from '../ui/Card'
import Button from '../ui/Button'
import { TextInput } from '../ui/Fields'
import { useStore } from '../../store/StoreContext'
import { todayISO } from '../../utils/dates'

export default function HabitsCard({ index, manage = false }) {
  const { data, actions } = useStore()
  const [label, setLabel] = useState('')
  const today = todayISO()
  const done = data.habitLog[today] || []
  const count = data.habits.filter((h) => done.includes(h.id)).length
  const add = () => { const t = label.trim(); if (!t) return; actions.addHabit(t); setLabel('') }
  return (
    <Card index={index}>
      <CardHead title="Daily habits" icon={ListChecks} right={<span className="pill">{count}/{data.habits.length}</span>} />
      {data.habits.length === 0 ? <p className="muted small">No habits yet. Add one below.</p> : null}
      {data.habits.map((h) => {
        const on = done.includes(h.id)
        return (
          <div key={h.id} className="row">
            <button type="button" role="checkbox" aria-checked={on} className={'habit-row grow' + (on ? ' done' : '')} onClick={() => actions.toggleHabit(today, h.id)}>
              <span className={'check' + (on ? ' on' : '')}>{on ? <Check size={16} /> : null}</span>
              <span className="habit-label">{h.label}</span>
            </button>
            {manage ? <button type="button" className="icon-btn sm" aria-label={'Remove ' + h.label} onClick={() => actions.deleteHabit(h.id)}><Trash2 size={16} /></button> : null}
          </div>
        )
      })}
      {manage ? (
        <div className="quick-row mt">
          <TextInput placeholder="New habit" value={label} onChange={setLabel} maxLength={60} />
          <Button icon={Plus} onClick={add}>Add</Button>
        </div>
      ) : null}
    </Card>
  )
}
