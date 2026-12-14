import { useMemo, useRef, useState } from 'react'
import { Camera, ImagePlus, Share2, Scale, Ruler, Target, Trash2, Flag } from 'lucide-react'
import PageHeader from '../components/layout/PageHeader'
import CompareSlider from '../components/photos/CompareSlider'
import ShareSheet from '../components/photos/ShareSheet'
import Card, { CardHead } from '../components/ui/Card'
import Button from '../components/ui/Button'
import Segmented from '../components/ui/Segmented'
import Select from '../components/ui/Select'
import Sheet from '../components/ui/Sheet'
import DatePicker from '../components/ui/DatePicker'
import EmptyState from '../components/ui/EmptyState'
import Notice from '../components/ui/Notice'
import { TextArea } from '../components/ui/Fields'
import { PageSkeleton } from '../components/ui/Skeleton'
import { ConfirmDialog } from '../components/ui/Dialog'
import { useToast } from '../components/ui/Toast'
import { useStore } from '../store/StoreContext'
import usePhotos from '../hooks/usePhotos'
import useGoalInfo from '../hooks/useGoalInfo'
import useFormatters from '../hooks/useFormatters'
import useSkeleton from '../hooks/useSkeleton'
import { ATTEMPTS, loadImage, renderJpeg } from '../utils/imaging'
import { diffDays, todayISO } from '../utils/dates'
import { dailySeries, highLow, logStreak, sortAsc } from '../utils/stats'

