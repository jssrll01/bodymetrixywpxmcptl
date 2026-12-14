import { useState } from 'react'
import { NumberInput } from '../ui/Fields'
import { cmToFtIn, ftInToCm } from '../../utils/units'
import { useStore } from '../../store/StoreContext'

export default function HeightInput({ valueCm, onChange, error }) {
  const { settings } = useStore()
  const imperial = settings.units === 'imperial'
  const has = Number.isFinite(valueCm) && valueCm > 0
  const init = has ? cmToFtIn(valueCm) : { ft: '', inch: '' }
  const [cm, setCm] = useState(has ? String(Math.round(valueCm)) : '')
  const [ft, setFt] = useState(has ? String(init.ft) : '')
  const [inch, setInch] = useState(has ? String(init.inch) : '')
  if (!imperial) return <NumberInput label="Height" suffix="cm" value={cm} error={error} onChange={(v) => { setCm(v); onChange(parseFloat(v)) }} />
  const push = (a, b) => onChange(ftInToCm(parseFloat(a) || 0, parseFloat(b) || 0))
  return (
    <div className="grid2">
      <NumberInput label="Feet" suffix="ft" value={ft} error={error} onChange={(v) => { setFt(v); push(v, inch) }} />
      <NumberInput label="Inches" suffix="in" value={inch} onChange={(v) => { setInch(v); push(ft, v) }} />
    </div>
  )
}
