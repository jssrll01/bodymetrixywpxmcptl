import { useEffect, useState } from 'react'
import { useStore } from '../store/StoreContext'
import { todayISO } from '../utils/dates'

const pad = (n) => String(n).padStart(2, '0')

export default function useReminders() {
  const { data, actions } = useStore()
  const [, setTick] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setTick((v) => v + 1), 30000)
    return () => clearInterval(t)
  }, [])
  const now = new Date()
  const hhmm = pad(now.getHours()) + ':' + pad(now.getMinutes())
  const today = todayISO()
  const list = data ? data.reminders : []
  const due = list.filter((r) => r.enabled && r.days.includes(now.getDay()) && r.time <= hhmm && (data.lastReminderShown[r.id] || '') !== today)
  return { due, markShown: (id) => actions.markReminderShown(id, today) }
}
