/* Service worker Dounéa : site disponible hors connexion, installation en application (PWA). */
// changer VERSION vide l'ancien cache chez les visiteurs (fait en v10)
const VERSION = 'dounea-v2'
const SHELL = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './assets/img/logo.png', './assets/img/logo-white.png']

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== location.origin) return
  // jamais de cache pour l'administration, l'API, les fichiers envoyés depuis l'admin (uploads/),
  // la liste des emplacements (medias.json) et les vidéos (lecture en flux) :
  // un changement fait dans l'admin doit apparaître tout de suite sur le site
  if (/\/(admin|api|data|uploads)\//.test(url.pathname) || /\/medias\.json$/.test(url.pathname)) return
  if (/\.(mp4|webm|mov)$/i.test(url.pathname) || req.headers.has('range')) return

  // pages : réseau d'abord, cache si hors connexion
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone()
          caches.open(VERSION).then((c) => c.put('./index.html', copy))
          return res
        })
        .catch(() => caches.match('./index.html')),
    )
    return
  }

  // scripts, styles, images : cache d'abord, mis à jour en arrière-plan
  e.respondWith(
    caches.match(req).then((hit) => {
      const net = fetch(req)
        .then((res) => {
          if (res.ok && res.type === 'basic') {
            const copy = res.clone()
            caches.open(VERSION).then((c) => c.put(req, copy))
          }
          return res
        })
        .catch(() => hit)
      return hit || net
    }),
  )
})
