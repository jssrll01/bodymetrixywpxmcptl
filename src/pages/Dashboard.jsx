import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Scale, Plus, Flame, TrendingUp, Ruler, Trophy, Target, Activity } from 'lucide-react'
import PageHeader from '../components/layout/PageHeader'
import ProfileSwitcher from '../components/layout/ProfileSwitcher'
import WeightSheet, { timeOfDayNow } from '../components/weight/WeightSheet'
import HabitsCard from '../components/goals/HabitsCard'
import Card, { CardHead } from '../components/ui/Card'
import Button from '../components/ui/Button'
import Avatar from '../components/ui/Avatar'
import Notice from '../components/ui/Notice'
import Stat from '../components/ui/Stat'
import Ring from '../components/ui/Ring'
import CountUp from '../components/ui/CountUp'
import EmptyState from '../components/ui/EmptyState'
import { PageSkeleton } from '../components/ui/Skeleton'
import { ConfirmDialog } from '../components/ui/Dialog'
import { NumberInput } from '../components/ui/Fields'
import { useToast } from '../components/ui/Toast'
import Sparkline from '../components/charts/Sparkline'
import { useStore } from '../store/StoreContext'
import useMetrics from '../hooks/useMetrics'
import useGoalInfo from '../hooks/useGoalInfo'
import useFormatters from '../hooks/useFormatters'
import useSkeleton from '../hooks/useSkeleton'
import { MEASURE_FIELDS, ACHIEVEMENTS } from '../utils/constants'
import { todayISO } from '../utils/dates'
import { round } from '../utils/units'
import { dailySeries, changeOver, averageOver, logStreak, bestStreak, findDuplicateDay } from '../utils/stats'

