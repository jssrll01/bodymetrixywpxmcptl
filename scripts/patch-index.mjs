import fs from 'node:fs'
let s = fs.readFileSync('index.html', 'utf8')
if (s.includes('apple-touch-icon-152')) { console.log('index.html already patched') } else {
  const re = /(<link rel="apple-touch-icon" href="\/apple-touch-icon\.png" \/>)/
  if (!re.test(s)) console.log('index.html not patched (optional, skipped)')
  else {
    s = s.replace(re, '$1\n<link rel="apple-touch-icon" sizes="152x152" href="/apple-touch-icon-152.png" />\n<link rel="apple-touch-icon" sizes="167x167" href="/apple-touch-icon-167.png" />\n<link rel="apple-touch-icon" sizes="120x120" href="/apple-touch-icon-120.png" />')
    fs.writeFileSync('index.html', s)
    console.log('index.html patched')
  }
}
