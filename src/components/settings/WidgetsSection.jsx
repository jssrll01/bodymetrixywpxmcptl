import { ChevronUp, ChevronDown, Eye, EyeOff, LayoutGrid } from 'lucide-react'
import Card, { CardHead } from '../ui/Card'
import { useStore } from '../../store/StoreContext'
import { WIDGETS } from '../../utils/constants'

export default function WidgetsSection({ index }) {
  const { settings, actions } = useStore()
  const list = settings.widgets
  const move = (i, d) => {
    const j = i + d
    if (j < 0 || j >= list.length) return
    const n = [...list]
    const t = n[i]
    n[i] = n[j]
    n[j] = t
    actions.setWidgets(n)
  }
  const toggle = (i) => actions.setWidgets(list.map((w, k) => (k === i ? { ...w, visible: !w.visible } : w)))
  return (
    <Card index={index}>
      <CardHead title="Dashboard widgets" icon={LayoutGrid} />
      <p className="small muted">Reorder or hide what appears on your dashboard.</p>
      <div className="mt">
        {list.map((w, i) => {
          const meta = WIDGETS.find((x) => x.id === w.id)
          const label = meta ? meta.label : w.id
          return (
            <div key={w.id} className={'wd-row' + (w.visible ? '' : ' off')}>
              <span className="wd-name">{label}</span>
              <button type="button" className="icon-btn sm" aria-label={'Move ' + label + ' up'} disabled={i === 0} onClick={() => move(i, -1)}><ChevronUp size={16} /></button>
              <button type="button" className="icon-btn sm" aria-label={'Move ' + label + ' down'} disabled={i === list.length - 1} onClick={() => move(i, 1)}><ChevronDown size={16} /></button>
              <button type="button" className="icon-btn sm" aria-label={(w.visible ? 'Hide ' : 'Show ') + label} onClick={() => toggle(i)}>{w.visible ? <Eye size={16} /> : <EyeOff size={16} />}</button>
            </div>
          )
        })}
      </div>
    </Card>
  )
}
