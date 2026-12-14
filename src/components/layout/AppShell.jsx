import { Suspense, useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import BottomNav from './BottomNav'
import ReminderHost from './ReminderHost'
import Notice from '../ui/Notice'
import { PageSkeleton } from '../ui/Skeleton'
import { useStore } from '../../store/StoreContext'

const NOTICES = {
  restored: ['warning', 'Data restored', 'Your saved data was damaged, so the latest daily backup was restored.'],
  corrupt: ['danger', 'Saved data unreadable', 'Your saved data could not be read, so the app started fresh. A copy was kept aside if space allowed.'],
  unavailable: ['danger', 'Storage blocked', 'This browser blocks local storage, so changes will not be saved.']
}
const SAVE = {
  full: ['Storage is full', 'New changes are not being saved. Export your data or remove photos to free space.'],
  error: ['Changes not saved', 'Something stopped the app from saving. Export your data to be safe.']
}

export default function AppShell() {
  const loc = useLocation()
  const { saveError, notice, clearNotice } = useStore()
  useEffect(() => { window.scrollTo(0, 0) }, [loc.pathname])
  const n = notice ? NOTICES[notice] : null
  const s = saveError ? SAVE[saveError] : null
  return (
    <div className="shell">
      <main className="shell-main">
        {n || s ? (
          <div className="shell-notices">
            {n ? <Notice tone={n[0]} title={n[1]} onClose={clearNotice}>{n[2]}</Notice> : null}
            {s ? <Notice tone="danger" title={s[0]}>{s[1]}</Notice> : null}
          </div>
        ) : null}
        <div className="page" key={loc.pathname}>
          <Suspense fallback={<PageSkeleton />}>
            <Outlet />
          </Suspense>
        </div>
      </main>
      <BottomNav />
      <ReminderHost />
    </div>
  )
}
