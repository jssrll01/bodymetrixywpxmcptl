import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import path from 'node:path'

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]))

const swStamp = () => ({
  name: 'bodymetrix-sw-stamp',
  apply: 'build',
  closeBundle() {
    const sw = path.resolve('dist/sw.js')
    if (!fs.existsSync(sw)) return
    const dir = path.resolve('dist/assets')
    const files = fs.existsSync(dir) ? walk(dir).map((f) => '/' + path.relative(path.resolve('dist'), f).split(path.sep).join('/')) : []
    const keep = files.filter((f) => /\.(js|css)$/.test(f) || /latin.*\.woff2$/.test(f))
    const out = fs.readFileSync(sw, 'utf8').replace('__BUILD_ID__', String(Date.now())).replace('__PRECACHE_JSON__', JSON.stringify(keep))
    fs.writeFileSync(sw, out)
  }
})

export default defineConfig({
  plugins: [react(), swStamp()],
  build: { target: 'es2019', chunkSizeWarningLimit: 900 },
  server: { host: true }
})
