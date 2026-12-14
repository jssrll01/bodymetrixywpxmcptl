import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { monthMatrix, monthLabel, weekdayLabels, parseISO, todayISO } from '../../utils/dates'

export default function Calendar({ value, onPick, weekStart = 1, marks = {}, min, max, initial, onViewChange }) {
  const base = parseISO(value || initial || todayISO())
  const [view, setView] = useState({ y: base.getFullYear(), m: base.getMonth() })
  const weeks = useMemo(() => monthMatrix(view.y, view.m, weekStart), [view, weekStart])
  const go = (d) => {
    const n = new Date(view.y, view.m + d, 1)
    const v = { y: n.getFullYear(), m: n.getMonth() }
    setView(v)
    if (onViewChange) onViewChange(v)
  }
  const today = todayISO()
  return (
    <div className="cal">
      <div className="cal-head">
        <button type="button" className="icon-btn sm" aria-label="Previous month" onClick={() => go(-1)}><ChevronLeft size={18} /></button>
        <span className="cal-title">{monthLabel(view.y, view.m)}</span>
        <button type="button" className="icon-btn sm" aria-label="Next month" onClick={() => go(1)}><ChevronRight size={18} /></button>
      </div>
      <div className="cal-grid">
        {weekdayLabels(weekStart).map((l, i) => <span key={i} className="cal-dow">{l}</span>)}
        {weeks.flat().map((c) => {
          const mk = marks[c.iso]
          const dis = (min && c.iso < min) || (max && c.iso > max)
          return (
            <button key={c.iso} type="button" disabled={!!dis} className={'cal-day' + (c.inMonth ? '' : ' out') + (c.iso === today ? ' today' : '') + (c.iso === value ? ' sel' : '')} onClick={() => onPick(c.iso)}>
              <span>{c.day}</span>
              {mk && mk.label ? <span className="cal-mark">{mk.label}</span> : mk ? <span className={'cal-dot ' + (mk.tone || '')} /> : null}
            </button>
          )
        })}
      </div>
    </div>
  )
}
