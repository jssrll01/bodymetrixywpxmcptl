import { createContext, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { initialState, normalizeState, emptyProfileData } from '../utils/normalize'
import { loadState, saveState, removePhotos, clearAll } from '../utils/storage'
import { applySettingsToDOM } from '../utils/applySettings'
import { setHapticsEnabled } from '../utils/haptics'
import { uid } from '../utils/id'

const Ctx = createContext(null)

function withData(state, id, fn) {
  const cur = state.data[id]
  if (!cur) return state
  return { ...state, data: { ...state.data, [id]: fn(cur) } }
}
const upsert = (list, item) => [...list.filter((x) => x.id !== item.id), item]

function reducer(state, a) {
  const id = state.activeId
  switch (a.type) {
    case 'profile/add':
      return { ...state, profiles: [...state.profiles, a.profile], data: { ...state.data, [a.profile.id]: emptyProfileData() }, activeId: a.profile.id }
    case 'profile/update':
      return { ...state, profiles: state.profiles.map((p) => (p.id === a.id ? { ...p, ...a.patch } : p)) }
    case 'profile/delete': {
      const profiles = state.profiles.filter((p) => p.id !== a.id)
      const data = { ...state.data }
      delete data[a.id]
      return { ...state, profiles, data, activeId: state.activeId === a.id ? (profiles[0] ? profiles[0].id : null) : state.activeId }
    }
    case 'profile/switch':
      return state.data[a.id] ? { ...state, activeId: a.id } : state
    case 'weight/add':
    case 'weight/restore':
      return withData(state, id, (d) => ({ ...d, weights: upsert(d.weights, a.entry) }))
    case 'weight/update':
      return withData(state, id, (d) => ({ ...d, weights: d.weights.map((w) => (w.id === a.id ? { ...w, ...a.patch } : w)) }))
    case 'weight/delete':
      return withData(state, id, (d) => ({ ...d, weights: d.weights.filter((w) => w.id !== a.id) }))
    case 'measure/add':
    case 'measure/restore':
      return withData(state, id, (d) => ({ ...d, measurements: upsert(d.measurements, a.entry) }))
    case 'measure/update':
      return withData(state, id, (d) => ({ ...d, measurements: d.measurements.map((m) => (m.id === a.id ? { ...m, ...a.patch } : m)) }))
    case 'measure/delete':
      return withData(state, id, (d) => ({ ...d, measurements: d.measurements.filter((m) => m.id !== a.id) }))
    case 'custom/add':
      return withData(state, id, (d) => ({ ...d, customMeasures: [...d.customMeasures, a.measure] }))
    case 'custom/delete':
      return withData(state, id, (d) => ({ ...d, customMeasures: d.customMeasures.filter((c) => c.id !== a.id) }))
    case 'goal/set':
      return withData(state, id, (d) => ({ ...d, goal: a.goal }))
    case 'habit/add':
      return withData(state, id, (d) => ({ ...d, habits: [...d.habits, a.habit] }))
    case 'habit/delete':
      return withData(state, id, (d) => ({ ...d, habits: d.habits.filter((h) => h.id !== a.id) }))
    case 'habit/toggle':
      return withData(state, id, (d) => {
        const list = d.habitLog[a.date] || []
        const next = list.includes(a.habitId) ? list.filter((x) => x !== a.habitId) : [...list, a.habitId]
        const log = { ...d.habitLog }
        if (next.length) log[a.date] = next
        else delete log[a.date]
        return { ...d, habitLog: log }
      })
    case 'reminder/add':
      return withData(state, id, (d) => ({ ...d, reminders: [...d.reminders, a.reminder] }))
    case 'reminder/update':
      return withData(state, id, (d) => ({ ...d, reminders: d.reminders.map((r) => (r.id === a.id ? { ...r, ...a.patch } : r)) }))
    case 'reminder/delete':
      return withData(state, id, (d) => ({ ...d, reminders: d.reminders.filter((r) => r.id !== a.id) }))
    case 'reminder/shown':
      return withData(state, id, (d) => ({ ...d, lastReminderShown: { ...d.lastReminderShown, [a.id]: a.date } }))
    case 'ach/unlock':
      return withData(state, id, (d) => {
        const next = { ...d.achievements }
        a.ids.forEach((x) => { if (!next[x]) next[x] = a.date })
        return { ...d, achievements: next }
      })
    case 'settings/update':
      return { ...state, settings: { ...state.settings, ...a.patch } }
    case 'import':
      return normalizeState(a.state)
    case 'reset':
      return initialState()
    default:
      return state
  }
}

export function StoreProvider({ children }) {
  const [boot] = useState(() => {
    const b = loadState()
    applySettingsToDOM(b.state.settings)
    setHapticsEnabled(b.state.settings.haptics)
    return b
  })
  const [state, dispatch] = useReducer(reducer, boot.state)
  const [saveError, setSaveError] = useState(null)
  const [notice, setNotice] = useState(boot.notice)
  const latest = useRef(state)
  latest.current = state

  useEffect(() => {
    applySettingsToDOM(state.settings)
    setHapticsEnabled(state.settings.haptics)
  }, [state.settings])

  useEffect(() => {
    const t = setTimeout(() => {
      const r = saveState(latest.current)
      setSaveError(r.ok ? null : r.full ? 'full' : 'error')
    }, 250)
    return () => clearTimeout(t)
  }, [state])

  useEffect(() => {
    const flush = () => { saveState(latest.current) }
    const onVis = () => { if (document.visibilityState === 'hidden') flush() }
    window.addEventListener('pagehide', flush)
    document.addEventListener('visibilitychange', onVis)
    return () => {
      window.removeEventListener('pagehide', flush)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [])

  const actions = useMemo(() => ({
    addProfile(input) {
      const profile = { id: uid(), name: 'Me', avatar: 'user', age: 30, sex: 'other', heightCm: 170, activity: 'light', createdAt: Date.now(), ...input }
      dispatch({ type: 'profile/add', profile })
      return profile
    },
    updateProfile: (id, patch) => dispatch({ type: 'profile/update', id, patch }),
    deleteProfile(id) { dispatch({ type: 'profile/delete', id }); removePhotos(id) },
    switchProfile: (id) => dispatch({ type: 'profile/switch', id }),
    addWeight({ date, kg, time, mood, note }) {
      const entry = { id: uid(), date, kg, time: time || 'morning', mood: mood || '', note: note || '', createdAt: Date.now() }
      dispatch({ type: 'weight/add', entry })
      return entry
    },
    updateWeight: (id, patch) => dispatch({ type: 'weight/update', id, patch }),
    deleteWeight: (id) => dispatch({ type: 'weight/delete', id }),
    restoreWeight: (entry) => dispatch({ type: 'weight/restore', entry }),
    addMeasurement({ date, values, note }) {
      const entry = { id: uid(), date, values, note: note || '', createdAt: Date.now() }
      dispatch({ type: 'measure/add', entry })
      return entry
    },
    updateMeasurement: (id, patch) => dispatch({ type: 'measure/update', id, patch }),
    deleteMeasurement: (id) => dispatch({ type: 'measure/delete', id }),
    restoreMeasurement: (entry) => dispatch({ type: 'measure/restore', entry }),
    addCustomMeasure(label) {
      const measure = { id: 'c-' + uid(), label: String(label).slice(0, 30) }
      dispatch({ type: 'custom/add', measure })
      return measure
    },
    deleteCustomMeasure: (id) => dispatch({ type: 'custom/delete', id }),
    setGoal: (goal) => dispatch({ type: 'goal/set', goal }),
    clearGoal: () => dispatch({ type: 'goal/set', goal: null }),
    addHabit(label) {
      const habit = { id: 'h-' + uid(), label: String(label).slice(0, 60) }
      dispatch({ type: 'habit/add', habit })
      return habit
    },
    deleteHabit: (id) => dispatch({ type: 'habit/delete', id }),
    toggleHabit: (date, habitId) => dispatch({ type: 'habit/toggle', date, habitId }),
    addReminder({ label, time, days }) {
      const reminder = { id: uid(), label, time, days, enabled: true }
      dispatch({ type: 'reminder/add', reminder })
      return reminder
    },
    updateReminder: (id, patch) => dispatch({ type: 'reminder/update', id, patch }),
    deleteReminder: (id) => dispatch({ type: 'reminder/delete', id }),
    markReminderShown: (id, date) => dispatch({ type: 'reminder/shown', id, date }),
    unlockAchievements: (ids, date) => dispatch({ type: 'ach/unlock', ids, date }),
    updateSettings: (patch) => dispatch({ type: 'settings/update', patch }),
    setWidgets: (widgets) => dispatch({ type: 'settings/update', patch: { widgets } }),
    importState: (next) => dispatch({ type: 'import', state: next }),
    resetAll() { clearAll(); dispatch({ type: 'reset' }) }
  }), [])

  const activeProfile = state.profiles.find((p) => p.id === state.activeId) || null
  const data = activeProfile ? state.data[activeProfile.id] : null
  const value = useMemo(() => ({
    state, settings: state.settings, profiles: state.profiles, activeProfile, data, actions, saveError, notice,
    clearNotice: () => setNotice(null)
  }), [state, activeProfile, data, actions, saveError, notice])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useStore() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useStore must be used inside StoreProvider')
  return v
}
