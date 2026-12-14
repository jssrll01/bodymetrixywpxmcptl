const BUILD = '__BUILD_ID__'
const CACHE = 'bodymetrix-' + BUILD
const SHELL = ['/', '/manifest.webmanifest', '/favicon.svg', '/icon-192.png']
let PRE = []
try { PRE = JSON.parse('__PRECACHE_JSON__') } catch (e) { PRE = [] }

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE)
    await Promise.all(SHELL.concat(PRE).map((u) => c.add(new Request(u, { cache: 'reload' })).catch(() => {})))
  })())
})
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys()
    await Promise.all(keys.filter((k) => k.indexOf('bodymetrix-') === 0 && k !== CACHE).map((k) => caches.delete(k)))
    await self.clients.claim()
  })())
})
self.addEventListener('message', (e) => { if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting() })
self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      try {
        const net = await fetch(req)
        if (net.ok) { const c = await caches.open(CACHE); c.put('/', net.clone()) }
        return net
      } catch (err) {
        const hit = await caches.match('/')
        return hit || Response.error()
      }
    })())
    return
  }
  e.respondWith((async () => {
    const hit = await caches.match(req)
    if (hit) return hit
    try {
      const net = await fetch(req)
      if (net.ok) { const c = await caches.open(CACHE); c.put(req, net.clone()) }
      return net
    } catch (err) { return Response.error() }
  })())
})