export default function Transformation() {
  const { activeProfile: p, data, actions } = useStore()
  const ph = usePhotos()
  const g = useGoalInfo()
  const f = useFormatters()
  const toast = useToast()
  const loading = useSkeleton()
  const [view, setView] = useState('photos')
  const [addOpen, setAddOpen] = useState(false)
  const [preview, setPreview] = useState('')
  const [pdate, setPdate] = useState(todayISO())
  const [pnote, setPnote] = useState('')
  const [aId, setAId] = useState('')
  const [bId, setBId] = useState('')
  const [viewId, setViewId] = useState('')
  const [delId, setDelId] = useState('')
  const [shareOpen, setShareOpen] = useState(false)
  const fileRef = useRef(null)
  const imgRef = useRef(null)
  const urlRef = useRef('')
  const asc = useMemo(() => [...ph.photos].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.createdAt - b.createdAt)), [ph.photos])
  const wAsc = useMemo(() => sortAsc(data.weights), [data.weights])
  if (loading) return <PageSkeleton />

  const first = wAsc[0]
  const lastW = wAsc[wAsc.length - 1]
  const A = asc.find((x) => x.id === aId) || asc[0]
  const B = asc.find((x) => x.id === bId) || asc[asc.length - 1]
  const opts = asc.map((x) => ({ id: x.id, label: f.fd(x.date) }))
  const viewing = ph.photos.find((x) => x.id === viewId)

  const pick = async (e) => {
    const file = e.target.files && e.target.files[0]
    e.target.value = ''
    if (!file) return
    if (!/^image\//.test(file.type)) { toast.warn('That is not an image'); return }
    try {
      const { img, url } = await loadImage(file)
      if (urlRef.current) URL.revokeObjectURL(urlRef.current)
      urlRef.current = url
      imgRef.current = img
      setPreview(renderJpeg(img, ATTEMPTS[0][0], ATTEMPTS[0][1]))
    } catch (err) { toast.error('Could not read that image') }
  }
  const closeAdd = () => { setAddOpen(false); setPreview(''); setPnote(''); imgRef.current = null; if (urlRef.current) { URL.revokeObjectURL(urlRef.current); urlRef.current = '' } }
  const savePhoto = () => {
    if (!imgRef.current) { toast.warn('Choose a photo first'); return }
    const day = dailySeries(data.weights).find((d) => d.date === pdate)
    let r = null
    for (const [side, q] of ATTEMPTS) {
      r = ph.add({ date: pdate, dataUrl: renderJpeg(imgRef.current, side, q), note: pnote.trim(), weightKg: day ? day.kg : null })
      if (r.ok || r.reason !== 'budget') break
    }
    if (r.ok) {
      if (!data.achievements.first_photo) actions.unlockAchievements(['first_photo'], todayISO())
      toast.success('Photo saved')
      closeAdd()
    } else {
      const msg = { count: 'You can keep up to ' + ph.max + ' photos. Delete one first.', budget: 'Photo storage is full. Delete an older photo first.', full: 'Device storage is full. Export your data and free some space.', noprofile: 'No profile is active.' }
      toast.error('Photo not saved', msg[r.reason] || 'Something went wrong.')
    }
  }
  const doDelete = () => { ph.remove(delId); setViewId(''); toast.success('Photo deleted') }

  const events = []
  if (first) events.push({ date: first.date, icon: Scale, title: 'First weigh-in', text: f.fw(first.kg) })
  const hl = highLow(data.weights)
  if (hl && wAsc.length > 2) events.push({ date: hl.low.date, icon: Scale, title: 'Lowest weight', text: f.fw(hl.low.kg) })
  if (lastW && wAsc.length > 1) events.push({ date: lastW.date, icon: Scale, title: 'Latest weigh-in', text: f.fw(lastW.kg) })
  if (data.goal && data.goal.startDate) events.push({ date: data.goal.startDate, icon: Target, gold: true, title: 'Goal set', text: 'Target ' + f.fw(data.goal.targetKg) })
  data.measurements.forEach((m) => events.push({ date: m.date, icon: Ruler, title: 'Measurements saved', text: Object.keys(m.values).length + ' measurements' }))
  ph.photos.forEach((x) => events.push({ date: x.date, icon: Camera, title: 'Progress photo', text: x.note || (x.weightKg ? f.fw(x.weightKg) : ''), thumb: x.dataUrl }))
  events.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))

  const payload = {
    name: p.name, units: f.units, startKg: first ? first.kg : null, currentKg: lastW ? lastW.kg : null, logs: wAsc.length,
    streak: logStreak(data.weights.map((w) => w.date)), days: first ? diffDays(first.date, todayISO()) + 1 : 0,
    goalPct: g && g.assess.level === 'ok' ? g.progress : null, dateLabel: f.fd(todayISO())
  }
  const change = first && lastW && wAsc.length > 1 ? lastW.kg - first.kg : null

  return (
    <>
      <PageHeader title="Transformation" subtitle="Photos, timeline and progress" right={<button type="button" className="icon-btn" aria-label="Add photo" onClick={() => setAddOpen(true)}><ImagePlus size={22} /></button>} />
      <div className="stack">
        <Card index={0}>
          <CardHead title="Since you started" icon={Flag} right={<button type="button" className="icon-btn sm" aria-label="Share summary" onClick={() => setShareOpen(true)}><Share2 size={16} /></button>} />
          {first ? (
            <p className="muted">{change != null ? <span className="strong">{f.delta(change)}</span> : null}{change != null ? ' over ' : ''}{diffDays(first.date, todayISO()) + 1} days, {wAsc.length} weigh-ins and {ph.count} photos.</p>
          ) : <p className="muted small">Log your first weight to start your transformation story.</p>}
          <Button className="mt" size="sm" variant="secondary" icon={Share2} onClick={() => setShareOpen(true)}>Create shareable summary</Button>
        </Card>
        <Segmented options={[{ id: 'photos', label: 'Photos' }, { id: 'compare', label: 'Before and after' }, { id: 'timeline', label: 'Timeline' }]} value={view} onChange={setView} />
        {view === 'photos' ? (
          asc.length ? (
            <Card index={1}>
              <div className="photo-grid">
                {[...asc].reverse().map((x) => (
                  <button key={x.id} type="button" className="photo-thumb" onClick={() => setViewId(x.id)} aria-label={'Photo from ' + f.fd(x.date)}>
                    <img src={x.dataUrl} alt="" draggable={false} /><span>{f.fds(x.date)}</span>
                  </button>
                ))}
              </div>
              <div className="meter mt" role="progressbar" aria-valuenow={Math.round(ph.budgetPct)} aria-valuemin={0} aria-valuemax={100}><i style={{ width: ph.budgetPct + '%' }} /></div>
              <p className="small-note mt">{ph.count} of {ph.max} photos. Photos are compressed and kept on this device only.</p>
            </Card>
          ) : <Card><EmptyState icon={Camera} title="No photos yet" text="Add a progress photo every few weeks to see how far you have come." actionLabel="Add photo" onAction={() => setAddOpen(true)} /></Card>
        ) : view === 'compare' ? (
          asc.length < 2 ? <Card><EmptyState icon={Camera} title="Need two photos" text="Add at least two photos to compare them." actionLabel="Add photo" onAction={() => setAddOpen(true)} /></Card> : (
            <Card index={1}>
              <div className="grid2">
                <Select label="Before" value={A.id} options={opts} onChange={setAId} />
                <Select label="After" value={B.id} options={opts} onChange={setBId} />
              </div>
              <div className="mt"><CompareSlider before={A.dataUrl} after={B.dataUrl} beforeLabel={f.fds(A.date)} afterLabel={f.fds(B.date)} /></div>
              {A.weightKg != null && B.weightKg != null ? <p className="center muted mt">Weight change between photos: <span className="strong">{f.delta(B.weightKg - A.weightKg)}</span></p> : null}
            </Card>
          )
        ) : events.length ? (
          <Card index={1}>
            <div className="timeline">
              {events.map((e, i) => (
                <div key={i} className="tl-item">
                  <span className={'tl-dot' + (e.gold ? ' gold' : '')}><e.icon size={14} /></span>
                  <div className="grow"><div className="strong">{e.title}</div><div className="small muted">{f.fd(e.date)}{e.text ? ' · ' + e.text : ''}</div></div>
                  {e.thumb ? <img className="tl-thumb" src={e.thumb} alt="" /> : null}
                </div>
              ))}
            </div>
          </Card>
        ) : <Card><EmptyState icon={Flag} title="Your timeline is empty" text="Weigh-ins, measurements and photos will appear here." /></Card>}
        <Notice tone="info">Progress photos are stored only on this device. Export your data regularly to keep a backup.</Notice>
      </div>

      <Sheet open={addOpen} onClose={closeAdd} title="Add progress photo" footer={<><Button variant="secondary" onClick={closeAdd}>Cancel</Button><Button onClick={savePhoto} disabled={!preview}>Save photo</Button></>}>
        <div className="sheet-stack">
          <input ref={fileRef} type="file" accept="image/*" className="sr-only" onChange={pick} aria-label="Choose photo" tabIndex={-1} />
          {preview ? <img className="share-prev" src={preview} alt="Selected photo preview" /> : null}
          <Button variant="secondary" icon={Camera} onClick={() => fileRef.current && fileRef.current.click()}>{preview ? 'Choose a different photo' : 'Choose or take a photo'}</Button>
          <DatePicker label="Date" value={pdate} onChange={setPdate} max={todayISO()} />
          <TextArea label="Note (optional)" value={pnote} onChange={setPnote} maxLength={300} />
        </div>
      </Sheet>
      <Sheet open={!!viewing} onClose={() => setViewId('')} title={viewing ? f.fd(viewing.date) : ''} footer={<Button variant="danger" icon={Trash2} onClick={() => setDelId(viewing ? viewing.id : '')}>Delete photo</Button>}>
        {viewing ? (
          <div className="sheet-stack">
            <img className="share-prev" src={viewing.dataUrl} alt={'Progress photo from ' + f.fd(viewing.date)} />
            {viewing.weightKg != null ? <p className="muted">Weight that day: <span className="strong">{f.fw(viewing.weightKg)}</span></p> : null}
            {viewing.note ? <p>{viewing.note}</p> : null}
          </div>
        ) : null}
      </Sheet>
      <ConfirmDialog open={!!delId} onClose={() => setDelId('')} onConfirm={doDelete} title="Delete photo" message="This photo will be removed from this device. This cannot be undone." confirmLabel="Delete" />
      <ShareSheet open={shareOpen} onClose={() => setShareOpen(false)} payload={payload} />
    </>
  )
}
