const pad = (n) => String(n).padStart(2, '0')
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const MS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const todayISO = () => toISO(new Date())
export const parseISO = (iso) => {
  const [y, m, d] = String(iso).split('-').map(Number)
  return new Date(y, (m || 1) - 1, d || 1)
}
export const isValidISO = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && toISO(parseISO(s)) === s
export const addDays = (iso, n) => {
  const d = parseISO(iso)
  d.setDate(d.getDate() + n)
  return toISO(d)
}
export const diffDays = (a, b) => Math.round((parseISO(b).getTime() - parseISO(a).getTime()) / 86400000)
export const dayMs = (iso) => parseISO(iso).getTime()
export const startOfWeek = (iso, weekStart = 1) => {
  const d = parseISO(iso)
  return addDays(iso, -((d.getDay() - weekStart + 7) % 7))
}
export const monthLabel = (y, m) => `${MONTHS[m]} ${y}`
export const weekdayName = (iso) => DAYS[parseISO(iso).getDay()]
export const weekdayLabels = (weekStart = 1) => {
  const base = ['S', 'M', 'T', 'W', 'T', 'F', 'S']
  return base.map((_, i) => base[(i + weekStart) % 7])
}
export function formatDate(iso, fmt = 'DMY') {
  if (!isValidISO(iso)) return ''
  const d = parseISO(iso)
  if (fmt === 'ISO') return iso
  if (fmt === 'MDY') return `${MS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`
  return `${d.getDate()} ${MS[d.getMonth()]} ${d.getFullYear()}`
}
export function formatShort(iso, fmt = 'DMY') {
  if (!isValidISO(iso)) return ''
  const d = parseISO(iso)
  if (fmt === 'ISO') return `${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  if (fmt === 'MDY') return `${MS[d.getMonth()]} ${d.getDate()}`
  return `${d.getDate()} ${MS[d.getMonth()]}`
}
export function monthMatrix(year, month, weekStart = 1) {
  const first = new Date(year, month, 1)
  const offset = (first.getDay() - weekStart + 7) % 7
  const weeks = []
  for (let w = 0; w < 6; w++) {
    const row = []
    for (let i = 0; i < 7; i++) {
      const d = new Date(year, month, 1 - offset + w * 7 + i)
      row.push({ iso: toISO(d), day: d.getDate(), inMonth: d.getMonth() === month })
    }
    weeks.push(row)
  }
  return weeks
}
