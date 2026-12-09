/**
 * CONNEXION À L'ESPACE ADMINISTRATEUR
 * Au démarrage, essaie de joindre l'API (public/api) :
 *  - si elle répond : les prix, images, vidéos et coordonnées de l'admin remplacent ceux par défaut
 *  - les clics WhatsApp, appel et e-mail sont comptés pour les statistiques
 *
 * MISE À JOUR EN DIRECT : le site relit l'API (sans recharger la page)
 *  - aussitôt qu'un changement est enregistré dans l'admin ouvert dans le même navigateur
 *    (message « dounea » envoyé par admin.js : BroadcastChannel + localStorage) ;
 *  - quand on revient sur l'onglet du site (focus / onglet de nouveau visible) ;
 *  - toutes les 60 secondes tant que l'onglet est affiché (changement fait sur un autre appareil).
 * Les sections ne sont redessinées que si quelque chose a réellement changé (empreinte « sig »).
 */
import { useEffect, useState } from 'react'
import { DEFAULT_CATALOG } from '../context/CatalogContext'
import { DEFAULT_MEDIA } from '../context/MediaContext'
import { DEFAULT_CONTACT } from '../context/ContactContext'
import { connectApi, track } from '../services/api'

const POLL_MS = 60000 // relecture régulière (onglet visible seulement)
const MIN_GAP_MS = 2000 // pas plus d'une relecture toutes les 2 s

export default function useAdminApi(curRef) {
  const [data, setData] = useState({ catalog: DEFAULT_CATALOG, media: DEFAULT_MEDIA, contact: DEFAULT_CONTACT })

  useEffect(() => {
    let alive = true
    let sig = null // empreinte des dernières données reçues
    let last = 0
    let first = true

    // relit l'API ; « force » ignore le délai minimal (message venant de l'admin)
    const refresh = async (force = false) => {
      const now = Date.now()
      if (!force && now - last < MIN_GAP_MS) return
      last = now
      const c = await connectApi()
      if (!alive || !c) return
      if (c.sig !== sig) {
        sig = c.sig
        setData(c)
      }
      if (first) {
        first = false
        track(curRef.current, 'view')
      }
    }
    refresh(true)

    // 1. changement enregistré dans l'admin (même navigateur)
    let bc = null
    if ('BroadcastChannel' in window) {
      bc = new BroadcastChannel('dounea')
      bc.onmessage = (e) => e.data && e.data.type === 'update' && setTimeout(() => refresh(true), 300)
    }
    const onStorage = (e) => e.key === 'dounea-update' && refresh(true) // navigateurs sans BroadcastChannel

    // 2. retour sur l'onglet du site
    const onShow = () => document.visibilityState === 'visible' && refresh()

    // 3. relecture régulière
    const timer = setInterval(() => document.visibilityState === 'visible' && refresh(), POLL_MS)

    // statistiques des clics de contact
    const onClick = (e) => {
      const a = e.target.closest('a[href]')
      if (!a) return
      const h = a.getAttribute('href')
      const page = curRef.current || 'accueil'
      if (h.startsWith('https://wa.me')) track(page, 'wa')
      else if (h.startsWith('tel:')) track(page, 'tel')
      else if (h.startsWith('mailto:')) track(page, 'mail')
    }

    document.addEventListener('click', onClick, true)
    document.addEventListener('visibilitychange', onShow)
    window.addEventListener('focus', onShow)
    window.addEventListener('storage', onStorage)
    return () => {
      alive = false
      clearInterval(timer)
      if (bc) bc.close()
      document.removeEventListener('click', onClick, true)
      document.removeEventListener('visibilitychange', onShow)
      window.removeEventListener('focus', onShow)
      window.removeEventListener('storage', onStorage)
    }
  }, [curRef])

  return data // { catalog, media, contact, sig }
}
