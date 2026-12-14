import { useEffect } from 'react'
import { useStore } from '../../store/StoreContext'
import { useToast } from '../ui/Toast'
import useGoalInfo from '../../hooks/useGoalInfo'
import { evaluateAchievements } from '../../utils/achievements'
import { ACHIEVEMENTS } from '../../utils/constants'
import { todayISO } from '../../utils/dates'

export default function AchievementHost() {
  const { activeProfile, data, actions } = useStore()
  const g = useGoalInfo()
  const toast = useToast()
  useEffect(() => {
    if (!data || !activeProfile) return
    let ids = evaluateAchievements({ weights: data.weights, measurements: data.measurements, photoCount: 0, goal: data.goal, profile: activeProfile })
    if (g && g.assess.level !== 'ok') ids = ids.filter((id) => !['goal_set', 'halfway', 'goal_reached'].includes(id))
    const fresh = ids.filter((id) => !data.achievements[id])
    if (!fresh.length) return
    actions.unlockAchievements(fresh, todayISO())
    const a = ACHIEVEMENTS.find((x) => x.id === fresh[fresh.length - 1])
    if (a) toast.show({ title: 'Achievement unlocked', message: a.title + (fresh.length > 1 ? ' and ' + (fresh.length - 1) + ' more' : ''), tone: 'success' })
  }, [data, activeProfile, g])
  return null
}
