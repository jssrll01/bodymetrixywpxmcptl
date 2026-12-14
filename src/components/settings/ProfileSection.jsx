import { useEffect, useState } from 'react'
import { Pencil, Users, Trash2 } from 'lucide-react'
import Card, { CardHead } from '../ui/Card'
import Button from '../ui/Button'
import Sheet from '../ui/Sheet'
import Chips from '../ui/Chips'
import Select from '../ui/Select'
import Avatar, { AvatarPicker } from '../ui/Avatar'
import Notice from '../ui/Notice'
import { ConfirmDialog } from '../ui/Dialog'
import { TextInput, NumberInput } from '../ui/Fields'
import { useToast } from '../ui/Toast'
import HeightInput from '../forms/HeightInput'
import ProfileSwitcher from '../layout/ProfileSwitcher'
import { useStore } from '../../store/StoreContext'
import useFormatters from '../../hooks/useFormatters'
import { ACTIVITY_LEVELS, SEX_OPTIONS } from '../../utils/constants'
import { round } from '../../utils/units'

export default function ProfileSection({ index }) {
  const { activeProfile: p, profiles, actions } = useStore()
  const f = useFormatters()
  const toast = useToast()
  const [edit, setEdit] = useState(false)
  const [sw, setSw] = useState(false)
  const [del, setDel] = useState(false)
  const [name, setName] = useState('')
  const [avatar, setAvatar] = useState('user')
  const [age, setAge] = useState('30')
  const [sex, setSex] = useState('other')
  const [cm, setCm] = useState(170)
  const [activity, setActivity] = useState('light')
  const [err, setErr] = useState('')

  useEffect(() => {
    if (!edit) return
    setName(p.name); setAvatar(p.avatar); setAge(String(p.age)); setSex(p.sex); setCm(p.heightCm); setActivity(p.activity); setErr('')
  }, [edit])

  const save = () => {
    const a = parseInt(age, 10)
    if (!name.trim()) { setErr('Please enter a name.'); return }
    if (!(a >= 10 && a <= 110)) { setErr('Enter an age between 10 and 110.'); return }
    if (!(cm >= 80 && cm <= 250)) { setErr('Enter a realistic height.'); return }
    actions.updateProfile(p.id, { name: name.trim(), avatar, age: a, sex, heightCm: round(cm, 1), activity })
    toast.success('Profile updated')
    setEdit(false)
  }

  return (
    <Card index={index}>
      <CardHead title="Profile" icon={Users} right={<button type="button" className="icon-btn sm" aria-label="Edit profile" onClick={() => setEdit(true)}><Pencil size={16} /></button>} />
      <div className="row">
        <Avatar id={p.avatar} size={52} />
        <div className="grow"><div className="strong">{p.name}</div><div className="small muted">{p.age} years · {f.fh(p.heightCm)}</div></div>
      </div>
      <div className="row mt wrap">
        <Button size="sm" variant="secondary" onClick={() => setSw(true)}>Switch or add ({profiles.length})</Button>
        <Button size="sm" variant="danger" icon={Trash2} onClick={() => setDel(true)}>Delete profile</Button>
      </div>
      <Sheet open={edit} onClose={() => setEdit(false)} title="Edit profile" footer={<><Button variant="secondary" onClick={() => setEdit(false)}>Cancel</Button><Button onClick={save}>Save</Button></>}>
        <div className="sheet-stack">
          <TextInput label="Name" value={name} onChange={setName} maxLength={40} />
          <div className="field"><span className="field-label">Avatar</span><AvatarPicker value={avatar} onChange={setAvatar} /></div>
          <NumberInput label="Age" suffix="years" value={age} onChange={(v) => setAge(v.split('.')[0])} />
          <Chips label="Sex" options={SEX_OPTIONS} value={sex} onChange={setSex} />
          <HeightInput key={f.units + (edit ? 'o' : 'c')} valueCm={cm} onChange={setCm} />
          <Select label="Activity level" value={activity} options={ACTIVITY_LEVELS} onChange={setActivity} />
          {err ? <Notice tone="danger">{err}</Notice> : null}
        </div>
      </Sheet>
      <ProfileSwitcher open={sw} onClose={() => setSw(false)} />
      <ConfirmDialog open={del} onClose={() => setDel(false)} onConfirm={() => { actions.deleteProfile(p.id); toast.success('Profile deleted') }} title={'Delete ' + p.name + '?'} message="All weigh-ins, measurements, goals and photos for this profile will be removed from this device. Export a backup first if you might need them." confirmLabel="Delete" />
    </Card>
  )
}
