import { useMemo, useState } from 'react'
import { Plus, Ruler, ChevronRight } from 'lucide-react'
import PageHeader from '../components/layout/PageHeader'
import BodyMap from '../components/measure/BodyMap'
import MeasureSheet from '../components/measure/MeasureSheet'
import Card, { CardHead } from '../components/ui/Card'
import Segmented from '../components/ui/Segmented'
import Select from '../components/ui/Select'
import EmptyState from '../components/ui/EmptyState'
import { PageSkeleton } from '../components/ui/Skeleton'
import { useStore } from '../store/StoreContext'
import useFormatters from '../hooks/useFormatters'
import useSkeleton from '../hooks/useSkeleton'
import { MEASURE_FIELDS } from '../utils/constants'
import { sortAsc } from '../utils/stats'
import { lengthToDisplay, round } from '../utils/units'

export default function Measurements() {
  const { data } = useStore()
  const f = useFormatters()
  const loading = useSkeleton()
  const [view, setView] = useState('map')
  const [sel, setSel] = useState('waist')
  const [sheet, setSheet] = useState(false)
  const [editing, setEditing] = useState(null)
  const [aId, setAId] = useState('')
  const [bId, setBId] = useState('')
  const fields = useMemo(() => [...MEASURE_FIELDS, ...data.customMeasures], [data.customMeasures])
  const asc = useMemo(() => sortAsc(data.measurements), [data.measurements])
  const info = useMemo(() => {
    const o = {}
    fields.forEach((fl) => {
      const pts = asc.filter((x) => x.values[fl.id] != null)
      const last = pts[pts.length - 1]
      const prev = pts[pts.length - 2]
      o[fl.id] = { latest: last ? last.values[fl.id] : null, prev: prev ? prev.values[fl.id] : null, date: last ? last.date : null }
    })
    return o
  }, [asc, fields])
  if (loading) return <PageSkeleton />

  const values = {}
  fields.forEach((fl) => { values[fl.id] = info[fl.id].latest })
  const open = (e) => { setEditing(e); setSheet(true) }
  const A = asc.find((x) => x.id === aId) || asc[0]
  const B = asc.find((x) => x.id === bId) || asc[asc.length - 1]
  const opts = asc.map((x) => ({ id: x.id, label: f.fd(x.date) }))
  const diff = (a, b) => (a == null || b == null ? '--' : (b - a > 0 ? '+' : '') + round(lengthToDisplay(b - a, f.units), 1) + ' ' + f.lUnit)
  const delta = (id) => { const i = info[id]; return i.latest != null && i.prev != null ? diff(i.prev, i.latest) : null }
  const selField = fields.find((x) => x.id === sel)

  return (
    <>
      <PageHeader title="Measurements" subtitle={asc.length + (asc.length === 1 ? ' log' : ' logs')} right={<button type="button" className="icon-btn" aria-label="Add measurements" onClick={() => open(null)}><Plus size={22} /></button>} />
      <div className="stack">
        <Segmented options={[{ id: 'map', label: 'Body map' }, { id: 'log', label: 'Logs' }, { id: 'compare', label: 'Compare' }]} value={view} onChange={setView} />
        {!asc.length ? (
          <Card><EmptyState icon={Ruler} title="No measurements yet" text="Log your neck, chest, waist and more to see changes over time." actionLabel="Log measurements" onAction={() => open(null)} /></Card>
        ) : view === 'map' ? (
          <Card index={0}>
            <CardHead title="Latest values" icon={Ruler} />
            <BodyMap values={values} selected={sel} onSelect={setSel} />
            {selField ? (
              <div className="center mt">
                <div className="strong">{selField.label}: {info[sel].latest != null ? f.fl(info[sel].latest) : 'not logged'}</div>
                {delta(sel) ? <div className="small muted">{delta(sel)} since previous log</div> : null}
              </div>
            ) : null}
            <div className="mt">
              {fields.map((fl) => (
                <button key={fl.id} type="button" className={'metric-row' + (sel === fl.id ? ' sel' : '')} onClick={() => setSel(fl.id)}>
                  <span className="metric-name">{fl.label}</span>
                  <span className="muted num">{info[fl.id].latest != null ? f.fl(info[fl.id].latest) : '--'}{delta(fl.id) ? ' (' + delta(fl.id) + ')' : ''}</span>
                </button>
              ))}
            </div>
          </Card>
        ) : view === 'log' ? (
          <div className="list">
            {[...asc].reverse().map((e) => (
              <button key={e.id} type="button" className="list-row" onClick={() => open(e)}>
                <div className="grow">
                  <div className="strong">{f.fd(e.date)}</div>
                  <div className="small muted">{Object.keys(e.values).length} measurements{e.note ? ' · ' + e.note : ''}</div>
                </div>
                <ChevronRight size={18} className="faint" />
              </button>
            ))}
          </div>
        ) : asc.length < 2 ? (
          <Card><EmptyState icon={Ruler} title="Need two logs" text="Save measurements on two different dates to compare them." /></Card>
        ) : (
          <Card index={0}>
            <CardHead title="Compare dates" icon={Ruler} />
            <div className="grid2">
              <Select label="From" value={A.id} options={opts} onChange={setAId} />
              <Select label="To" value={B.id} options={opts} onChange={setBId} />
            </div>
            <div className="mt">
              <div className="cmp-grid head"><span>Area</span><span>From</span><span>To</span><span>Change</span></div>
              {fields.filter((fl) => A.values[fl.id] != null || B.values[fl.id] != null).map((fl) => (
                <div key={fl.id} className="cmp-grid">
                  <span className="strong">{fl.label}</span>
                  <span className="num">{A.values[fl.id] != null ? f.fl(A.values[fl.id]) : '--'}</span>
                  <span className="num">{B.values[fl.id] != null ? f.fl(B.values[fl.id]) : '--'}</span>
                  <span className="num strong">{diff(A.values[fl.id], B.values[fl.id])}</span>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
      <MeasureSheet open={sheet} onClose={() => setSheet(false)} entry={editing} />
    </>
  )
}
