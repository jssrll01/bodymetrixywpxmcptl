import { useNavigate } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import TextReveal from '../ui/TextReveal'

export default function PageHeader({ title, subtitle, back = false, right }) {
  const nav = useNavigate()
  return (
    <header className="page-head">
      {back ? <button type="button" className="icon-btn" aria-label="Back" onClick={() => nav(-1)}><ChevronLeft size={22} /></button> : null}
      <div className="grow">
        <TextReveal as="h1" className="page-title" text={title} />
        {subtitle ? <p className="page-sub">{subtitle}</p> : null}
      </div>
      {right ? <div>{right}</div> : null}
    </header>
  )
}
