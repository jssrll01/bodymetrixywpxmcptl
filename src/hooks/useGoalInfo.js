import { useMemo } from 'react'
import { useStore } from '../store/StoreContext'
import { firstEntry, latestEntry } from '../utils/stats'
import { assessGoal, goalProgress, projectCompletion } from '../utils/health'

export default function useGoalInfo() {
  const { activeProfile: p, data } = useStore()
  return useMemo(() => {
    const goal = data ? data.goal : null
    if (!goal || !p) return null
    const first = firstEntry(data.weights)
    const cur = latestEntry(data.weights)
    const startKg = goal.startKg != null ? goal.startKg : first ? first.kg : null
    const currentKg = cur ? cur.kg : startKg
    const progress = goalProgress({ startKg, currentKg, targetKg: goal.targetKg })
    const assess = assessGoal({ currentKg: startKg != null ? startKg : currentKg, targetKg: goal.targetKg, heightCm: p.heightCm, age: p.age, targetDate: goal.targetDate, from: goal.startDate || undefined })
    const tone = assess.level !== 'ok' ? 'warning' : progress >= 1 ? 'gold' : 'accent'
    return { goal, startKg, currentKg, progress, assess, tone, remaining: currentKg != null ? goal.targetKg - currentKg : null, projection: projectCompletion(data.weights, goal) }
  }, [p, data])
}
