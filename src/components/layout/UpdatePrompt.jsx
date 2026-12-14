import { RefreshCw } from 'lucide-react'
import Button from '../ui/Button'
import { usePwa, applyUpdate } from '../../pwa/pwa'

export default function UpdatePrompt() {
  const { update } = usePwa()
  if (!update) return null
  return (
    <div className="update-bar" role="status">
      <RefreshCw size={18} />
      <span className="grow">A new version is ready.</span>
      <Button size="sm" onClick={() => applyUpdate()}>Update</Button>
    </div>
  )
}
