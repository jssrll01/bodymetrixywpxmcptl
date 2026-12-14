import { User, Dumbbell, Heart, Flame, Zap, Mountain, Bike, Leaf, Star, Sun, Moon, Smile } from 'lucide-react'
import { AVATARS } from '../../utils/constants'

const MAP = { user: User, dumbbell: Dumbbell, heart: Heart, flame: Flame, zap: Zap, mountain: Mountain, bike: Bike, leaf: Leaf, star: Star, sun: Sun, moon: Moon, smile: Smile }

export default function Avatar({ id = 'user', size = 44 }) {
  const Icon = MAP[id] || User
  return (
    <span className="avatar" style={{ width: size, height: size }}>
      <Icon size={Math.round(size * 0.5)} />
    </span>
  )
}
export function AvatarPicker({ value, onChange }) {
  return (
    <div className="avatar-grid" role="radiogroup" aria-label="Avatar">
      {AVATARS.map((a) => (
        <button key={a} type="button" role="radio" aria-checked={value === a} aria-label={a} className={'avatar-opt' + (value === a ? ' sel' : '')} onClick={() => onChange(a)}>
          <Avatar id={a} size={44} />
        </button>
      ))}
    </div>
  )
}
