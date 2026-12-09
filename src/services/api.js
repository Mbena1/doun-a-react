/**
 * LIAISON AVEC L'ESPACE ADMINISTRATEUR (dossier public/api, en PHP)
 *
 * Si le site est hébergé avec l'API :
 *   - connectApi()   récupère les prestations, les prix, les images / vidéos et les coordonnées gérés
 *                    dans l'admin (rappelée automatiquement : voir hooks/useAdminApi.js)
 *   - ensureApi()    vérifie que l'API répond juste avant l'envoi d'une demande
 *   - sendBooking()  enregistre une demande de réservation : renvoie la référence,
 *                    le lien du bon PDF et si le bon a été envoyé par e-mail au client
 *   - track()        compte les visites de pages et les clics WhatsApp / appel / e-mail
 * Sans l'API (ex. en local avec « npm run dev »), tout reste sur les valeurs par défaut.
 */
import { PACKS, PRESTA } from '../data/catalogue'
import { makeCatalog } from '../context/CatalogContext'
import { makeMedia } from '../context/MediaContext'
import { makeContact } from '../context/ContactContext'

const API_URL = 'api/index.php'
export const api = { url: null } // url renseignée seulement si l'API a répondu

/* ---------- Statistiques (sans cookie) ---------- */
export function track(page, type) {
  if (!api.url) return
  try {
    fetch(api.url + '?a=track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ page, type }),
      keepalive: true,
    }).catch(() => {})
  } catch {
    /* statistiques facultatives : on ignore les erreurs */
  }
}

/* ---------- Catalogue géré dans l'admin ---------- */
const range = (a, b) => (a ? (b ? [+a, +b] : [+a]) : null)

export async function connectApi() {
  try {
    const r = await fetch(API_URL + '?a=prices', { cache: 'no-store' })
    // une page HTML ou du code PHP brut (ex. « npm run dev » sans API) ne compte pas
    if (!(r.headers.get('content-type') || '').includes('json')) return null
    if (!r.ok) return null
    const j = await r.json()
    if (!j.ok || !Array.isArray(j.items)) return null
    api.url = API_URL

    // on garde les icônes et images d'origine pour les prestations connues
    const old = Object.fromEntries([...PRESTA, ...PACKS].map((p) => [p.id, p]))
    const map = (x) => {
      const o = old[x.id] || {}
      return {
        ...o,
        id: String(x.id),
        cat: x.kind === 'pack' ? undefined : String(x.cat),
        ic: o.ic || { reflexo: 'i-foot', massage: 'i-hand', kine: 'i-body' }[x.cat] || 'i-leaf',
        n: String(x.name),
        s: String(x.sub || ''),
        p: String(x.sub || ''),
        d: String(x.duration || ''),
        cab: range(x.cab_min, x.cab_max),
        dom: range(x.dom_min, x.dom_max),
        img: o.img || 'assets/img/huile.jpg',
        sig: !!o.sig,
      }
    }
    const presta = j.items.filter((x) => x.kind !== 'pack').map(map)
    const packs = j.items.filter((x) => x.kind === 'pack').map(map)
    const media = makeMedia(j.media && typeof j.media === 'object' ? j.media : {})
    // image d'un pack : celle choisie dans l'admin (emplacement « pack-<id> »)
    packs.forEach((p) => {
      const m = media.one('pack-' + p.id)
      if (m.src) p.img = m.src
    })
    const contact = makeContact(j.site && typeof j.site === 'object' ? j.site : {}) // coordonnées réglées dans l'admin
    // « empreinte » des données : permet de savoir si l'admin a changé quelque chose depuis le dernier chargement
    const sig = JSON.stringify([j.items, j.media, j.site])
    return { catalog: makeCatalog(presta.length ? presta : PRESTA, packs), media, contact, sig }
  } catch {
    return null // pas d'API (site statique ou développement local)
  }
}

/* ---------- L'API est-elle joignable ? (nouvel essai juste avant un envoi) ---------- */
export async function ensureApi() {
  if (api.url) return true
  try {
    const ctrl = new AbortController()
    const t = setTimeout(() => ctrl.abort(), 5000)
    const r = await fetch(API_URL + '?a=ping', { cache: 'no-store', signal: ctrl.signal })
    clearTimeout(t)
    const j = (r.headers.get('content-type') || '').includes('json') ? await r.json() : null
    if (j && j.ok) api.url = API_URL
  } catch {
    /* pas d'API : la demande part seulement par WhatsApp / SMS / e-mail */
  }
  return !!api.url
}

/* ---------- Envoi d'une demande de réservation ---------- */
export async function sendBooking(payload) {
  let r, j
  try {
    r = await fetch(api.url + '?a=reserve', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    j = await r.json()
  } catch {
    return null // réseau ou serveur indisponible : la demande part quand même par WhatsApp / SMS / e-mail
  }
  // erreur de saisie (4xx) : message affiché au visiteur ; panne serveur (5xx) : on continue sans enregistrement
  if (!j.ok) {
    if (r.status >= 500) return null
    throw new Error(j.error || 'Envoi impossible.')
  }
  // ex. { ref: 'DN-2612-001', pdf: 'https://…/api/index.php?a=pdf&ref=…', mailed: true }
  return { ref: j.ref, pdf: j.pdf || null, mailed: !!j.mailed }
}
