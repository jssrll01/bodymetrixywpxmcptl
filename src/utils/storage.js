import { STORAGE_PREFIX, STORAGE_LIMIT_BYTES } from './constants'
import { todayISO } from './dates'
import { initialState, normalizeState } from './normalize'

const key = (n) => STORAGE_PREFIX + n
const isQuota = (e) => !!e && (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED' || e.code === 22 || e.code === 1014)

export function storageAvailable() {
  try {
    const t = '__bm_test__'
    localStorage.setItem(t, '1')
    localStorage.removeItem(t)
    return true
  } catch { return false }
}
export function readJSON(name, fallback = null) {
  let raw = null
  try { raw = localStorage.getItem(key(name)) } catch { return { ok: false, value: fallback, corrupt: false } }
  if (raw == null) return { ok: true, value: fallback, corrupt: false }
  try { return { ok: true, value: JSON.parse(raw), corrupt: false } } catch { return { ok: false, value: fallback, corrupt: true } }
}
export function writeJSON(name, value) {
  try { localStorage.setItem(key(name), JSON.stringify(value)); return { ok: true } } catch (e) { return { ok: false, full: isQuota(e) } }
}
export function removeKey(name) { try { localStorage.removeItem(key(name)) } catch {} }

function ownKeys() {
  const out = []
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (k && k.indexOf(STORAGE_PREFIX) === 0) out.push(k)
    }
  } catch {}
  return out
}
export function usageInfo() {
  let used = 0
  try { ownKeys().forEach((k) => { used += (k.length + (localStorage.getItem(k) || '').length) * 2 }) } catch {}
  return { used, limit: STORAGE_LIMIT_BYTES, pct: Math.min(100, (used / STORAGE_LIMIT_BYTES) * 100) }
}
export function dumpRaw() {
  const out = {}
  ownKeys().forEach((k) => { try { out[k] = localStorage.getItem(k) } catch {} })
  return out
}
export function clearAll() { ownKeys().forEach((k) => { try { localStorage.removeItem(k) } catch {} }) }

export const loadPhotos = (id) => {
  const r = readJSON('photos:' + id, [])
  return Array.isArray(r.value) ? r.value.filter((p) => p && typeof p.id === 'string' && typeof p.dataUrl === 'string' && p.dataUrl.indexOf('data:image/') === 0) : []
}
export const savePhotos = (id, list) => writeJSON('photos:' + id, list)
export const removePhotos = (id) => removeKey('photos:' + id)

let lastBackup = null
export function maybeBackup(state) {
  const today = todayISO()
  if (lastBackup === null) {
    const b = readJSON('backup', null)
    lastBackup = b.value && b.value.date ? b.value.date : ''
  }
  if (lastBackup === today) return
  const r = writeJSON('backup', { date: today, state })
  if (r.ok) lastBackup = today
}
export function readBackup() {
  const b = readJSON('backup', null)
  return b.value && b.value.state ? { date: b.value.date, state: normalizeState(b.value.state) } : null
}
export function loadState() {
  if (!storageAvailable()) return { state: initialState(), notice: 'unavailable' }
  const main = readJSON('main', null)
  if (main.corrupt) {
    try {
      const raw = localStorage.getItem(key('main'))
      if (raw) localStorage.setItem(key('corrupt'), raw)
    } catch {}
    const bk = readBackup()
    if (bk) return { state: bk.state, notice: 'restored' }
    return { state: initialState(), notice: 'corrupt' }
  }
  if (!main.value) return { state: initialState(), notice: null }
  return { state: normalizeState(main.value), notice: null }
}
export function saveState(state) {
  const r = writeJSON('main', state)
  if (r.ok && state.settings && state.settings.dailyBackup) maybeBackup(state)
  return r
}
