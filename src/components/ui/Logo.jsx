export default function Logo({ size = 72, boxed = true }) {
  const id = 'bmg' + size
  const fg = boxed ? '#FFFFFF' : '#2563EB'
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="BODYMETRIX">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3B82F6" />
          <stop offset="1" stopColor="#1E3A8A" />
        </linearGradient>
      </defs>
      {boxed ? <rect width="64" height="64" rx="16" fill={`url(#${id})`} /> : null}
      <circle cx="32" cy="32" r="25" fill="none" stroke={fg} strokeOpacity=".55" strokeWidth="3" strokeDasharray="1.1 3.263" />
      <circle cx="32" cy="32" r="18" fill="none" stroke={fg} strokeOpacity=".3" strokeWidth="4" />
      <circle cx="32" cy="32" r="18" fill="none" stroke={fg} strokeWidth="4" strokeLinecap="round" strokeDasharray="85 113" transform="rotate(-200 32 32)" />
      <path d="M22 38 L29 31 L34 35 L43 25" fill="none" stroke="#F5C451" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M37 25 H43 V31" fill="none" stroke="#F5C451" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
