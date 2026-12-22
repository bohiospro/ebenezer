const CACHE_NAME = 'ebenezer-captura-v3'
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './zxing.min.js',
  '../icon-192.png',
  '../icon-512.png',
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => {})
  )
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== CACHE_NAME)
          .map((k) => caches.delete(k))
      )
    )
  )
  self.clients.claim()
})

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) {
        // Actualizar en segundo plano si hay red, pero responder al instante desde caché offline
        fetch(event.request)
          .then((res) => {
            if (res && res.ok) {
              caches.open(CACHE_NAME).then((cache) => cache.put(event.request, res.clone()))
            }
          })
          .catch(() => {})
        return cached
      }
      return fetch(event.request)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone()
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy))
          }
          return res
        })
        .catch(() => caches.match('./index.html'))
    })
  )
})
