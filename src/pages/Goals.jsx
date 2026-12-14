import { useMemo, useState } from 'react'
import { Target, Pencil, Flame, Trophy, Lock, Check, Trash2, Award } from 'lucide-react'
import PageHeader from '../components/layout/PageHeader'
import GoalSheet from '../components/goals/GoalSheet'
import HabitsCard from '../components/goals/HabitsCard'
import RemindersCard from '../components/goals/RemindersCard'
import Card, { CardHead } from '../components/ui/Card'
import Button from '../components/ui/Button'
import Ring from '../components/ui/Ring'
import CountUp from '../components/ui/CountUp'
import Notice from '../components/ui/Notice'
import Stat from '../components/ui/Stat'
import EmptyState from '../components/ui/EmptyState'
import { PageSkeleton } from '../components/ui/Skeleton'
import { ConfirmDialog } from '../components/ui/Dialog'
import { useStore } from '../store/StoreContext'
import useGoalInfo from '../hooks/useGoalInfo'
import useFormatters from '../hooks/useFormatters'
import useSkeleton from '../hooks/useSkeleton'
import { ACHIEVEMENTS, MEASURE_FIELDS } from '../utils/constants'
import { diffDays, todayISO } from '../utils/dates'
import { bestStreak, logStreak, sortAsc } from '../utils/stats'

