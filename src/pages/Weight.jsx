import { useMemo, useState } from 'react'
import { Plus, Search, SlidersHorizontal, ChevronRight, ArrowUp, ArrowDown, Scale } from 'lucide-react'
import PageHeader from '../components/layout/PageHeader'
import WeightSheet from '../components/weight/WeightSheet'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Chips from '../components/ui/Chips'
import Segmented from '../components/ui/Segmented'
import Select from '../components/ui/Select'
import Sheet from '../components/ui/Sheet'
import Calendar from '../components/ui/Calendar'
import Stat from '../components/ui/Stat'
import EmptyState from '../components/ui/EmptyState'
import { PageSkeleton } from '../components/ui/Skeleton'
import { useStore } from '../store/StoreContext'
import useFormatters from '../hooks/useFormatters'
import useSkeleton from '../hooks/useSkeleton'
import useDebounce from '../hooks/useDebounce'
import { MOODS, TIMES_OF_DAY, RANGES } from '../utils/constants'
import { todayISO } from '../utils/dates'
import { sortAsc, filterRange, highLow, averageOver, changeOver, dailySeries } from '../utils/stats'

const SORTS = [{ id: 'new', label: 'Newest first' }, { id: 'old', label: 'Oldest first' }, { id: 'high', label: 'Highest weight' }, { id: 'low', label: 'Lowest weight' }]
const lab = (list, id) => { const x = list.find((y) => y.id === id); return x ? x.label : '' }

function EntryRow({ w, prevKg, f, onClick }) {
  const d = prevKg == null ? null : w.kg - prevKg
  const meta = [f.fd(w.date), lab(TIMES_OF_DAY, w.time), lab(MOODS, w.mood)].filter(Boolean).join(' · ')
  return (
    <button type="button" className="list-row" onClick={onClick}>
      <div className="grow">
        <div className="row-main">
          <span className="strong num">{f.fw(w.kg)}</span>
          {d != null && Math.abs(d) >= 0.05 ? <span className="pill">{d > 0 ? <ArrowUp size={12} /> : <ArrowDown size={12} />}{f.delta(Math.abs(d)).replace('+', '')}</span> : null}
        </div>
        <div className="small muted">{meta}</div>
        {w.note ? <div className="small faint clamp">{w.note}</div> : null}
      </div>
      <ChevronRight size={18} className="faint" />
    </button>
  )
}

