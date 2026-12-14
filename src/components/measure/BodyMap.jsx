import { MEASURE_FIELDS } from '../../utils/constants'

const POS = { neck: [100, 62], shoulders: [58, 83], chest: [100, 110], waist: [100, 150], hips: [100, 186], arm: [42, 126], thigh: [82, 236], calf: [81, 306] }

export default function BodyMap({ values, selected, onSelect }) {
  return (
    <svg viewBox="0 0 200 360" className="bodymap" role="group" aria-label="Body map">
      <circle className="body-shape" cx="100" cy="30" r="20" />
      <rect className="body-shape" x="91" y="48" width="18" height="24" rx="6" />
      <path className="body-shape" d="M52 80 Q100 68 148 80 L140 150 Q146 170 138 196 L62 196 Q54 170 60 150 Z" />
      <path className="body-shape" d="M50 82 L34 150 L44 156 L60 98 Z" />
      <path className="body-shape" d="M150 82 L166 150 L156 156 L140 98 Z" />
      <path className="body-shape" d="M63 196 L99 196 L95 270 L91 346 L73 346 L68 270 Z" />
      <path className="body-shape" d="M101 196 L137 196 L132 270 L127 346 L109 346 L105 270 Z" />
      {MEASURE_FIELDS.map((fl) => {
        const [x, y] = POS[fl.id]
        const has = values[fl.id] != null
        const sel = selected === fl.id
        return (
          <g key={fl.id} role="button" tabIndex={0} aria-label={fl.label} style={{ cursor: 'pointer' }} onClick={() => onSelect(fl.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(fl.id) } }}>
            <circle cx={x} cy={y} r="16" fill="transparent" />
            <circle cx={x} cy={y} r={sel ? 8 : 6} className={'bm-dot' + (has ? ' has' : '') + (sel ? ' sel' : '')} />
            {sel ? <text x={x} y={y - 14} textAnchor="middle" className="tip-text">{fl.label}</text> : null}
          </g>
        )
      })}
    </svg>
  )
}
