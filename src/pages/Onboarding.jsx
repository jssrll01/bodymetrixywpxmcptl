import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, ShieldCheck } from 'lucide-react'
import Logo from '../components/ui/Logo'
import TextReveal from '../components/ui/TextReveal'
import Button from '../components/ui/Button'
import Notice from '../components/ui/Notice'
import Chips from '../components/ui/Chips'
import Segmented from '../components/ui/Segmented'
import { AvatarPicker } from '../components/ui/Avatar'
import { TextInput, NumberInput } from '../components/ui/Fields'
import { useToast } from '../components/ui/Toast'
import HeightInput from '../components/forms/HeightInput'
import { useStore } from '../store/StoreContext'
import useFormatters from '../hooks/useFormatters'
import { ACTIVITY_LEVELS, SEX_OPTIONS } from '../utils/constants'
import { todayISO } from '../utils/dates'
import { round } from '../utils/units'

const STEPS = 6

export default function Onboarding({ adding = false }) {
  const { actions } = useStore()
  const f = useFormatters()
  const toast = useToast()
  const nav = useNavigate()
  const [step, setStep] = useState(0)
  const [name, setName] = useState('')
  const [avatar, setAvatar] = useState('user')
  const [age, setAge] = useState('30')
  const [sex, setSex] = useState('female')
  const [cm, setCm] = useState(170)
  const [activity, setActivity] = useState('light')
  const [w, setW] = useState('')
  const [err, setErr] = useState('')

  const validate = () => {
    let m = ''
    if (step === 1 && !name.trim()) m = 'Please enter a name.'
    if (step === 2) { const a = parseInt(age, 10); if (!(a >= 10 && a <= 110)) m = 'Enter an age between 10 and 110.' }
    if (step === 3 && !(cm >= 80 && cm <= 250)) m = 'Enter a realistic height.'
    if (step === 5 && w !== '') { const kg = f.wIn(w); if (!(kg > 20 && kg < 500)) m = 'Enter a realistic weight, or leave it empty.' }
    setErr(m)
    return !m
  }
  const finish = () => {
    actions.addProfile({ name: name.trim(), avatar, age: parseInt(age, 10), sex, heightCm: round(cm, 1), activity })
    if (w !== '') actions.addWeight({ date: todayISO(), kg: round(f.wIn(w), 2), time: 'morning' })
    toast.success('Profile ready', 'Welcome, ' + name.trim())
    nav('/', { replace: true })
  }
  const next = () => {
    if (!validate()) return
    if (step < STEPS - 1) setStep(step + 1)
    else finish()
  }
  const back = () => {
    setErr('')
    if (step === 0) { if (adding) nav(-1) } else setStep(step - 1)
  }
  const ageNum = parseInt(age, 10)

  return (
    <div className="ob">
      <div className="meter" aria-hidden="true"><i style={{ width: ((step + 1) / STEPS) * 100 + '%' }} /></div>
      <div className="ob-body page" key={step}>
        {step === 0 ? (
          <div className="ob-hero">
            <Logo size={88} />
            <TextReveal as="h1" className="page-title" text="Welcome to BODYMETRIX" />
            <p className="muted">Track your weight, body measurements and progress in one calm place. Everything stays on this device.</p>
            <Notice tone="info" title="Estimates, not medical advice">BMI, body fat and energy figures are estimates. Talk to a doctor before making health decisions.</Notice>
          </div>
        ) : null}
        {step === 1 ? (
          <>
            <h1 className="page-title">What should we call you?</h1>
            <TextInput label="Name" value={name} onChange={(v) => { setName(v); setErr('') }} error={err} maxLength={40} placeholder="Your name" autoComplete="off" />
            <div className="field"><span className="field-label">Pick an avatar</span><AvatarPicker value={avatar} onChange={setAvatar} /></div>
          </>
        ) : null}
        {step === 2 ? (
          <>
            <h1 className="page-title">About you</h1>
            <NumberInput label="Age" suffix="years" value={age} onChange={(v) => { setAge(v.split('.')[0]); setErr('') }} error={err} />
            <Chips label="Sex" options={SEX_OPTIONS} value={sex} onChange={setSex} />
            <p className="small-note">Used only for estimates such as resting energy.</p>
          </>
        ) : null}
        {step === 3 ? (
          <>
            <h1 className="page-title">Units and height</h1>
            <Segmented label="Units" options={[{ id: 'metric', label: 'Metric (kg, cm)' }, { id: 'imperial', label: 'Imperial (lb, ft)' }]} value={f.units} onChange={(id) => { actions.updateSettings({ units: id }); setW('') }} />
            <HeightInput key={f.units} valueCm={cm} onChange={(v) => { setCm(v); setErr('') }} error={err} />
          </>
        ) : null}
        {step === 4 ? (
          <>
            <h1 className="page-title">How active are you?</h1>
            <ul className="option-list">
              {ACTIVITY_LEVELS.map((a) => (
                <li key={a.id}>
                  <button type="button" className={'option' + (a.id === activity ? ' sel' : '')} onClick={() => setActivity(a.id)}>
                    <span>{a.label}<small>{a.hint}</small></span>
                    {a.id === activity ? <Check size={18} /> : null}
                  </button>
                </li>
              ))}
            </ul>
          </>
        ) : null}
        {step === 5 ? (
          <>
            <h1 className="page-title">Starting weight</h1>
            <NumberInput label="Current weight (optional)" suffix={f.wUnit} value={w} onChange={(v) => { setW(v); setErr('') }} error={err} hint="You can also log this later." />
            {ageNum < 18 ? <Notice tone="warning" title="Under 18">BMI categories are for adults only. Please ask a doctor about healthy weight for your age.</Notice> : (
              <Notice tone="info" title="Private by design"><span className="row"><ShieldCheck size={16} /> Your data never leaves this device.</span></Notice>
            )}
          </>
        ) : null}
      </div>
      <div className="ob-foot">
        {step > 0 || adding ? <Button variant="secondary" icon={ArrowLeft} onClick={back}>Back</Button> : null}
        <Button iconRight={step === STEPS - 1 ? Check : ArrowRight} onClick={next}>{step === 0 ? 'Get started' : step === STEPS - 1 ? 'Finish' : 'Next'}</Button>
      </div>
    </div>
  )
}
