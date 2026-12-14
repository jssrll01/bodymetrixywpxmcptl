export default function TextReveal({ text, as: Tag = 'span', className = '', step = 40, delay = 0 }) {
  const words = String(text).split(' ')
  return (
    <Tag className={'reveal ' + className} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} className="reveal-word" aria-hidden="true">
          <span style={{ animationDelay: `${delay + i * step}ms` }}>{w}</span>
          {i < words.length - 1 ? '\u00A0' : ''}
        </span>
      ))}
    </Tag>
  )
}
