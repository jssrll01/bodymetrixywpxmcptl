import { ACTIVITY_LEVELS } from './constants'
import { addDays, diffDays, todayISO } from './dates'
import { dailySeries, linearRegression } from './stats'

export const calcBMI = (kg, cm) => (kg && cm ? kg / ((cm / 100) * (cm / 100)) : null)

export function bmiCategory(bmi, age) {
  if (bmi == null) return null
  if (age != null && age < 18) {
    return { id: 'youth', label: 'Not available', tone: 'neutral', note: 'BMI categories are for adults only. For under 18s, ask a doctor or use age based growth charts.' }
  }
  if (bmi < 18.5) return { id: 'under', label: 'Underweight', tone: 'warning', note: 'Below the adult healthy range.' }
  if (bmi < 25) return { id: 'normal', label: 'Healthy range', tone: 'success', note: 'Within the adult healthy range.' }
  if (bmi < 30) return { id: 'over', label: 'Overweight', tone: 'warning', note: 'Above the adult healthy range.' }
  return { id: 'obese', label: 'Obese range', tone: 'danger', note: 'Well above the adult healthy range.' }
}
export function healthyRange(cm) {
  const m2 = (cm / 100) * (cm / 100)
  return { min: 18.5 * m2, max: 24.9 * m2 }
}
export function calcBMR({ kg, cm, age, sex }) {
  const base = 10 * kg + 6.25 * cm - 5 * age
  return base + (sex === 'male' ? 5 : sex === 'female' ? -161 : -78)
}
export function calcTDEE(bmr, activityId) {
  const a = ACTIVITY_LEVELS.find((x) => x.id === activityId) || ACTIVITY_LEVELS[1]
  return bmr * a.factor
}
export const calcWHR = (waist, hips) => (waist && hips ? waist / hips : null)
export const calcWHtR = (waist, cm) => (waist && cm ? waist / cm : null)
export function whrNote(whr, sex) {
  if (whr == null) return null
  const limit = sex === 'male' ? 0.9 : sex === 'female' ? 0.85 : 0.88
  return whr > limit ? 'Above the usual reference value' : 'Within the usual reference value'
}
export function whtrNote(v) {
  if (v == null) return null
  return v >= 0.5 ? 'At or above 0.5, worth keeping an eye on' : 'Below 0.5, within the usual reference value'
}
export function estimateBodyFat({ sex, age, kg, cm, neckCm, waistCm, hipCm }) {
  if (sex !== 'other' && neckCm && waistCm && cm && (sex === 'male' || hipCm)) {
    const lg = Math.log10
    let pct = null
    if (sex === 'male') {
      const d = waistCm - neckCm
      if (d > 0) pct = 495 / (1.0324 - 0.19077 * lg(d) + 0.15456 * lg(cm)) - 450
    } else {
      const d = waistCm + hipCm - neckCm
      if (d > 0) pct = 495 / (1.29579 - 0.35004 * lg(d) + 0.221 * lg(cm)) - 450
    }
    if (pct != null && Number.isFinite(pct) && pct > 2 && pct < 65) return { pct, method: 'tape' }
  }
  const bmi = calcBMI(kg, cm)
  if (bmi == null) return null
  const s = sex === 'male' ? 1 : sex === 'female' ? 0 : 0.5
  return { pct: Math.min(60, Math.max(3, 1.2 * bmi + 0.23 * age - 10.8 * s - 5.4)), method: 'bmi' }
}
export const leanMass = (kg, pct) => (kg != null && pct != null ? kg * (1 - pct / 100) : null)
export function waterIntakeLitres(kg, activityId) {
  const a = ACTIVITY_LEVELS.find((x) => x.id === activityId) || ACTIVITY_LEVELS[1]
  return (kg * 33 + a.water) / 1000
}
export function requiredWeeklyChange(currentKg, targetKg, targetDate, from = todayISO()) {
  if (!targetDate) return null
  const days = diffDays(from, targetDate)
  if (days <= 0) return null
  return (targetKg - currentKg) / (days / 7)
}
export function assessGoal({ currentKg, targetKg, heightCm, age, targetDate, from }) {
  const reasons = []
  let level = 'ok'
  const order = { ok: 0, caution: 1, unsafe: 2 }
  const bump = (l) => { if (order[l] > order[level]) level = l }
  const adult = age == null || age >= 18
  const targetBmi = calcBMI(targetKg, heightCm)
  if (!adult) {
    bump('caution')
    reasons.push('BMI based targets are not designed for people under 18. Please agree any weight goal with a doctor.')
  }
  if (adult && targetBmi != null && targetBmi < 18.5) {
    bump('unsafe')
    reasons.push('This target is below the healthy BMI range of 18.5 and up. A lower weight may affect your health.')
  }
  const weekly = currentKg ? requiredWeeklyChange(currentKg, targetKg, targetDate, from) : null
  if (weekly != null) {
    const pct = (Math.abs(weekly) / currentKg) * 100
    if (pct > 1) {
      bump('unsafe')
      reasons.push('This date needs more than 1 percent of your body weight per week, which is faster than generally considered safe.')
    } else if (pct > 0.75) {
      bump('caution')
      reasons.push('This pace is on the fast side. Around 0.5 percent of body weight per week is easier to sustain.')
    }
  }
  return { level, reasons, targetBmi, weeklyKg: weekly }
}
export function goalProgress({ startKg, currentKg, targetKg }) {
  if (startKg == null || currentKg == null || targetKg == null) return 0
  const total = targetKg - startKg
  if (Math.abs(total) < 0.05) return 1
  return Math.max(0, Math.min(1, (currentKg - startKg) / total))
}
export function projectCompletion(weights, goal, ref = todayISO()) {
  if (!goal || goal.targetKg == null) return null
  const days = dailySeries(weights).filter((d) => d.date >= addDays(ref, -45))
  if (days.length < 3) return null
  const t0 = days[0].date
  const pts = days.map((d) => ({ x: diffDays(t0, d.date), y: d.kg }))
  if (pts[pts.length - 1].x - pts[0].x < 6) return null
  const { slope } = linearRegression(pts)
  const last = days[days.length - 1]
  const remaining = goal.targetKg - last.kg
  const perWeek = slope * 7
  if (Math.abs(remaining) < 0.1) return { date: last.date, perWeek, reached: true }
  if (!Number.isFinite(slope) || Math.abs(slope) < 0.005 || Math.sign(slope) !== Math.sign(remaining)) return { date: null, perWeek, reached: false }
  const n = Math.ceil(remaining / slope)
  if (n > 1095) return { date: null, perWeek, reached: false }
  return { date: addDays(last.date, n), perWeek, reached: false }
}
