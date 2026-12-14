import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Activity, Ruler, BarChart3 } from 'lucide-react'
import PageHeader from '../components/layout/PageHeader'
import Card, { CardHead } from '../components/ui/Card'
import Segmented from '../components/ui/Segmented'
import Select from '../components/ui/Select'
import Toggle from '../components/ui/Toggle'
import EmptyState from '../components/ui/EmptyState'
import { PageSkeleton } from '../components/ui/Skeleton'
import LineChart from '../components/charts/LineChart'
import BarChart from '../components/charts/BarChart'
import { useStore } from '../store/StoreContext'
import useFormatters from '../hooks/useFormatters'
import useSkeleton from '../hooks/useSkeleton'
import { MEASURE_FIELDS, RANGES } from '../utils/constants'
import { dayMs, toISO } from '../utils/dates'
import { dailySeries, filterRange, movingAverage, sortAsc, summarizeBy } from '../utils/stats'

const MS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export default function Charts() {
  const { data, settings } = useStore()
  const f = useFormatters()
  const nav = useNavigate()
  const loading = useSkeleton()
  const [range, setRange] = useState(settings.chartRange)
  const [ma, setMa] = useState(true)
  const [mf, setMf] = useState('waist')
  const [mode, setMode] = useState('week')
  const daily = useMemo(() => dailySeries(data.weights), [data.weights])
  const inRange = useMemo(() => filterRange(daily, range), [daily, range])
  const xf = (x) => f.fds(toISO(new Date(x)))

  const series = useMemo(() => {
    const pts = inRange.map((d) => ({ x: dayMs(d.date), y: f.wOut(d.kg) }))
    const out = [{ id: 'w', label: 'Weight', tone: ma ? 'soft' : 'accent', area: !ma, points: pts }]
    if (ma && pts.length > 1) {
      const all = movingAverage(daily.map((d) => ({ x: dayMs(d.date), y: d.kg })), 7)
      const from = pts[0].x
      out.push({ id: 'ma', label: '7-day average', tone: 'accent', area: true, dots: false, points: all.filter((p) => p.x >= from).map((p) => ({ x: p.x, y: f.wOut(p.y) })) })
    }
    return out
  }, [inRange, daily, ma, f])

  const fields = useMemo(() => [...MEASURE_FIELDS, ...data.customMeasures], [data.customMeasures])
  const withData = fields.filter((fl) => data.measurements.some((x) => x.values[fl.id] != null))
  const mfEff = withData.find((x) => x.id === mf) ? mf : withData[0] ? withData[0].id : ''
  const mSeries = useMemo(() => {
    if (!mfEff) return []
    const items = filterRange(sortAsc(data.measurements).filter((x) => x.values[mfEff] != null), range)
    return [{ id: 'm', label: (fields.find((x) => x.id === mfEff) || {}).label || 'Value', tone: 'accent', area: true, points: items.map((x) => ({ x: dayMs(x.date), y: f.lOut(x.values[mfEff]) })) }]
  }, [data.measurements, mfEff, range, f, fields])

  const sums = useMemo(() => summarizeBy(data.weights, mode, f.weekStart).slice(mode === 'week' ? -8 : -12), [data.weights, mode, f.weekStart])
  if (loading) return <PageSkeleton variant="chart" />

  const goal = data.goal ? f.wOut(data.goal.targetKg) : null
  const last = daily.length ? daily[daily.length - 1].kg : null
  const dir = data.goal && last != null ? Math.sign(data.goal.targetKg - last) : 0
  let bestIdx = -1
  if (dir !== 0 && sums.length) { let b = null; sums.forEach((s, i) => { if (b === null || (dir < 0 ? s.change < sums[b].change : s.change > sums[b].change)) b = i }); if ((dir < 0 && sums[b].change < 0) || (dir > 0 && sums[b].change > 0)) bestIdx = b }
  const lbl = (s) => (mode === 'week' ? f.fds(s.key) : MS[parseInt(s.key.slice(5, 7), 10) - 1])
  const items = sums.map((s, i) => ({ label: lbl(s), value: Math.round(f.wOut(s.change) * 10) / 10, highlight: i === bestIdx }))

  return (
    <>
      <PageHeader title="Charts" subtitle="Tap a chart to see exact values" />
      <div className="stack">
        <Segmented options={RANGES} value={range} onChange={setRange} />
        <Card index={0}>
          <CardHead title="Weight trend" icon={Activity} />
          {series[0].points.length >= 2 ? (
            <>
              <LineChart series={series} goal={goal} goalLabel="Goal" yFormat={(v) => v.toFixed(1)} xFormat={xf} ariaLabel="Weight trend" />
              <div className="mt"><Toggle label="Show 7-day average" checked={ma} onChange={setMa} /></div>
            </>
          ) : <EmptyState icon={Activity} title="Not enough data" text="Log at least two weigh-ins in this range." />}
        </Card>
        <Card index={1}>
          <CardHead title="Measurement trends" icon={Ruler} />
          {withData.length ? (
            <>
              <Select label="Measurement" value={mfEff} options={withData.map((x) => ({ id: x.id, label: x.label }))} onChange={setMf} />
              <div className="mt">
                {mSeries[0].points.length >= 2 ? <LineChart series={mSeries} yFormat={(v) => v.toFixed(1)} xFormat={xf} ariaLabel="Measurement trend" /> : <p className="muted small center">Log this measurement on two dates in this range.</p>}
              </div>
            </>
          ) : <EmptyState icon={Ruler} title="No measurements yet" text="Log tape measurements to see trends." actionLabel="Add measurements" onAction={() => nav('/measurements')} />}
        </Card>
        <Card index={2}>
          <CardHead title="Summaries" icon={BarChart3} />
          <Segmented options={[{ id: 'week', label: 'Weekly' }, { id: 'month', label: 'Monthly' }]} value={mode} onChange={setMode} />
          {sums.length ? (
            <div className="mt">
              <BarChart items={items} format={(v) => (v > 0 ? '+' : '') + v.toFixed(1) + ' ' + f.wUnit} ariaLabel="Change per period" />
              <p className="small-note">Bars show weight change within each period.</p>
              <div className="mt">
                {[...sums].reverse().map((s) => (
                  <div key={s.key} className="metric-row">
                    <span className="metric-name">{mode === 'week' ? 'Week of ' + f.fds(s.key) : MS[parseInt(s.key.slice(5, 7), 10) - 1] + ' ' + s.key.slice(0, 4)}</span>
                    <span className="muted num">{f.fw(s.avg)} avg · {f.delta(s.change)}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : <EmptyState icon={BarChart3} title="No summaries yet" text="Summaries appear after your first weigh-ins." />}
        </Card>
      </div>
    </>
  )
}
