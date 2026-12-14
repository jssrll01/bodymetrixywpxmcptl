import { AVATARS, ACTIVITY_LEVELS, SEX_OPTIONS, DEFAULT_SETTINGS, DEFAULT_HABITS, WIDGETS, RANGES, SCHEMA_VERSION } from './constants'
import { isValidISO } from './dates'

const arr = (v) => (Array.isArray(v) ? v : [])
const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {})
const num = (v) => typeof v === 'number' && Number.isFinite(v)
const str = (v, max, fb = '') => (typeof v === 'string' ? v.slice(0, max) : fb)
const pick = (v, list, fb) => (list.includes(v) ? v : fb)

export const defaultWidgets = () => WIDGETS.map((w) => ({ id: w.id, visible: true }))
export const defaultSettings = () => ({ ...DEFAULT_SETTINGS, widgets: defaultWidgets() })
export const emptyProfileData = () => ({
  weights: [],
  measurements: [],
  customMeasures: [],
  goal: null,
  habits: DEFAULT_HABITS.map((h) => ({ ...h })),
  habitLog: {},
  reminders: [],
  achievements: {},
  lastReminderShown: {}
})
export const initialState = () => ({ v: SCHEMA_VERSION, profiles: [], activeId: null, data: {}, settings: defaultSettings() })

export const isWeightEntry = (w) => !!w && typeof w.id === 'string' && isValidISO(w.date) && num(w.kg) && w.kg > 20 && w.kg < 500
export const isMeasureEntry = (m) => !!m && typeof m.id === 'string' && isValidISO(m.date) && !!m.values && typeof m.values === 'object'

const cleanWeight = (w) => ({
  id: w.id, date: w.date, kg: w.kg,
  time: str(w.time, 20, 'morning'), mood: str(w.mood, 20, ''), note: str(w.note, 500, ''),
  createdAt: num(w.createdAt) ? w.createdAt : Date.now()
})
function cleanMeasure(m) {
  const values = {}
  Object.keys(m.values).forEach((k) => {
    const v = m.values[k]
    if (num(v) && v > 0 && v < 500) values[k] = v
  })
  return { id: m.id, date: m.date, values, note: str(m.note, 500, ''), createdAt: num(m.createdAt) ? m.createdAt : Date.now() }
}
function cleanProfile(p) {
  return {
    id: p.id,
    name: str(p.name, 40, 'Me').trim() || 'Me',
    avatar: pick(p.avatar, AVATARS, 'user'),
    age: num(p.age) ? Math.min(110, Math.max(5, Math.round(p.age))) : 30,
    sex: pick(p.sex, SEX_OPTIONS.map((s) => s.id), 'other'),
    heightCm: num(p.heightCm) ? Math.min(250, Math.max(80, p.heightCm)) : 170,
    activity: pick(p.activity, ACTIVITY_LEVELS.map((a) => a.id), 'light'),
    createdAt: num(p.createdAt) ? p.createdAt : Date.now()
  }
}
function cleanGoal(g) {
  if (!g || typeof g !== 'object' || !num(g.targetKg) || g.targetKg < 20 || g.targetKg > 500) return null
  const mg = {}
  const src = obj(g.measureGoals)
  Object.keys(src).forEach((k) => { if (num(src[k]) && src[k] > 0) mg[k] = src[k] })
  return {
    targetKg: g.targetKg,
    targetDate: isValidISO(g.targetDate) ? g.targetDate : '',
    startKg: num(g.startKg) ? g.startKg : null,
    startDate: isValidISO(g.startDate) ? g.startDate : '',
    measureGoals: mg
  }
}
function normalizeData(d) {
  const src = obj(d)
  const base = emptyProfileData()
  const log = {}
  const rawLog = obj(src.habitLog)
  Object.keys(rawLog).forEach((k) => { if (isValidISO(k) && Array.isArray(rawLog[k])) log[k] = rawLog[k].filter((x) => typeof x === 'string') })
  const ach = {}
  const rawAch = obj(src.achievements)
  Object.keys(rawAch).forEach((k) => { if (isValidISO(rawAch[k])) ach[k] = rawAch[k] })
  return {
    weights: arr(src.weights).filter(isWeightEntry).map(cleanWeight),
    measurements: arr(src.measurements).filter(isMeasureEntry).map(cleanMeasure),
    customMeasures: arr(src.customMeasures).filter((c) => c && typeof c.id === 'string').map((c) => ({ id: c.id, label: str(c.label, 30, 'Custom') })),
    goal: cleanGoal(src.goal),
    habits: Array.isArray(src.habits) ? src.habits.filter((h) => h && typeof h.id === 'string').map((h) => ({ id: h.id, label: str(h.label, 60, 'Habit') })) : base.habits,
    habitLog: log,
    reminders: arr(src.reminders)
      .filter((r) => r && typeof r.id === 'string' && /^\d{2}:\d{2}$/.test(r.time))
      .map((r) => ({ id: r.id, label: str(r.label, 60, 'Reminder'), time: r.time, days: arr(r.days).filter((n) => Number.isInteger(n) && n >= 0 && n <= 6), enabled: r.enabled !== false })),
    achievements: ach,
    lastReminderShown: obj(src.lastReminderShown)
  }
}
export function normalizeSettings(s) {
  const src = obj(s)
  const d = DEFAULT_SETTINGS
  const known = WIDGETS.map((w) => w.id)
  const seen = new Set()
  const widgets = []
  arr(src.widgets).forEach((w) => {
    if (w && known.includes(w.id) && !seen.has(w.id)) { seen.add(w.id); widgets.push({ id: w.id, visible: w.visible !== false }) }
  })
  known.forEach((id) => { if (!seen.has(id)) widgets.push({ id, visible: true }) })
  return {
    units: pick(src.units, ['metric', 'imperial'], d.units),
    dateFormat: pick(src.dateFormat, ['DMY', 'MDY', 'ISO'], d.dateFormat),
    weekStart: src.weekStart === 0 || src.weekStart === 1 ? src.weekStart : d.weekStart,
    fontSize: pick(src.fontSize, ['sm', 'md', 'lg'], d.fontSize),
    density: pick(src.density, ['comfortable', 'compact'], d.density),
    corners: pick(src.corners, ['rounded', 'soft', 'sharp'], d.corners),
    animation: pick(src.animation, ['full', 'reduced', 'off'], d.animation),
    chartRange: pick(src.chartRange, RANGES.map((r) => r.id), d.chartRange),
    haptics: src.haptics !== false,
    dailyBackup: src.dailyBackup !== false,
    widgets
  }
}
export function normalizeState(raw) {
  const src = obj(raw)
  const ids = new Set()
  const profiles = []
  arr(src.profiles).forEach((p) => {
    if (p && typeof p.id === 'string' && !ids.has(p.id)) { ids.add(p.id); profiles.push(cleanProfile(p)) }
  })
  const data = {}
  const rawData = obj(src.data)
  profiles.forEach((p) => { data[p.id] = normalizeData(rawData[p.id]) })
  const activeId = profiles.some((p) => p.id === src.activeId) ? src.activeId : profiles.length ? profiles[0].id : null
  return { v: SCHEMA_VERSION, profiles, activeId, data, settings: normalizeSettings(src.settings) }
}
