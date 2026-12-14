import { useMemo } from 'react'
import { useStore } from '../store/StoreContext'
import { sortAsc, latestEntry } from '../utils/stats'
import { calcBMI, bmiCategory, healthyRange, calcBMR, calcTDEE, calcWHR, calcWHtR, whrNote, whtrNote, estimateBodyFat, leanMass, waterIntakeLitres } from '../utils/health'

export function latestTape(measurements) {
  const out = {}
  sortAsc(measurements).forEach((m) => { Object.keys(m.values).forEach((k) => { out[k] = m.values[k] }) })
  return out
}

export default function useMetrics() {
  const { activeProfile: p, data } = useStore()
  return useMemo(() => {
    if (!p || !data) return null
    const latest = latestEntry(data.weights)
    const kg = latest ? latest.kg : null
    const tape = latestTape(data.measurements)
    const bmi = calcBMI(kg, p.heightCm)
    const bmr = kg ? calcBMR({ kg, cm: p.heightCm, age: p.age, sex: p.sex }) : null
    const whr = calcWHR(tape.waist, tape.hips)
    const whtr = calcWHtR(tape.waist, p.heightCm)
    const fat = kg ? estimateBodyFat({ sex: p.sex, age: p.age, kg, cm: p.heightCm, neckCm: tape.neck, waistCm: tape.waist, hipCm: tape.hips }) : null
    return {
      profile: p, latest, kg, tape, bmi, cat: bmiCategory(bmi, p.age), range: healthyRange(p.heightCm),
      bmr, tdee: bmr ? calcTDEE(bmr, p.activity) : null,
      whr, whtr, whrText: whrNote(whr, p.sex), whtrText: whtrNote(whtr),
      fat, lean: fat ? leanMass(kg, fat.pct) : null,
      water: kg ? waterIntakeLitres(kg, p.activity) : null
    }
  }, [p, data])
}