export default function Dashboard() {
  const { activeProfile: p, data, settings, actions } = useStore()
  const m = useMetrics()
  const g = useGoalInfo()
  const f = useFormatters()
  const loading = useSkeleton()
  const toast = useToast()
  const nav = useNavigate()
  const [sheet, setSheet] = useState(false)
  const [sw, setSw] = useState(false)
  const [q, setQ] = useState('')
  const [dup, setDup] = useState(null)
  if (loading) return <PageSkeleton />

  const w = data.weights
  const today = todayISO()
  const spark = dailySeries(w).slice(-14).map((d) => d.kg)
  const w7 = changeOver(w, 7)
  const dates = w.map((x) => x.date)
  const streak = logStreak(dates)
  const best = bestStreak(dates)
  const tape = MEASURE_FIELDS.filter((x) => m.tape[x.id] != null).slice(0, 4)
  const unlocked = ACHIEVEMENTS.filter((a) => data.achievements[a.id]).sort((a, b) => (data.achievements[a.id] < data.achievements[b.id] ? 1 : -1))

  const doQuick = (kg) => {
    const e = actions.addWeight({ date: today, kg: round(kg, 2), time: timeOfDayNow() })
    setQ('')
    toast.show({ title: 'Weight logged', message: f.fw(kg), tone: 'success', action: { label: 'Undo', onClick: () => actions.deleteWeight(e.id) } })
  }
  const submitQuick = () => {
    const kg = f.wIn(q)
    if (!(kg > 20 && kg < 500)) { toast.warn('Check the weight', 'Enter a realistic weight.'); return }
    if (findDuplicateDay(w, today)) setDup(kg)
    else doQuick(kg)
  }

  const R = {}
  R.quick = (i) => (
    <Card index={i}>
      <CardHead title="Quick log" icon={Scale} right={<span className="pill">{f.fd(today)}</span>} />
      <div className="quick-row">
        <NumberInput label="Weight today" suffix={f.wUnit} value={q} onChange={setQ} placeholder={m.kg ? String(f.wOut(m.kg)) : '0.0'} onKeyDown={(e) => { if (e.key === 'Enter') submitQuick() }} />
        <Button icon={Plus} onClick={submitQuick}>Log</Button>
      </div>
      <Button variant="ghost" size="sm" className="mt" onClick={() => setSheet(true)}>Add a note, mood or another date</Button>
    </Card>
  )
  R.weight = (i) => (
    <Card index={i}>
      <CardHead title="Current weight" icon={Scale} right={m.latest ? <span className="pill">{f.fd(m.latest.date)}</span> : null} />
      {m.latest ? (
        <div className="row between">
          <div>
            <CountUp className="hero-num" value={f.wOut(m.kg)} decimals={1} /><span className="hero-unit">{f.wUnit}</span>
            <div className="small muted mt">{w7 != null ? f.delta(w7) + ' in 7 days' : 'Log again to see change'}</div>
          </div>
          <Sparkline values={spark} width={110} height={44} />
        </div>
      ) : <EmptyState icon={Scale} title="No weigh-ins yet" text="Log your first weight to start tracking." actionLabel="Log weight" onAction={() => setSheet(true)} />}
    </Card>
  )
  R.bmi = (i) => (
    <Card index={i} onClick={() => nav('/bmi')}>
      <CardHead title="BMI" icon={Activity} right={m.cat ? <span className={'pill pill-' + m.cat.tone}>{m.cat.label}</span> : null} />
      {m.bmi != null ? (
        <>
          <CountUp className="hero-num" value={m.bmi} decimals={1} />
          <p className="small muted mt">{m.cat.note}</p>
        </>
      ) : <p className="muted small">Log a weight to see your BMI.</p>}
    </Card>
  )
  R.goal = (i) => (g ? (
    <Card index={i} onClick={() => nav('/goals')}>
      <CardHead title="Goal progress" icon={Target} />
      <div className="row">
        <Ring value={g.progress} size={96} stroke={10} tone={g.tone}><CountUp className="strong" value={g.progress * 100} decimals={0} suffix="%" /></Ring>
        <div className="grow">
          <div className="strong">Target {f.fw(g.goal.targetKg)}</div>
          <div className="small muted">{g.remaining == null ? '' : Math.abs(g.remaining) < 0.05 ? 'You are at target' : f.fw(Math.abs(g.remaining)) + ' to go'}</div>
          {g.assess.level !== 'ok' ? <div className="small tone-warning mt">Please review this goal.</div> : null}
        </div>
      </div>
    </Card>
  ) : (
    <Card index={i}>
      <CardHead title="Goal progress" icon={Target} />
      <p className="muted small">Set a target weight to track your progress.</p>
      <Button className="mt" size="sm" onClick={() => nav('/goals')}>Set a goal</Button>
    </Card>
  ))
  R.streak = (i) => (
    <Card index={i}>
      <CardHead title="Logging streak" icon={Flame} right={<span className="pill pill-gold">Best {best}</span>} />
      <CountUp className="hero-num" value={streak} decimals={0} /><span className="hero-unit">{streak === 1 ? 'day' : 'days'}</span>
      <p className="small muted mt">{streak ? 'Keep it going, one weigh-in a day.' : 'Log today to start a streak.'}</p>
    </Card>
  )
  R.averages = (i) => (
    <Card index={i}>
      <CardHead title="Averages and change" icon={TrendingUp} />
      <div className="stats-grid">
        <Stat label="7-day average" value={f.fw(averageOver(w, 7))} />
        <Stat label="30-day average" value={f.fw(averageOver(w, 30))} />
        <Stat label="Weekly change" value={f.delta(w7)} />
        <Stat label="Monthly change" value={f.delta(changeOver(w, 30))} />
      </div>
    </Card>
  )
  R.measurements = (i) => (
    <Card index={i} onClick={() => nav('/measurements')}>
      <CardHead title="Latest measurements" icon={Ruler} />
      {tape.length ? (
        <div className="stats-grid">{tape.map((x) => <Stat key={x.id} label={x.label} value={f.fl(m.tape[x.id])} />)}</div>
      ) : <p className="muted small">No tape measurements yet. Tap to add your first.</p>}
    </Card>
  )
  R.habits = (i) => <HabitsCard index={i} />
  R.achievements = (i) => (
    <Card index={i} onClick={() => nav('/goals')}>
      <CardHead title="Achievements" icon={Trophy} right={<span className="pill pill-gold">{unlocked.length}/{ACHIEVEMENTS.length}</span>} />
      {unlocked.length ? <div className="chips">{unlocked.slice(0, 3).map((a) => <span key={a.id} className="pill pill-gold">{a.title}</span>)}</div> : <p className="muted small">Log weights and measurements to unlock achievements.</p>}
    </Card>
  )

  const order = settings.widgets.filter((x) => x.visible && R[x.id])
  return (
    <>
      <PageHeader
        title={'Hello, ' + p.name}
        subtitle={f.fd(today)}
        right={<button type="button" className="icon-btn" aria-label="Profiles" onClick={() => setSw(true)}><Avatar id={p.avatar} size={36} /></button>}
      />
      {p.age < 18 ? <Notice tone="warning" title="Under 18" className="mt">BMI categories are for adults only. Ask a doctor about healthy weight for your age.</Notice> : null}
      <div className="stack">
        {order.length ? order.map((x, i) => <div key={x.id}>{R[x.id](i)}</div>) : (
          <Card><EmptyState icon={Target} title="All widgets are hidden" text="Choose which widgets to show in Settings." actionLabel="Open settings" onAction={() => nav('/settings')} /></Card>
        )}
      </div>
      <p className="small-note center mt-lg">Estimates only. Not medical advice.</p>
      <WeightSheet open={sheet} onClose={() => setSheet(false)} entry={null} />
      <ProfileSwitcher open={sw} onClose={() => setSw(false)} />
      <ConfirmDialog open={dup != null} onClose={() => setDup(null)} onConfirm={() => doQuick(dup)} title="Already logged today" message="You already have a weigh-in for today. Add another entry? Averages use the daily mean." confirmLabel="Add another" tone="primary" />
    </>
  )
}
