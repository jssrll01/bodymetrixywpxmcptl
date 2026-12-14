import { useEffect } from 'react'
import useReminders from '../../hooks/useReminders'
import { useToast } from '../ui/Toast'

export default function ReminderHost() {
  const { due, markShown } = useReminders()
  const toast = useToast()
  const key = due.map((r) => r.id).join('|')
  useEffect(() => {
    due.forEach((r) => {
      toast.show({ title: 'Reminder', message: r.label, tone: 'info', duration: 9000 })
      markShown(r.id)
    })
  }, [key])
  return null
}
