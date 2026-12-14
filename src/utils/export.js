import { APP_NAME, SCHEMA_VERSION, MEASURE_FIELDS, TIMES_OF_DAY, MOODS } from './constants'
import { normalizeState } from './normalize'
import { sortAsc } from './stats'
import { weightToDisplay, lengthToDisplay, weightUnit, lengthUnit } from './units'

const esc = (v) => {
  const s = v == null ? '' : String(v)
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s
}
const toCSV = (rows) => rows.map((r) => r.map(esc).join(',')).join('\n')

export function weightsCSV(weights, units) {
  const head = ['date', 'weight_' + weightUnit(units), 'time_of_day', 'mood', 'note']
  const lab = (list, id) => { const f = list.find((x) => x.id === id); return f ? f.label : '' }
  const rows = sortAsc(weights).map((w) => [w.date, weightToDisplay(w.kg, units), lab(TIMES_OF_DAY, w.time), lab(MOODS, w.mood), w.note])
  return toCSV([head, ...rows])
}
export function measurementsCSV(measurements, customMeasures, units) {
  const fields = [...MEASURE_FIELDS, ...customMeasures]
  const head = ['date', ...fields.map((f) => f.label + '_' + lengthUnit(units)), 'note']
  const rows = sortAsc(measurements).map((m) => [m.date, ...fields.map((f) => (m.values[f.id] != null ? lengthToDisplay(m.values[f.id], units) : '')), m.note])
  return toCSV([head, ...rows])
}
export function downloadText(filename, text, mime = 'text/plain') {
  const blob = new Blob([text], { type: mime + ';charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1500)
}
export function buildExport(state, photos) {
  return {
    app: APP_NAME,
    version: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    state: { profiles: state.profiles, activeId: state.activeId, data: state.data, settings: state.settings },
    photos: photos || {}
  }
}
function cleanPhotos(photos, ids) {
  const out = {}
  if (!photos || typeof photos !== 'object') return out
  Object.keys(photos).forEach((pid) => {
    if (!ids.includes(pid) || !Array.isArray(photos[pid])) return
    out[pid] = photos[pid]
      .filter((p) => p && typeof p.id === 'string' && typeof p.dataUrl === 'string' && p.dataUrl.indexOf('data:image/') === 0)
      .map((p) => ({ id: p.id, date: p.date, dataUrl: p.dataUrl, note: typeof p.note === 'string' ? p.note.slice(0, 300) : '', weightKg: Number.isFinite(p.weightKg) ? p.weightKg : null, createdAt: p.createdAt || Date.now() }))
  })
  return out
}
export function validateImport(text) {
  let json
  try { json = JSON.parse(text) } catch { return { ok: false, error: 'This file is not valid JSON.' } }
  if (!json || json.app !== APP_NAME || !json.state) return { ok: false, error: 'This does not look like a BODYMETRIX export.' }
  if (typeof json.version !== 'number' || json.version > SCHEMA_VERSION) return { ok: false, error: 'This export was made by a newer version of the app.' }
  if (!Array.isArray(json.state.profiles) || !json.state.profiles.length) return { ok: false, error: 'No profiles were found in this file.' }
  const state = normalizeState(json.state)
  if (!state.profiles.length) return { ok: false, error: 'No valid profiles were found in this file.' }
  let weights = 0, measurements = 0
  state.profiles.forEach((p) => { weights += state.data[p.id].weights.length; measurements += state.data[p.id].measurements.length })
  return { ok: true, state, photos: cleanPhotos(json.photos, state.profiles.map((p) => p.id)), summary: { profiles: state.profiles.length, weights, measurements } }
}
