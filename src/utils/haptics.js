let enabled = true
export const setHapticsEnabled = (v) => { enabled = !!v }
export function haptic(kind = 'tap') {
  if (!enabled || typeof navigator === 'undefined' || !navigator.vibrate) return
  try {
    navigator.vibrate(kind === 'success' ? [10, 30, 10] : kind === 'warn' ? [24, 40, 24] : kind === 'tick' ? 4 : 8)
  } catch {}
}
