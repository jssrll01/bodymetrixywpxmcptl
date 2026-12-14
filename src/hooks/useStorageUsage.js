import { useCallback, useEffect, useState } from 'react'
import { useStore } from '../store/StoreContext'
import { usageInfo } from '../utils/storage'

export default function useStorageUsage(dep) {
  const { state } = useStore()
  const [info, setInfo] = useState(() => usageInfo())
  const refresh = useCallback(() => setInfo(usageInfo()), [])
  useEffect(() => {
    const t = setTimeout(refresh, 600)
    return () => clearTimeout(t)
  }, [state, dep, refresh])
  return { ...info, refresh }
}
