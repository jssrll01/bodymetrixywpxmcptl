import { formatWeight, formatDelta } from './units'

const FONT = '"Manrope Variable", "Inter Variable", system-ui, sans-serif'

function rr(g, x, y, w, h, r) {
  g.beginPath()
  g.moveTo(x + r, y)
  g.arcTo(x + w, y, x + w, y + h, r)
  g.arcTo(x + w, y + h, x, y + h, r)
  g.arcTo(x, y + h, x, y, r)
  g.arcTo(x, y, x + w, y, r)
  g.closePath()
}

export async function renderSummary(o) {
  try { await document.fonts.load('800 48px "Manrope Variable"'); await document.fonts.load('600 32px "Inter Variable"') } catch (e) { /* fonts optional */ }
  const W = 1080
  const H = 1350
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const g = c.getContext('2d')
  g.fillStyle = '#EEF1F6'
  g.fillRect(0, 0, W, H)
  g.save()
  g.shadowColor = 'rgba(148,163,184,.55)'
  g.shadowBlur = 50
  g.shadowOffsetY = 20
  g.fillStyle = '#FFFFFF'
  rr(g, 60, 60, 960, 1230, 56)
  g.fill()
  g.restore()

  const lg = g.createLinearGradient(120, 120, 216, 216)
  lg.addColorStop(0, '#3B82F6')
  lg.addColorStop(1, '#1E3A8A')
  g.fillStyle = lg
  rr(g, 120, 120, 96, 96, 24)
  g.fill()
  const k = 96 / 64
  const px = (x) => 120 + x * k
  g.lineCap = 'round'
  g.lineJoin = 'round'
  g.strokeStyle = 'rgba(255,255,255,.3)'
  g.lineWidth = 4 * k
  g.beginPath(); g.arc(px(32), px(32), 18 * k, 0, Math.PI * 2); g.stroke()
  g.strokeStyle = '#FFFFFF'
  const a0 = (-200 * Math.PI) / 180
  g.beginPath(); g.arc(px(32), px(32), 18 * k, a0, a0 + 85 / 18); g.stroke()
  g.strokeStyle = '#F5C451'
  g.lineWidth = 3.4 * k
  g.beginPath(); g.moveTo(px(22), px(38)); g.lineTo(px(29), px(31)); g.lineTo(px(34), px(35)); g.lineTo(px(43), px(25)); g.stroke()
  g.beginPath(); g.moveTo(px(37), px(25)); g.lineTo(px(43), px(25)); g.lineTo(px(43), px(31)); g.stroke()

  g.textBaseline = 'alphabetic'
  g.fillStyle = '#1E3A8A'
  g.font = '800 44px ' + FONT
  g.fillText('BODYMETRIX', 240, 182)
  g.fillStyle = '#0F172A'
  g.font = '700 56px ' + FONT
  g.fillText(String(o.name || '').slice(0, 22), 120, 330)
  g.fillStyle = '#7C8AA0'
  g.font = '500 32px ' + FONT
  g.fillText(o.dateLabel || '', 120, 380)

  const hasW = o.includeWeight && o.startKg != null && o.currentKg != null
  g.fillStyle = '#475569'
  g.font = '600 32px ' + FONT
  g.fillText(hasW ? 'Change since start' : 'Weigh-ins logged', 120, 520)
  g.fillStyle = '#2563EB'
  g.font = '800 150px ' + FONT
  g.fillText(hasW ? formatDelta(o.currentKg - o.startKg, o.units) : String(o.logs), 120, 670)

  const tiles = hasW
    ? [['Start', formatWeight(o.startKg, o.units)], ['Now', formatWeight(o.currentKg, o.units)], ['Days', String(o.days)]]
    : [['Logs', String(o.logs)], ['Streak', String(o.streak)], ['Days', String(o.days)]]
  tiles.forEach((t, i) => {
    const x = 120 + i * 300
    g.fillStyle = '#EEF1F6'
    rr(g, x, 760, 270, 200, 28)
    g.fill()
    g.fillStyle = '#7C8AA0'
    g.font = '600 26px ' + FONT
    g.fillText(t[0], x + 24, 820)
    g.fillStyle = '#0F172A'
    g.font = '800 44px ' + FONT
    g.fillText(t[1], x + 24, 900)
  })

  if (o.goalPct != null) {
    g.fillStyle = '#475569'
    g.font = '600 28px ' + FONT
    g.fillText('Goal progress', 120, 1040)
    g.textAlign = 'right'
    g.fillText(Math.round(o.goalPct * 100) + '%', 960, 1040)
    g.textAlign = 'left'
    g.fillStyle = '#E8ECF2'
    rr(g, 120, 1066, 840, 28, 14)
    g.fill()
    if (o.goalPct > 0.01) {
      g.fillStyle = '#C8982B'
      rr(g, 120, 1066, Math.max(28, 840 * Math.min(1, o.goalPct)), 28, 14)
      g.fill()
    }
  }

  g.fillStyle = '#7C8AA0'
  g.font = '500 26px ' + FONT
  g.fillText('Estimates only. Not medical advice.', 120, 1200)
  return new Promise((res) => c.toBlob((b) => res(b), 'image/png'))
}
