import fs from 'node:fs'
import zlib from 'node:zlib'

const table = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0 } return t })()
const crc32 = (b) => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = table[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0 }
const chunk = (type, data) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length)
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data])
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td))
  return Buffer.concat([len, td, crc])
}
function png(w, h, rgba) {
  const raw = Buffer.alloc((w * 4 + 1) * h)
  for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4) }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))])
}

const hex = (s) => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)]
const C1 = hex('#3B82F6'), C2 = hex('#1E3A8A'), GOLD = hex('#F5C451'), WHITE = [255, 255, 255]
const over = (d, rgb, a) => { const ia = 1 - a; d[0] = rgb[0] * a + d[0] * ia; d[1] = rgb[1] * a + d[1] * ia; d[2] = rgb[2] * a + d[2] * ia; d[3] = a + d[3] * ia }
const inRR = (x, y, r) => { const cx = Math.min(Math.max(x, r), 64 - r), cy = Math.min(Math.max(y, r), 64 - r); return (x - cx) ** 2 + (y - cy) ** 2 <= r * r }
const dseg = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay; const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy))); return Math.hypot(px - (ax + t * dx), py - (ay + t * dy)) }
const SPAN = (85 / 18) * 180 / Math.PI
const SEGS = [[22, 38, 29, 31], [29, 31, 34, 35], [34, 35, 43, 25], [37, 25, 43, 25], [43, 25, 43, 31]]

function shade(X, Y, o) {
  const d = [0, 0, 0, 0]
  if (o.full || inRR(X, Y, 16)) { const t = (X + Y) / 128; over(d, [0, 1, 2].map((i) => C1[i] + (C2[i] - C1[i]) * t), 1) } else return d
  const x = 32 + (X - 32) / o.scale, y = 32 + (Y - 32) / o.scale
  const dx = x - 32, dy = y - 32, r = Math.hypot(dx, dy)
  const rw = o.simple ? 2.6 : 2
  if (!o.simple && Math.abs(r - 25) <= 1.5) {
    const ang = (Math.atan2(dy, dx) + 2 * Math.PI) % (2 * Math.PI)
    if ((ang * 25) % 4.363 < 1.1) over(d, WHITE, 0.55)
  }
  if (Math.abs(r - 18) <= rw) over(d, WHITE, 0.3)
  const deg = (Math.atan2(dy, dx) * 180) / Math.PI
  const rel = (((deg + 200) % 360) + 360) % 360
  const cap = (a0) => { const a = (a0 * Math.PI) / 180; return Math.hypot(x - (32 + 18 * Math.cos(a)), y - (32 + 18 * Math.sin(a))) <= rw }
  if ((Math.abs(r - 18) <= rw && rel <= SPAN) || cap(-200) || cap(-200 + SPAN)) over(d, WHITE, 1)
  const gw = o.simple ? 2.2 : 1.7
  if (SEGS.some((s) => dseg(x, y, s[0], s[1], s[2], s[3]) <= gw)) over(d, GOLD, 1)
  return d
}

function render(size, o) {
  const buf = Buffer.alloc(size * size * 4)
  const SS = size >= 256 ? 3 : 4
  const n = SS * SS
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const acc = [0, 0, 0, 0]
      for (let sy = 0; sy < SS; sy++) {
        for (let sx = 0; sx < SS; sx++) {
          const c = shade(((px + (sx + 0.5) / SS) / size) * 64, ((py + (sy + 0.5) / SS) / size) * 64, o)
          acc[0] += c[0]; acc[1] += c[1]; acc[2] += c[2]; acc[3] += c[3]
        }
      }
      const a = acc[3] / n
      const i = (py * size + px) * 4
      if (a > 0) {
        buf[i] = Math.min(255, Math.round(acc[0] / n / a))
        buf[i + 1] = Math.min(255, Math.round(acc[1] / n / a))
        buf[i + 2] = Math.min(255, Math.round(acc[2] / n / a))
        buf[i + 3] = Math.round(a * 255)
      }
    }
  }
  return png(size, size, buf)
}

function ico(list) {
  const head = Buffer.alloc(6)
  head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(list.length, 4)
  let off = 6 + 16 * list.length
  const dirs = list.map((e) => {
    const d = Buffer.alloc(16)
    d[0] = e.size >= 256 ? 0 : e.size; d[1] = d[0]
    d.writeUInt16LE(1, 4); d.writeUInt16LE(32, 6); d.writeUInt32LE(e.data.length, 8); d.writeUInt32LE(off, 12)
    off += e.data.length
    return d
  })
  return Buffer.concat([head, ...dirs, ...list.map((e) => e.data)])
}

const out = (name, buf) => { fs.writeFileSync('public/' + name, buf); console.log('wrote', name, buf.length, 'bytes') }
const any = { scale: 1, full: false }
const full = { scale: 1, full: true }
out('icon-192.png', render(192, any))
out('icon-512.png', render(512, any))
out('icon-maskable-512.png', render(512, { scale: 0.8, full: true }))
out('apple-touch-icon.png', render(180, full))
;[120, 152, 167].forEach((s) => out('apple-touch-icon-' + s + '.png', render(s, full)))
const small = (s) => render(s, { scale: 1, full: false, simple: s <= 32 })
out('favicon-32.png', small(32))
out('favicon.ico', ico([{ size: 16, data: small(16) }, { size: 32, data: small(32) }, { size: 48, data: small(48) }]))
