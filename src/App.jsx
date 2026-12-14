import { lazy, useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import AppShell from './components/layout/AppShell'
import AchievementHost from './components/layout/AchievementHost'
import UpdatePrompt from './components/layout/UpdatePrompt'
import Splash from './components/ui/Splash'
import Onboarding from './pages/Onboarding'
import useRestrictions from './hooks/useRestrictions'
import { useStore } from './store/StoreContext'

const Dashboard = lazy(() => import('./pages/Dashboard'))
const Weight = lazy(() => import('./pages/Weight'))
const Bmi = lazy(() => import('./pages/Bmi'))
const Measurements = lazy(() => import('./pages/Measurements'))
const Charts = lazy(() => import('./pages/Charts'))
const Goals = lazy(() => import('./pages/Goals'))
const Transformation = lazy(() => import('./pages/Transformation'))
const Settings = lazy(() => import('./pages/Settings'))

export default function App() {
  useRestrictions()
  const { activeProfile } = useStore()
  const [splash, setSplash] = useState(() => document.documentElement.getAttribute('data-motion') !== 'off')
  return (
    <>
      {splash ? <Splash onDone={() => setSplash(false)} /> : null}
      <UpdatePrompt />
      {!activeProfile ? (
        <Onboarding />
      ) : (
        <>
          <AchievementHost />
          <Routes>
            <Route path="/welcome" element={<Onboarding adding />} />
            <Route element={<AppShell />}>
              <Route index element={<Dashboard />} />
              <Route path="weight" element={<Weight />} />
              <Route path="bmi" element={<Bmi />} />
              <Route path="measurements" element={<Measurements />} />
              <Route path="charts" element={<Charts />} />
              <Route path="goals" element={<Goals />} />
              <Route path="transformation" element={<Transformation />} />
              <Route path="settings" element={<Settings />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </>
      )}
    </>
  )
}
