import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { LayoutDashboard, Scale, Activity, Target, LayoutGrid } from 'lucide-react'
import MoreSheet, { MORE_LINKS } from './MoreSheet'
import { haptic } from '../../utils/haptics'

const ITEMS = [
  { to: '/', label: 'Home', icon: LayoutDashboard, end: true },
  { to: '/weight', label: 'Weight', icon: Scale },
  { to: '/charts', label: 'Charts', icon: Activity },
  { to: '/goals', label: 'Goals', icon: Target }
]

export default function BottomNav() {
  const [more, setMore] = useState(false)
  const loc = useLocation()
  const moreActive = MORE_LINKS.some((l) => loc.pathname.startsWith(l.to))
  return (
    <>
      <nav className="bottom-nav" aria-label="Main">
        <div className="bottom-nav-in">
          {ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => 'nav-item' + (isActive ? ' active' : '')} onClick={() => haptic('tap')}>
              <span className="nav-ico"><Icon size={22} /></span>
              <span>{label}</span>
            </NavLink>
          ))}
          <button type="button" className={'nav-item' + (moreActive ? ' active' : '')} onClick={() => { haptic('tap'); setMore(true) }}>
            <span className="nav-ico"><LayoutGrid size={22} /></span>
            <span>More</span>
          </button>
        </div>
      </nav>
      <MoreSheet open={more} onClose={() => setMore(false)} />
    </>
  )
}
