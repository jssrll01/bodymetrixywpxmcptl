import fs from 'node:fs'
import path from 'node:path'
const exts = ['', '.js', '.jsx', '.css', '.json']
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]))
let bad = 0
for (const f of walk('src').filter((x) => /\.jsx?$/.test(x))) {
  const s = fs.readFileSync(f, 'utf8')
  for (const m of s.matchAll(/(?:from|import)\s*\(?\s*['"](\.[^'"]+)['"]/g)) {
    const t = path.resolve(path.dirname(f), m[1])
    if (!exts.some((e) => fs.existsSync(t + e) && fs.statSync(t + e).isFile())) { console.log('UNRESOLVED', f, '->', m[1]); bad++ }
  }
}
console.log(bad ? 'IMPORT CHECK: ' + bad + ' problem(s)' : 'IMPORT CHECK: ok')
