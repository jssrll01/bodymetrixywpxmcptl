import { useMemo } from 'react'
import { useStore } from '../store/StoreContext'
import { formatDate, formatShort } from '../utils/dates'
import { formatWeight, formatLength, formatHeight, formatDelta, weightUnit, lengthUnit, weightFromInput, lengthFromInput, weightToDisplay, lengthToDisplay } from '../utils/units'

export default function useFormatters() {
  const { settings } = useStore()
  const { units, dateFormat, weekStart } = settings
  return useMemo(() => ({
    units, dateFmt: dateFormat, weekStart,
    wUnit: weightUnit(units), lUnit: lengthUnit(units),
    fw: (kg, d = 1) => formatWeight(kg, units, d),
    fl: (cm, d = 1) => formatLength(cm, units, d),
    fh: (cm) => formatHeight(cm, units),
    fd: (iso) => formatDate(iso, dateFormat),
    fds: (iso) => formatShort(iso, dateFormat),
    delta: (kg, d = 1) => formatDelta(kg, units, d),
    wIn: (v) => weightFromInput(v, units),
    lIn: (v) => lengthFromInput(v, units),
    wOut: (kg) => weightToDisplay(kg, units),
    lOut: (cm) => lengthToDisplay(cm, units)
  }), [units, dateFormat, weekStart])
}
