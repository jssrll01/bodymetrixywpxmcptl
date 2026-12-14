export function effectiveMotion(level) {
  const pref = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (level === 'full' && pref) return 'reduced'
  return level
}
export function applySettingsToDOM(s) {
  const r = document.documentElement
  r.setAttribute('data-font', s.fontSize)
  r.setAttribute('data-density', s.density)
  r.setAttribute('data-corners', s.corners)
  r.setAttribute('data-motion', effectiveMotion(s.animation))
}
