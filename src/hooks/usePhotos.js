import { useCallback, useEffect, useState } from 'react'
import { useStore } from '../store/StoreContext'
import { loadPhotos, savePhotos } from '../utils/storage'
import { MAX_PHOTOS, PHOTO_BUDGET_CHARS } from '../utils/constants'
import { uid } from '../utils/id'

export default function usePhotos() {
  const { activeProfile } = useStore()
  const pid = activeProfile ? activeProfile.id : null
  const [photos, setPhotos] = useState(() => (pid ? loadPhotos(pid) : []))
  useEffect(() => { setPhotos(pid ? loadPhotos(pid) : []) }, [pid])

  const persist = useCallback((next) => {
    const r = savePhotos(pid, next)
    if (!r.ok) return { ok: false, reason: r.full ? 'full' : 'error' }
    setPhotos(next)
    return { ok: true }
  }, [pid])

  const add = useCallback((input) => {
    if (!pid) return { ok: false, reason: 'noprofile' }
    if (photos.length >= MAX_PHOTOS) return { ok: false, reason: 'count' }
    const photo = { id: uid(), date: input.date, dataUrl: input.dataUrl, note: input.note || '', weightKg: input.weightKg == null ? null : input.weightKg, createdAt: Date.now() }
    const next = [...photos, photo]
    if (next.reduce((s, p) => s + p.dataUrl.length, 0) > PHOTO_BUDGET_CHARS) return { ok: false, reason: 'budget' }
    const r = persist(next)
    return r.ok ? { ok: true, photo } : r
  }, [pid, photos, persist])

  const remove = useCallback((id) => persist(photos.filter((p) => p.id !== id)), [photos, persist])
  const update = useCallback((id, patch) => persist(photos.map((p) => (p.id === id ? { ...p, ...patch } : p))), [photos, persist])
  const replaceAll = useCallback((list) => persist(list), [persist])
  const used = photos.reduce((s, p) => s + p.dataUrl.length, 0)
  return { photos, add, remove, update, replaceAll, count: photos.length, max: MAX_PHOTOS, budgetPct: Math.min(100, (used / PHOTO_BUDGET_CHARS) * 100) }
}