export default function Weight() {
  const { data } = useStore()
  const f = useFormatters()
  const loading = useSkeleton()
  const [view, setView] = useState('list')
  const [q, setQ] = useState('')
  const dq = useDebounce(q, 250)
  const [sort, setSort] = useState('new')
  const [moodF, setMoodF] = useState([])
  const [timeF, setTimeF] = useState([])
  const [rangeF, setRangeF] = useState('all')
  const [fOpen, setFOpen] = useState(false)
  const [sheet, setSheet] = useState(false)
  const [editing, setEditing] = useState(null)
  const [selDate, setSelDate] = useState(todayISO())
  const [limit, setLimit] = useState(40)
  const w = data.weights
  const asc = useMemo(() => sortAsc(w), [w])
  const prev = useMemo(() => { const o = {}; let last = null; asc.forEach((e) => { o[e.id] = last; last = e.kg }); return o }, [asc])
  const list = useMemo(() => {
    let l = filterRange(asc, rangeF)
    if (moodF.length) l = l.filter((x) => moodF.includes(x.mood))
    if (timeF.length) l = l.filter((x) => timeF.includes(x.time))
    const s = dq.trim().toLowerCase()
    if (s) l = l.filter((x) => (f.fd(x.date) + ' ' + x.date + ' ' + x.note + ' ' + f.wOut(x.kg)).toLowerCase().includes(s))
    if (sort === 'new') return [...l].reverse()
    if (sort === 'high') return [...l].sort((a, b) => b.kg - a.kg)
    if (sort === 'low') return [...l].sort((a, b) => a.kg - b.kg)
    return l
  }, [asc, rangeF, moodF, timeF, dq, sort, f])
  const marks = useMemo(() => { const o = {}; dailySeries(w).forEach((d) => { o[d.date] = { label: String(Math.round(f.wOut(d.kg))) } }); return o }, [w, f])
  if (loading) return <PageSkeleton variant="list" />

  const hl = highLow(w)
  const active = moodF.length + timeF.length + (rangeF !== 'all' ? 1 : 0)
  const open = (e) => { setEditing(e); setSheet(true) }
  const dayEntries = asc.filter((e) => e.date === selDate)

  return (
    <>
      <PageHeader title="Weight" subtitle={w.length + (w.length === 1 ? ' entry' : ' entries')} right={<button type="button" className="icon-btn" aria-label="Add weight" onClick={() => open(null)}><Plus size={22} /></button>} />
      {!w.length ? (
        <Card><EmptyState icon={Scale} title="No weigh-ins yet" text="Add your first weight to see history, averages and trends." actionLabel="Log weight" onAction={() => open(null)} /></Card>
      ) : (
        <div className="stack">
          <Card index={0}>
            <div className="stats-grid">
              <Stat label="7-day average" value={f.fw(averageOver(w, 7))} />
              <Stat label="30-day average" value={f.fw(averageOver(w, 30))} />
              <Stat label="Weekly change" value={f.delta(changeOver(w, 7))} />
              <Stat label="Monthly change" value={f.delta(changeOver(w, 30))} />
              <Stat label="Highest" value={hl ? f.fw(hl.high.kg) : '--'} sub={hl ? f.fd(hl.high.date) : ''} />
              <Stat label="Lowest" value={hl ? f.fw(hl.low.kg) : '--'} sub={hl ? f.fd(hl.low.date) : ''} />
            </div>
          </Card>
          <Segmented options={[{ id: 'list', label: 'List' }, { id: 'cal', label: 'Calendar' }]} value={view} onChange={setView} />
          {view === 'list' ? (
            <>
              <div className="toolbar">
                <div className="search"><Search size={18} /><input className="input" placeholder="Search notes, dates, weights" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search" /></div>
                <button type="button" className="icon-btn rel" aria-label="Filters" onClick={() => setFOpen(true)}><SlidersHorizontal size={20} />{active ? <span className="badge">{active}</span> : null}</button>
              </div>
              <Select label="Sort by" value={sort} options={SORTS} onChange={setSort} />
              {list.length ? (
                <div className="list mt">
                  {list.slice(0, limit).map((e) => <EntryRow key={e.id} w={e} prevKg={prev[e.id]} f={f} onClick={() => open(e)} />)}
                  {list.length > limit ? <Button variant="secondary" onClick={() => setLimit(limit + 40)}>Show more</Button> : null}
                </div>
              ) : <Card><EmptyState icon={Search} title="No matches" text="Try a different search or clear the filters." actionLabel="Clear filters" onAction={() => { setQ(''); setMoodF([]); setTimeF([]); setRangeF('all') }} /></Card>}
            </>
          ) : (
            <>
              <Card><Calendar value={selDate} onPick={setSelDate} weekStart={f.weekStart} marks={marks} max={todayISO()} /></Card>
              <div className="list">
                {dayEntries.length ? dayEntries.map((e) => <EntryRow key={e.id} w={e} prevKg={prev[e.id]} f={f} onClick={() => open(e)} />) : <p className="muted small center">No entries on {f.fd(selDate)}.</p>}
                <Button variant="secondary" icon={Plus} onClick={() => open(null)}>Add entry for {f.fds(selDate)}</Button>
              </div>
            </>
          )}
        </div>
      )}
      <WeightSheet open={sheet} onClose={() => setSheet(false)} entry={editing} defaultDate={view === 'cal' ? selDate : undefined} />
      <Sheet open={fOpen} onClose={() => setFOpen(false)} title="Filters" footer={<><Button variant="secondary" onClick={() => { setMoodF([]); setTimeF([]); setRangeF('all') }}>Clear</Button><Button onClick={() => setFOpen(false)}>Done</Button></>}>
        <div className="sheet-stack">
          <Segmented label="Date range" options={RANGES} value={rangeF} onChange={setRangeF} />
          <Chips label="Mood" multiple options={MOODS} value={moodF} onChange={setMoodF} />
          <Chips label="Time of day" multiple options={TIMES_OF_DAY} value={timeF} onChange={setTimeF} />
        </div>
      </Sheet>
    </>
  )
}
