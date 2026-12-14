import { useLocation, useNavigate } from 'react-router-dom'
import { Calculator, Ruler, Camera, Settings, ChevronRight } from 'lucide-react'
import Sheet from '../ui/Sheet'

export const MORE_LINKS = [
  { to: '/bmi', label: 'BMI and body metrics', hint: 'Calculator, gauge, estimates', icon: Calculator },
  { to: '/measurements', label: 'Measurements', hint: 'Tape logs and body map', icon: Ruler },
  { to: '/transformation', label: 'Transformation', hint: 'Photos, timeline, before and after', icon: Camera },
  { to: '/settings', label: 'Settings', hint: 'Profiles, units, data and look', icon: Settings }
]

export default function MoreSheet({ open, onClose }) {
  const nav = useNavigate()
  const loc = useLocation()
  return (
    <Sheet open={open} onClose={onClose} title="More">
      <div className="more-list">
        {MORE_LINKS.map(({ to, label, hint, icon: Icon }) => (
          <button key={to} type="button" className={'more-link' + (loc.pathname.startsWith(to) ? ' active' : '')} onClick={() => { onClose(); nav(to) }}>
            <span className="more-ico"><Icon size={20} /></span>
            <span className="grow"><span className="more-name">{label}</span><span className="more-hint">{hint}</span></span>
            <ChevronRight size={18} className="faint" />
          </button>
        ))}
      </div>
    </Sheet>
  )
}
