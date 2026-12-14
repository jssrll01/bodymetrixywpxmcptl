import { useEffect, useState } from 'react'

export default function useSkeleton(ms = 380) {
  const [loading, setLoading] = useState(() => document.documentElement.getAttribute('data-motion') !== 'off')
  useEffect(() => {
    if (!loading) return undefined
    const t = setTimeout(() => setLoading(false), ms)
    return () => clearTimeout(t)
  }, [])
  return loading
}
