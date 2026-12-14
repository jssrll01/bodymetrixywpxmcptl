import { Globe, Palette, Info } from 'lucide-react'
import PageHeader from '../components/layout/PageHeader'
import ProfileSection from '../components/settings/ProfileSection'
import WidgetsSection from '../components/settings/WidgetsSection'
import DataSection from '../components/settings/DataSection'
import InstallCard from '../components/settings/InstallCard'
import Card, { CardHead } from '../components/ui/Card'
import Segmented from '../components/ui/Segmented'
import Select from '../components/ui/Select'
import Toggle from '../components/ui/Toggle'
import Notice from '../components/ui/Notice'
import { PageSkeleton } from '../components/ui/Skeleton'
import { useStore } from '../store/StoreContext'
import useSkeleton from '../hooks/useSkeleton'
import { DATE_FORMATS, RANGES, APP_NAME } from '../utils/constants'

const UNITS = [{ id: 'metric', label: 'Metric' }, { id: 'imperial', label: 'Imperial' }]
const WEEK = [{ id: 1, label: 'Monday' }, { id: 0, label: 'Sunday' }]
const FONT = [{ id: 'sm', label: 'Small' }, { id: 'md', label: 'Default' }, { id: 'lg', label: 'Large' }]
const DENSITY = [{ id: 'comfortable', label: 'Comfortable' }, { id: 'compact', label: 'Compact' }]
const CORNERS = [{ id: 'rounded', label: 'Rounded' }, { id: 'soft', label: 'Soft' }, { id: 'sharp', label: 'Sharp' }]
const MOTION = [{ id: 'full', label: 'Full' }, { id: 'reduced', label: 'Reduced' }, { id: 'off', label: 'Off' }]

export default function Settings() {
  const { settings: s, actions } = useStore()
  const loading = useSkeleton()
  if (loading) return <PageSkeleton variant="form" />
  const set = (patch) => actions.updateSettings(patch)
  return (
    <>
      <PageHeader title="Settings" subtitle="Profiles, units, look and data" />
      <div className="stack">
        <ProfileSection index={0} />
        <Card index={1}>
          <CardHead title="Units and formats" icon={Globe} />
          <div className="sheet-stack">
            <Segmented label="Units" options={UNITS} value={s.units} onChange={(id) => set({ units: id })} />
            <Select label="Date format" value={s.dateFormat} options={DATE_FORMATS} onChange={(id) => set({ dateFormat: id })} />
            <Segmented label="Week starts on" options={WEEK} value={s.weekStart} onChange={(id) => set({ weekStart: id })} />
          </div>
        </Card>
        <Card index={2}>
          <CardHead title="Appearance" icon={Palette} />
          <div className="sheet-stack">
            <Segmented label="Text size" options={FONT} value={s.fontSize} onChange={(id) => set({ fontSize: id })} />
            <Segmented label="Card density" options={DENSITY} value={s.density} onChange={(id) => set({ density: id })} />
            <Segmented label="Corner style" options={CORNERS} value={s.corners} onChange={(id) => set({ corners: id })} />
            <Segmented label="Animation" options={MOTION} value={s.animation} onChange={(id) => set({ animation: id })} />
            <Segmented label="Default chart range" options={RANGES} value={s.chartRange} onChange={(id) => set({ chartRange: id })} />
            <Toggle label="Haptic feedback" hint="Short vibrations on taps and success" checked={s.haptics} onChange={(v) => set({ haptics: v })} />
          </div>
        </Card>
        <WidgetsSection index={3} />
        <DataSection index={4} />
        <InstallCard index={5} />
        <Card index={6}>
          <CardHead title={'About ' + APP_NAME} icon={Info} />
          <p className="small muted">Version 1.0.0. Your data is stored only on this device.</p>
          <Notice tone="info" className="mt" title="Health information">BMI, body fat, energy and water figures are estimates and are not medical advice. BMI categories apply to adults only. Talk to a doctor before changing your diet or exercise.</Notice>
        </Card>
      </div>
    </>
  )
}
