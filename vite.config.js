import fs from 'node:fs'
import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { MEDIAS } from './src/data/medias.js'

/*
 * medias.json : liste des emplacements d'images / vidéos (src/data/medias.js),
 * copiée dans le site pour que l'espace admin la lise (admin → « Images & vidéos »).
 */
const mediasJson = () => ({
  name: 'dounea-medias-json',
  // en développement (npm run dev)
  configureServer(server) {
    // « /admin/ » doit ouvrir l'espace admin (public/admin/index.html), pas le site React
    server.middlewares.use((req, _res, next) => {
      if (/^\/admin\/?(\?.*)?$/.test(req.url)) req.url = '/admin/index.html' + (req.url.split('?')[1] ? '?' + req.url.split('?')[1] : '')
      next()
    })
    server.middlewares.use('/medias.json', (_req, res) => {
      res.setHeader('Content-Type', 'application/json; charset=utf-8')
      res.end(JSON.stringify(MEDIAS))
    })
  },
  // au build (npm run build) : fichier dist/medias.json
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'medias.json', source: JSON.stringify(MEDIAS) })
  },
})

/*
 * Pendant « npm run dev », Vite n'exécute pas le PHP : les adresses /api/… et /uploads/…
 * sont transmises au premier serveur PHP qui répond, dans cet ordre :
 *   1. DOUNEA_API (si vous la définissez, ex. DOUNEA_API=http://localhost/mon-dossier)
 *   2. http://localhost:8000          → lancé avec « npm run api »
 *   3. http://localhost/dounea        → XAMPP, site copié dans C:\xampp\htdocs\dounea
 * Ainsi les demandes du formulaire arrivent bien dans l'admin, même en développement.
 */
const PHP_TARGETS = [process.env.DOUNEA_API, 'http://localhost:8000', 'http://localhost/dounea'].filter(Boolean)
const phpBridge = () => {
  let good = null // dernier serveur qui a répondu
  const readBody = (req) =>
    new Promise((ok) => {
      const parts = []
      req.on('data', (c) => parts.push(c))
      req.on('end', () => ok(Buffer.concat(parts)))
    })
  return {
    name: 'dounea-php-bridge',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!/^\/(api|uploads)\//.test(req.url)) return next()
        const body = ['GET', 'HEAD'].includes(req.method) ? undefined : await readBody(req)
        const headers = { ...req.headers }
        delete headers.host
        delete headers.connection
        delete headers['content-length']
        const order = good ? [good, ...PHP_TARGETS.filter((t) => t !== good)] : PHP_TARGETS
        for (const [i, target] of order.entries()) {
          let r
          try {
            r = await fetch(target + req.url, { method: req.method, headers, body, redirect: 'manual' })
          } catch {
            continue // serveur éteint : on essaie le suivant
          }
          if (r.status === 404 && i < order.length - 1) continue // dossier ou fichier absent sur ce serveur : on essaie le suivant
          if (req.url.startsWith('/api/')) good = target // on retient le serveur de l'API
          res.statusCode = r.status
          r.headers.forEach((v, k) => {
            if (!['content-encoding', 'content-length', 'transfer-encoding', 'connection', 'set-cookie'].includes(k)) res.setHeader(k, v)
          })
          const cookies = r.headers.getSetCookie?.() || []
          if (cookies.length) res.setHeader('set-cookie', cookies)
          res.end(Buffer.from(await r.arrayBuffer()))
          return
        }
        good = null
        res.statusCode = 502
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        res.end(JSON.stringify({ ok: false, error: "API PHP injoignable : démarrez XAMPP (Apache + MySQL) avec le site copié dans htdocs/dounea, ou lancez « npm run api »." }))
        server.config.logger.warn('[dounea] API PHP injoignable (' + PHP_TARGETS.join(', ') + ') : les demandes ne sont pas enregistrées.')
      })
    },
  }
}

/*
 * « npm run build » vide le dossier dist : les photos / vidéos envoyées depuis l'admin
 * lancé avec « npm run admin » (rangées dans dist/uploads) seraient effacées.
 * On les met de côté avant le build, puis on les remet dans dist/uploads.
 */
const keepUploads = () => {
  const dir = path.resolve('dist/uploads')
  const keep = path.resolve('.uploads-sauvegarde')
  return {
    name: 'dounea-keep-uploads',
    apply: 'build',
    buildStart() {
      if (fs.existsSync(dir) && !fs.existsSync(keep)) fs.cpSync(dir, keep, { recursive: true })
    },
    closeBundle() {
      if (!fs.existsSync(keep)) return
      fs.cpSync(keep, dir, { recursive: true, force: false }) // sans écraser les fichiers du nouveau build
      fs.rmSync(keep, { recursive: true, force: true })
    },
  }
}

// base './' : le build fonctionne aussi dans un sous-dossier (ex. http://localhost/dounea/ avec XAMPP)
export default defineConfig({
  base: './',
  plugins: [react(), mediasJson(), phpBridge(), keepUploads()],
})
