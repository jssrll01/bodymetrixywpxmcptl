import { useEffect, useMemo, useState } from 'react'
import { Calculator, RotateCcw, Droplets, Flame, Ruler, Percent, Dumbbell, Activity } from 'lucide-react'
import PageHeader from '../components/layout/PageHeader'
import HeightInput from '../components/forms/HeightInput'
import Card, { CardHead } from '../components/ui/Card'
import Button from '../components/ui/Button'
import Gauge from '../components/ui/Gauge'
import Stat from '../components/ui/Stat'
import Notice from '../components/ui/Notice'
import Segmented from '../components/ui/Segmented'
import CountUp from '../components/ui/CountUp'
import EmptyState from '../components/ui/EmptyState'
import { PageSkeleton } from '../components/ui/Skeleton'
import { NumberInput } from '../components/ui/Fields'
import LineChart from '../components/charts/LineChart'
import { useStore } from '../store/StoreContext'
import useMetrics from '../hooks/useMetrics'
import useFormatters from '../hooks/useFormatters'
import useSkeleton from '../hooks/useSkeleton'
import { RANGES, ACTIVITY_LEVELS } from '../utils/constants'
import { calcBMI, bmiCategory } from '../utils/health'
import { dailySeries, filterRange } from '../utils/stats'
import { dayMs, toISO } from '../utils/dates'

export default function Bmi() {
  const { activeProfile: p, data, settings } = useStore()
  const m = useMetrics()
  const f = useFormatters()
  const loading = useSkeleton()
  const [cw, setCw] = useState('')
  const [ch, setCh] = useState(p.heightCm)
  const [reset, setReset] = useState(0)
  const [range, setRange] = useState(settings.chartRange)
  useEffect(() => { setCw(m.kg ? String(f.wOut(m.kg)) : ''); setCh(p.heightCm) }, [f.units, reset, p.id])
  const hist = useMemo(() => filterRange(dailySeries(data.weights), range).map((d) => ({ x: dayMs(d.date), y: calcBMI(d.kg, p.heightCm) })), [data.weights, range, p.heightCm])
  if (loading) return <PageSkeleton />

  const kg = f.wIn(cw)
  const valid = kg > 20 && kg < 500 && ch >= 80 && ch <= 250
  const bmi = valid ? calcBMI(kg, ch) : null
  const cat = bmiCategory(bmi, p.age)
  const act = ACTIVITY_LEVELS.find((a) => a.id === p.activity)
  const water = m.water == null ? '--' : f.units === 'imperial' ? Math.round(m.water * 33.814) + ' fl oz' : m.water.toFixed(1) + ' L'
  const items = [
    { icon: Flame, label: 'Resting energy (BMR)', value: m.bmr ? Math.round(m.bmr) + ' kcal' : '--', sub: 'Mifflin-St Jeor estimate' },
    { icon: Activity, label: 'Daily energy', value: m.tdee ? Math.round(m.tdee / 10) * 10 + ' kcal' : '--', sub: act ? act.label : '' },
    { icon: Ruler, label: 'Waist to hip', value: m.whr ? m.whr.toFixed(2) : '--', sub: m.whrText || 'Add waist and hip measurements' },
    { icon: Ruler, label: 'Waist to height', value: m.whtr ? m.whtr.toFixed(2) : '--', sub: m.whtrText || 'Add a waist measurement' },
    { icon: Percent, label: 'Body fat', value: m.fat ? m.fat.pct.toFixed(1) + ' %' : '--', sub: m.fat ? (m.fat.method === 'tape' ? 'Tape estimate (Navy method)' : 'BMI based estimate') : 'Log a weight first' },
    { icon: Dumbbell, label: 'Lean mass', value: m.lean ? f.fw(m.lean) : '--', sub: 'Estimate from body fat' },
    { icon: Droplets, label: 'Water intake', value: water, sub: 'Estimate, varies with climate' }
  ]

  return (
    <>
      <PageHeader title="BMI and body" subtitle="Estimates, not medical advice" />
      <div className="stack">
        <Card index={0}>
          <CardHead title="BMI calculator" icon={Calculator} right={<button type="button" className="icon-btn sm" aria-label="Use my details" onClick={() => setReset(reset + 1)}><RotateCcw size={16} /></button>} />
          <div className="grid2">
            <NumberInput label="Weight" suffix={f.wUnit} value={cw} onChange={setCw} />
            <div><HeightInput key={f.units + '-' + reset} valueCm={ch} onChange={setCh} /></div>
          </div>
          <div className="mt-lg">
            <Gauge bmi={bmi} />
            <div className="bmi-read">
              {bmi != null ? <CountUp className="hero-num" value={bmi} decimals={1} /> : <span className="hero-num faint">--</span>}
              {cat ? <span className={'pill pill-' + cat.tone}>{cat.label}</span> : null}
              <p className="small muted">{cat ? cat.note : 'Enter a weight and height to calculate.'}</p>
            </div>
          </div>
          <Notice tone="info" className="mt">BMI is a screening estimate. It does not measure body fat and categories apply to adults only.</Notice>
        </Card>
        <Card index={1}>
          <CardHead title="Healthy weight range" icon={Activity} />
          <div className="hero-num" style={{ fontSize: '1.5rem' }}>{f.fw(m.range.min)} to {f.fw(m.range.max)}</div>
          <p className="small muted mt">Adult BMI of 18.5 to 24.9 at {f.fh(p.heightCm)}.</p>
          {p.age < 18 ? <Notice tone="warning" className="mt" title="Under 18">This range is for adults. Please ask a doctor about healthy weight for your age.</Notice> : null}
        </Card>
        <Card index={2}>
          <CardHead title="Body estimates" icon={Flame} />
          <div className="stats-grid">{items.map((x) => <Stat key={x.label} icon={x.icon} label={x.label} value={x.value} sub={x.sub} />)}</div>
          <p className="small-note mt">All figures are estimates and can be off for muscular people, older adults and during pregnancy.</p>
        </Card>
        <Card index={3}>
          <CardHead title="BMI history" icon={Activity} />
          <Segmented options={RANGES} value={range} onChange={setRange} />
          <div className="mt">
            {hist.length >= 2 ? <LineChart series={[{ id: 'bmi', label: 'BMI', tone: 'accent', points: hist, area: true }]} goal={24.9} goalLabel="Healthy max" xFormat={(x) => f.fds(toISO(new Date(x)))} ariaLabel="BMI history" /> : <EmptyState icon={Activity} title="Not enough data" text="Log at least two weigh-ins in this range." />}
          </div>
        </Card>
      </div>
    </>
  )
}
