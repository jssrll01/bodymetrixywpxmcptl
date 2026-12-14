export const KG_PER_LB = 0.45359237
export const kgToLb = (kg) => kg / KG_PER_LB
export const lbToKg = (lb) => lb * KG_PER_LB
export const cmToIn = (cm) => cm / 2.54
export const inToCm = (i) => i * 2.54
export const round = (n, p = 1) => {
  const f = 10 ** p
  return Math.round((Number(n) + Number.EPSILON) * f) / f
}
export const weightUnit = (u) => (u === 'imperial' ? 'lb' : 'kg')
export const lengthUnit = (u) => (u === 'imperial' ? 'in' : 'cm')
export const weightToDisplay = (kg, u) => (u === 'imperial' ? round(kgToLb(kg), 1) : round(kg, 1))
export const lengthToDisplay = (cm, u) => (u === 'imperial' ? round(cmToIn(cm), 1) : round(cm, 1))
export function weightFromInput(v, u) {
  const n = parseFloat(v)
  if (!Number.isFinite(n)) return NaN
  return u === 'imperial' ? lbToKg(n) : n
}
export function lengthFromInput(v, u) {
  const n = parseFloat(v)
  if (!Number.isFinite(n)) return NaN
  return u === 'imperial' ? inToCm(n) : n
}
export function formatWeight(kg, u, digits = 1) {
  if (kg == null || !Number.isFinite(kg)) return '--'
  return `${weightToDisplay(kg, u).toFixed(digits)} ${weightUnit(u)}`
}
export function formatDelta(kg, u, digits = 1) {
  if (kg == null || !Number.isFinite(kg)) return '--'
  const v = weightToDisplay(kg, u)
  return `${v > 0 ? '+' : ''}${v.toFixed(digits)} ${weightUnit(u)}`
}
export function formatLength(cm, u, digits = 1) {
  if (cm == null || !Number.isFinite(cm)) return '--'
  return `${lengthToDisplay(cm, u).toFixed(digits)} ${lengthUnit(u)}`
}
export function cmToFtIn(cm) {
  const total = cmToIn(cm)
  let ft = Math.floor(total / 12)
  let inch = Math.round(total - ft * 12)
  if (inch === 12) { ft += 1; inch = 0 }
  return { ft, inch }
}
export const ftInToCm = (ft, inch) => inToCm(ft * 12 + inch)
export function formatHeight(cm, u) {
  if (!cm) return '--'
  if (u === 'imperial') {
    const { ft, inch } = cmToFtIn(cm)
    return `${ft}' ${inch}"`
  }
  return `${Math.round(cm)} cm`
}
