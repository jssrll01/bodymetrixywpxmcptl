import { useSyncExternalStore } from 'react'

const listeners = new Set()
const standalone = () => typeof window !== 'undefined' && ((window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true)
export const isIOS = () => typeof navigator !== 'undefined' && (/iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1))

let snap = { update: false, canInstall: false, installed: standalone(), offlineReady: false }
let deferred = null
let waiting = null
let updating = false
let started = false

const set = (patch) => { snap = { ...snap, ...patch }; listeners.forEach((l) => l()) }
const subscribe = (l) => { listeners.add(l); return () => listeners.delete(l) }
export const usePwa = () => useSyncExternalStore(subscribe, () => snap, () => snap)

export function initPwa() {
  if (started || typeof window === 'undefined') return
  started = true
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; set({ canInstall: true }) })
  window.addEventListener('appinstalled', () => { deferred = null; set({ canInstall: false, installed: true }) })
  if (!('serviceWorker' in navigator) || !import.meta.env.PROD) return
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (updating) window.location.reload() })
  const register = () => {
    navigator.serviceWorker.register('/sw.js').then((reg) => {
      if (reg.waiting && navigator.serviceWorker.controller) { waiting = reg.waiting; set({ update: true }) }
      reg.addEventListener('updatefound', () => {
        const w = reg.installing
        if (!w) return
        w.addEventListener('statechange', () => {
          if (w.state !== 'installed') return
          if (navigator.serviceWorker.controller) { waiting = w; set({ update: true }) } else set({ offlineReady: true })
        })
      })
      setInterval(() => { reg.update().catch(() => {}) }, 3600000)
    }).catch(() => {})
  }
  if (document.readyState === 'complete') register()
  else window.addEventListener('load', register)
}

export async function promptInstall() {
  if (!deferred) return false
  deferred.prompt()
  const c = await deferred.userChoice
  deferred = null
  set({ canInstall: false })
  return c.outcome === 'accepted'
}

export function applyUpdate() {
  updating = true
  if (waiting) waiting.postMessage({ type: 'SKIP_WAITING' })
  else window.location.reload()
}
