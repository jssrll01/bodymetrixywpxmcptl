import { addDays, diffDays, dayMs, startOfWeek, todayISO } from './dates'
import { RANGES } from './constants'

export const avg = (a) => (a.length ? a.reduce((s, v) => s + v, 0) / a.length : null)
export const sortAsc = (list) =>
  [...list].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : (a.createdAt || 0) - (b.createdAt || 0)))
export const sortDesc = (list) => sortAsc(list).reverse()
export const latestEntry = (list) => { const s = sortAsc(list); return s.length ? s[s.length - 1] : null }
export const firstEntry = (list) => { const s = sortAsc(list); return s.length ? s[0] : null }

export function dailySeries(list) {
  const map = {}
  list.forEach((w) => { (map[w.date] = map[w.date] || []).push(w.kg) })
  return Object.keys(map).sort().map((date) => ({ date, kg: avg(map[date]) }))
}
export function averageOver(list, days, ref = todayISO()) {
  const from = addDays(ref, -(days - 1))
  return avg(list.filter((w) => w.date >= from && w.date <= ref).map((w) => w.kg))
}
export function changeOver(list, days) {
  const s = sortAsc(list)
  if (s.length < 2) return null
  const last = s[s.length - 1]
  const cutoff = addDays(last.date, -days)
  let base = null
  s.forEach((w) => { if (w.date <= cutoff) base = w })
  return base ? last.kg - base.kg : null
}
export function highLow(list) {
  if (!list.length) return null
  let high = list[0], low = list[0]
  list.forEach((w) => { if (w.kg > high.kg) high = w; if (w.kg < low.kg) low = w })
  return { high, low }
}
export function movingAverage(points, windowDays = 7) {
  const win = windowDays * 86400000
  return points.map((p) => {
    const vals = points.filter((q) => q.x <= p.x && q.x > p.x - win).map((q) => q.y)
    return { x: p.x, y: avg(vals) }
  })
}
export function filterRange(items, rangeId, ref = todayISO()) {
  const r = RANGES.find((x) => x.id === rangeId)
  if (!r || !r.days) return items
  const from = addDays(ref, -(r.days - 1))
  return items.filter((i) => i.date >= from)
}
export function bestStreak(dates) {
  const u = [...new Set(dates)].sort()
  let best = 0, run = 0, prev = null
  u.forEach((d) => {
    run = prev && diffDays(prev, d) === 1 ? run + 1 : 1
    if (run > best) best = run
    prev = d
  })
  return best
}
export function logStreak(dates, ref = todayISO()) {
  const set = new Set(dates)
  let cur = set.has(ref) ? ref : addDays(ref, -1)
  let n = 0
  while (set.has(cur)) { n++; cur = addDays(cur, -1) }
  return n
}
export function summarizeBy(list, mode = 'week', weekStart = 1) {
  const groups = {}
  dailySeries(list).forEach((d) => {
    const key = mode === 'week' ? startOfWeek(d.date, weekStart) : d.date.slice(0, 7)
    ;(groups[key] = groups[key] || []).push(d)
  })
  return Object.keys(groups).sort().map((key) => {
    const g = groups[key]
    const v = g.map((x) => x.kg)
    return { key, count: g.length, avg: avg(v), min: Math.min(...v), max: Math.max(...v), first: g[0].kg, last: g[g.length - 1].kg, change: g[g.length - 1].kg - g[0].kg }
  })
}
export function linearRegression(points) {
  const n = points.length
  if (n < 2) return { slope: 0, intercept: n ? points[0].y : 0 }
  let sx = 0, sy = 0, sxy = 0, sxx = 0
  points.forEach((p) => { sx += p.x; sy += p.y; sxy += p.x * p.y; sxx += p.x * p.x })
  const den = n * sxx - sx * sx
  if (!den) return { slope: 0, intercept: sy / n }
  const slope = (n * sxy - sx * sy) / den
  return { slope, intercept: (sy - slope * sx) / n }
}
export const findDuplicateDay = (list, date, excludeId) => list.find((w) => w.date === date && w.id !== excludeId) || null
export const toXY = (series) => series.map((d) => ({ x: dayMs(d.date), y: d.kg, date: d.date }))
