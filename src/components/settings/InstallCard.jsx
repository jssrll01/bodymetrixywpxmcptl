import { Smartphone, Download, RefreshCw } from 'lucide-react'
import Card, { CardHead } from '../ui/Card'
import Button from '../ui/Button'
import Notice from '../ui/Notice'
import { useToast } from '../ui/Toast'
import { usePwa, promptInstall, applyUpdate, isIOS } from '../../pwa/pwa'

export default function InstallCard({ index }) {
  const p = usePwa()
  const toast = useToast()
  const install = async () => { const ok = await promptInstall(); if (ok) toast.success('Installing BODYMETRIX') }
  return (
    <Card index={index}>
      <CardHead title="Install and offline" icon={Smartphone} right={p.offlineReady ? <span className="pill pill-success">Offline ready</span> : null} />
      {p.installed ? (
        <Notice tone="success" title="Installed">BODYMETRIX is running as an app on this device.</Notice>
      ) : p.canInstall ? (
        <>
          <p className="muted small">Install BODYMETRIX for a full-screen app that works offline.</p>
          <Button className="mt" icon={Download} onClick={install}>Install app</Button>
        </>
      ) : isIOS() ? (
        <>
          <p className="muted small">To install on iPhone or iPad:</p>
          <ol className="steps small muted">
            <li>Open this page in Safari.</li>
            <li>Tap the Share button, then choose Add to Home Screen.</li>
            <li>Tap Add. BODYMETRIX opens like an app and works offline.</li>
          </ol>
        </>
      ) : <p className="muted small">Use your browser menu and choose Install app or Add to Home screen.</p>}
      {p.update ? <Button className="mt" variant="secondary" icon={RefreshCw} onClick={() => applyUpdate()}>Update now</Button> : null}
    </Card>
  )
}
