import { useNavigate } from 'react-router-dom'
import { Plus, Check } from 'lucide-react'
import Sheet from '../ui/Sheet'
import Button from '../ui/Button'
import Avatar from '../ui/Avatar'
import { useStore } from '../../store/StoreContext'

export default function ProfileSwitcher({ open, onClose }) {
  const { profiles, activeProfile, actions } = useStore()
  const nav = useNavigate()
  return (
    <Sheet open={open} onClose={onClose} title="Profiles" footer={<Button icon={Plus} onClick={() => { onClose(); nav('/welcome') }}>Add profile</Button>}>
      <ul className="option-list">
        {profiles.map((p) => (
          <li key={p.id}>
            <button type="button" className={'option' + (activeProfile && p.id === activeProfile.id ? ' sel' : '')} onClick={() => { actions.switchProfile(p.id); onClose() }}>
              <span className="row"><Avatar id={p.avatar} size={36} /><span>{p.name}<small>{p.age} years</small></span></span>
              {activeProfile && p.id === activeProfile.id ? <Check size={18} /> : null}
            </button>
          </li>
        ))}
      </ul>
    </Sheet>
  )
}
