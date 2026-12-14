import { useMemo, useRef, useState } from 'react'
import { Database, Download, Upload, FileSpreadsheet, RotateCcw, Trash2 } from 'lucide-react'
import Card, { CardHead } from '../ui/Card'
import Button from '../ui/Button'
import Toggle from '../ui/Toggle'
import Notice from '../ui/Notice'
import { ConfirmDialog } from '../ui/Dialog'
import { useToast } from '../ui/Toast'
import { useStore } from '../../store/StoreContext'
import useFormatters from '../../hooks/useFormatters'
import useStorageUsage from '../../hooks/useStorageUsage'
import { loadPhotos, savePhotos, removePhotos, readBackup } from '../../utils/storage'
import { buildExport, downloadText, validateImport, weightsCSV, measurementsCSV } from '../../utils/export'
import { todayISO } from '../../utils/dates'

export default function DataSection({ index }) {
  const { state, data, settings, actions } = useStore()
  const f = useFormatters()
  const toast = useToast()
  const usage = useStorageUsage()
  const fileRef = useRef(null)
  const [pending, setPending] = useState(null)
  const [restore, setRestore] = useState(false)
  const [reset, setReset] = useState(false)
  const bk = useMemo(() => readBackup(), [usage.used, settings.dailyBackup])

  const exportJSON = () => {
    const photos = {}
    state.profiles.forEach((x) => { photos[x.id] = loadPhotos(x.id) })
    downloadText('bodymetrix-backup-' + todayISO() + '.json', JSON.stringify(buildExport(state, photos)), 'application/json')
    toast.success('Backup exported')
  }
  const csvW = () => { downloadText('bodymetrix-weights.csv', weightsCSV(data.weights, f.units), 'text/csv'); toast.success('Weights exported') }
  const csvM = () => { downloadText('bodymetrix-measurements.csv', measurementsCSV(data.measurements, data.customMeasures, f.units), 'text/csv'); toast.success('Measurements exported') }
  const onFile = (e) => {
    const file = e.target.files && e.target.files[0]
    e.target.value = ''
    if (!file) return
    if (file.size > 8 * 1024 * 1024) { toast.error('File is too large'); return }
    const r = new FileReader()
    r.onload = () => {
      const res = validateImport(String(r.result))
      if (!res.ok) toast.error('Import failed', res.error)
      else setPending(res)
    }
    r.onerror = () => toast.error('Could not read the file')
    r.readAsText(file)
  }
  const reloadSoon = () => setTimeout(() => window.location.reload(), 900)
  const doImport = () => {
    const res = pending
    state.profiles.forEach((x) => removePhotos(x.id))
    actions.importState(res.state)
    let failed = false
    Object.keys(res.photos).forEach((pid) => { if (!savePhotos(pid, res.photos[pid]).ok) failed = true })
    toast.success('Import complete', failed ? 'Some photos did not fit and were skipped.' : 'Reloading with your data.')
    reloadSoon()
  }
  const doRestore = () => { actions.importState(bk.state); toast.success('Backup restored', 'Reloading.'); reloadSoon() }
  const s = pending ? pending.summary : null

  return (
    <Card index={index}>
      <CardHead title="Data and backup" icon={Database} />
      <div className={'meter' + (usage.pct > 80 ? ' warn' : '')} role="progressbar" aria-valuenow={Math.round(usage.pct)} aria-valuemin={0} aria-valuemax={100}><i style={{ width: usage.pct + '%' }} /></div>
      <p className="small muted mt">{(usage.used / 1024).toFixed(0)} KB used of about 5 MB ({Math.round(usage.pct)}%)</p>
      {usage.pct > 80 ? <Notice tone="warning" className="mt" title="Storage is almost full">Export a backup and delete old photos to free space.</Notice> : null}
      <div className="sheet-stack mt-lg">
        <Button block variant="secondary" icon={Download} onClick={exportJSON}>Export backup (JSON)</Button>
        <Button block variant="secondary" icon={FileSpreadsheet} onClick={csvW}>Export weights (CSV)</Button>
        <Button block variant="secondary" icon={FileSpreadsheet} onClick={csvM}>Export measurements (CSV)</Button>
        <input ref={fileRef} type="file" accept="application/json,.json" className="sr-only" onChange={onFile} aria-label="Choose backup file" tabIndex={-1} />
        <Button block variant="secondary" icon={Upload} onClick={() => fileRef.current && fileRef.current.click()}>Import backup (JSON)</Button>
        <Toggle label="Daily automatic backup" hint={bk ? 'Last backup ' + f.fd(bk.date) : 'No backup yet'} checked={settings.dailyBackup} onChange={(v) => actions.updateSettings({ dailyBackup: v })} />
        {bk ? <Button block variant="secondary" icon={RotateCcw} onClick={() => setRestore(true)}>Restore latest daily backup</Button> : null}
        <Button block variant="danger" icon={Trash2} onClick={() => setReset(true)}>Reset all data</Button>
      </div>
      <p className="small-note mt">The daily backup is kept on this device and does not include photos. Export JSON to keep a copy elsewhere.</p>
      <ConfirmDialog open={!!pending} onClose={() => setPending(null)} onConfirm={doImport} tone="primary" title="Import backup" message={s ? 'This replaces everything on this device with ' + s.profiles + ' profile(s), ' + s.weights + ' weigh-ins and ' + s.measurements + ' measurement logs.' : ''} confirmLabel="Replace data" />
      <ConfirmDialog open={restore} onClose={() => setRestore(false)} onConfirm={doRestore} tone="primary" title="Restore backup" message={bk ? 'Replace current data with the backup from ' + f.fd(bk.date) + '?' : ''} confirmLabel="Restore" />
      <ConfirmDialog open={reset} onClose={() => setReset(false)} onConfirm={() => { actions.resetAll(); toast.success('All data erased') }} title="Reset all data" message="This permanently erases every profile, log, goal and photo on this device, including the daily backup. Export first if you want a copy." confirmLabel="Erase everything" requireText="RESET" />
    </Card>
  )
}
