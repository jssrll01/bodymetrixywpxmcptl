import { bestStreak, latestEntry } from './stats'
import { assessGoal, goalProgress } from './health'

export function evaluateAchievements({ weights, measurements, photoCount, goal, profile }) {
  const ids = []
  const n = weights.length
  const best = bestStreak(weights.map((w) => w.date))
  if (n >= 1) ids.push('first_log')
  if (n >= 10) ids.push('logs_10')
  if (n >= 50) ids.push('logs_50')
  if (best >= 3) ids.push('streak_3')
  if (best >= 7) ids.push('streak_7')
  if (best >= 30) ids.push('streak_30')
  if (measurements.length >= 1) ids.push('first_measure')
  if (photoCount >= 1) ids.push('first_photo')
  if (goal && Number.isFinite(goal.targetKg)) {
    ids.push('goal_set')
    const cur = latestEntry(weights)
    if (cur && goal.startKg != null && profile) {
      const a = assessGoal({ currentKg: goal.startKg, targetKg: goal.targetKg, heightCm: profile.heightCm, age: profile.age, targetDate: goal.targetDate, from: goal.startDate || undefined })
      if (a.level === 'ok') {
        const p = goalProgress({ startKg: goal.startKg, currentKg: cur.kg, targetKg: goal.targetKg })
        if (p >= 0.5) ids.push('halfway')
        if (p >= 1) ids.push('goal_reached')
      }
    }
  }
  return ids
}
