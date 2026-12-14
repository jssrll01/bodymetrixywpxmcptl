import { useEffect, useRef, useState } from 'react'
import { Download, Share2 } from 'lucide-react'
import Sheet from '../ui/Sheet'
import Button from '../ui/Button'
import Toggle from '../ui/Toggle'
import { useToast } from '../ui/Toast'
import { renderSummary } from '../../utils/summaryImage'

export default function ShareSheet({ open, onClose, payload }) {
  const toast = useToast()
  const [incl, setIncl] = useState(true)
  const [url, setUrl] = useState('')
  const [busy, setBusy] = useState(false)
  const blobRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    let dead = false
    let made = ''
    setBusy(true)
    renderSummary({ ...payload, includeWeight: incl })
      .then((b) => { if (dead || !b) return; blobRef.current = b; made = URL.createObjectURL(b); setUrl(made); setBusy(false) })
      .catch(() => setBusy(false))
    return () => { dead = true; if (made) URL.revokeObjectURL(made) }
  }, [open, incl])

  const download = () => {
    if (!url) return
    const a = document.createElement('a')
    a.href = url
    a.download = 'bodymetrix-summary.png'
    document.body.appendChild(a)
    a.click()
    a.remove()
  }
  const share = async () => {
    const b = blobRef.current
    if (!b) return
    const file = new File([b], 'bodymetrix-summary.png', { type: 'image/png' })
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], title: 'My BODYMETRIX progress' })
      else download()
    } catch (e) { if (e && e.name !== 'AbortError') toast.error('Could not share', 'Try Download instead.') }
  }

  return (
    <Sheet open={open} onClose={onClose} title="Share summary" footer={<><Button variant="secondary" icon={Download} disabled={!url} onClick={download}>Download</Button><Button icon={Share2} disabled={!url} onClick={share}>Share</Button></>}>
      <div className="sheet-stack">
        <Toggle label="Include weight numbers" hint="Turn off to share only activity" checked={incl} onChange={setIncl} />
        {busy || !url ? <p className="muted small center">Creating your image...</p> : <img className="share-prev" src={url} alt="Progress summary preview" />}
      </div>
    </Sheet>
  )
}
