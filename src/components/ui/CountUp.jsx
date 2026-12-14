import useCountUp from '../../hooks/useCountUp'

export default function CountUp({ value, decimals = 1, prefix = '', suffix = '', duration = 900, className = '' }) {
  const v = useCountUp(value, { duration })
  if (value == null || !Number.isFinite(value)) return <span className={className}>--</span>
  return <span className={className + ' num'}>{prefix}{v.toFixed(decimals)}{suffix}</span>
}
