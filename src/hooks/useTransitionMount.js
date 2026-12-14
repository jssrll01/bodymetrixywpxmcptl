import { useEffect, useState } from 'react'

export default function useTransitionMount(open, ms = 260) {
  const [mounted, setMounted] = useState(open)
  const [closing, setClosing] = useState(false)
  useEffect(() => {
    if (open) { setMounted(true); setClosing(false); return undefined }
    if (!mounted) return undefined
    setClosing(true)
    const d = document.documentElement.getAttribute('data-motion') === 'full' ? ms : 0
    const t = setTimeout(() => { setMounted(false); setClosing(false) }, d)
    return () => clearTimeout(t)
  }, [open])
  return { mounted, closing }
}