export default function Goals() {
  const { data, actions } = useStore()
  const g = useGoalInfo()
  const f = useFormatters()
  const loading = useSkeleton()
  const [sheet, setSheet] = useState(false)
  const [rm, setRm] = useState(false)
  const asc = useMemo(() => sortAsc(data.measurements), [data.measurements])
  if (loading) return <PageSkeleton />

  const dates = data.weights.map((w) => w.date)
  const streak = logStreak(dates)
  const best = bestStreak(dates)
  const fields = [...MEASURE_FIELDS, ...data.customMeasures]
  const safe = g && g.assess.level === 'ok'
  const proj = g ? g.projection : null
  let projText = 'Log weights regularly for two weeks to see a projection.'
  if (proj) {
    if (proj.reached) projText = 'You are at your target weight.'
    else if (!proj.date) projText = 'Your recent trend is not heading toward the goal yet.'
    else projText = 'At your recent pace (' + f.delta(proj.perWeek) + ' per week) you could reach it around ' + f.fd(proj.date) + '. This is only an estimate.'
  }
  const miles = g && g.startKg != null && Math.abs(g.goal.targetKg - g.startKg) >= 0.05 ? [0.25, 0.5, 0.75, 1].map((q) => ({ q, kg: g.startKg + (g.goal.targetKg - g.startKg) * q, done: g.progress >= q })) : []
  const mgRows = g ? Object.keys(g.goal.measureGoals || {}).map((id) => {
    const fl = fields.find((x) => x.id === id)
    if (!fl) return null
    const pts = asc.filter((e) => e.values[id] != null)
    const start = pts.length ? pts[0].values[id] : null
    const cur = pts.length ? pts[pts.length - 1].values[id] : null
    const tot = g.goal.measureGoals[id] - start
    const pr = start == null || Math.abs(tot) < 0.05 ? 0 : Math.max(0, Math.min(1, (cur - start) / tot))
    return { id, label: fl.label, cur, target: g.goal.measureGoals[id], pr }
  }).filter(Boolean) : []

  return (
    <>
      <PageHeader title="Goals" subtitle="Targets, habits and achievements" />
      <div className="stack">
        {g ? (
          <Card index={0}>
            <CardHead title="Target weight" icon={Target} right={<button type="button" className="icon-btn sm" aria-label="Edit goal" onClick={() => setSheet(true)}><Pencil size={16} /></button>} />
            <div className="goal-top">
              <Ring value={g.progress} size={124} stroke={12} tone={g.tone}><CountUp className="ring-num" value={g.progress * 100} decimals={0} suffix="%" /></Ring>
              <div className="grow col">
                <Stat label="Target" value={f.fw(g.goal.targetKg)} />
                <span className="small muted">{g.currentKg != null ? 'Now ' + f.fw(g.currentKg) : 'No weigh-ins yet'}</span>
                <span className="small muted">{g.remaining == null ? '' : Math.abs(g.remaining) < 0.05 ? 'At target' : f.fw(Math.abs(g.remaining)) + ' to go'}</span>
              </div>
            </div>
            {g.goal.targetDate ? <p className="small muted mt">Target date {f.fd(g.goal.targetDate)} ({Math.max(0, diffDays(todayISO(), g.goal.targetDate))} days left){g.assess.weeklyKg != null ? ', needs about ' + f.delta(g.assess.weeklyKg) + ' per week' : ''}.</p> : null}
            <p className="small muted mt">{projText}</p>
            {g.assess.reasons.length ? (
              <Notice tone={g.assess.level === 'unsafe' ? 'danger' : 'warning'} title="Please review this goal" className="mt">
                {g.assess.reasons.map((r, i) => <p key={i}>{r}</p>)}
                <p>This is not medical advice. A doctor can help set a goal that suits you.</p>
              </Notice>
            ) : null}
            {g.progress >= 1 && safe ? <Notice tone="gold" title="Goal reached" className="mt">Well done. Consider setting a maintenance goal next.</Notice> : null}
          </Card>
        ) : (
          <Card><EmptyState icon={Target} title="No goal yet" text="Set a target weight and an optional date. We will check it is realistic and safe." actionLabel="Set a goal" onAction={() => setSheet(true)} /></Card>
        )}
        {miles.length ? (
          <Card index={1}>
            <CardHead title="Milestones" icon={Award} />
            {miles.map((x) => (
              <div key={x.q} className={'ms-row' + (x.done ? ' on' : '') + (x.q === 1 && safe ? ' gold' : '')}>
                <span className="ms-icon ms-ico">{x.done ? <Check size={16} /> : null}</span>
                <span className="grow"><span className="strong">{Math.round(x.q * 100)}%</span> <span className="muted">at {f.fw(x.kg)}</span></span>
              </div>
            ))}
          </Card>
        ) : null}
        {mgRows.length ? (
          <Card index={2}>
            <CardHead title="Measurement goals" icon={Target} />
            {mgRows.map((r) => (
              <div key={r.id} className="mt">
                <div className="row between small"><span className="strong">{r.label}</span><span className="muted">{r.cur != null ? f.fl(r.cur) : '--'} to {f.fl(r.target)}</span></div>
                <div className="meter mt"><i style={{ width: r.pr * 100 + '%' }} /></div>
              </div>
            ))}
          </Card>
        ) : null}
        <Card index={3}>
          <CardHead title="Logging streak" icon={Flame} />
          <div className="stats-grid">
            <Stat label="Current streak" value={streak + (streak === 1 ? ' day' : ' days')} />
            <Stat label="Best streak" value={best + (best === 1 ? ' day' : ' days')} />
            <Stat label="Total weigh-ins" value={String(data.weights.length)} />
          </div>
        </Card>
        <HabitsCard index={4} manage />
        <RemindersCard index={5} />
        <Card index={6}>
          <CardHead title="Achievements" icon={Trophy} right={<span className="pill pill-gold">{ACHIEVEMENTS.filter((a) => data.achievements[a.id]).length}/{ACHIEVEMENTS.length}</span>} />
          {ACHIEVEMENTS.map((a) => {
            const on = data.achievements[a.id]
            return (
              <div key={a.id} className={'ach ' + (on ? 'on' : 'off')}>
                <span className="ach-ico">{on ? <Trophy size={18} /> : <Lock size={16} />}</span>
                <span className="grow"><span className="strong">{a.title}</span><span className="small muted" style={{ display: 'block' }}>{on ? 'Unlocked ' + f.fd(on) : a.desc}</span></span>
              </div>
            )
          })}
        </Card>
        {g ? <Button variant="danger" icon={Trash2} onClick={() => setRm(true)}>Remove goal</Button> : null}
      </div>
      <GoalSheet open={sheet} onClose={() => setSheet(false)} />
      <ConfirmDialog open={rm} onClose={() => setRm(false)} onConfirm={() => actions.clearGoal()} title="Remove goal" message="This removes your target weight and measurement goals. Your logs stay." confirmLabel="Remove" />
    </>
  )
}
