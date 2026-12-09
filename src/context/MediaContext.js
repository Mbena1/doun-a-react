/**
 * CONTEXTE MÉDIAS
 * Donne à chaque section la photo ou la vidéo à afficher pour un emplacement :
 * celle choisie dans l'espace admin si elle existe, sinon celle d'origine (data/medias.js).
 *
 *   const media = useMedia()
 *   media.one('hero-accueil')   → { src, poster }
 *   media.list('galerie')       → [{ src }, …]
 */
import { createContext, useContext } from 'react'
import { MEDIA_BY_KEY } from '../data/medias'

// overrides : { clé: [{ src, poster }] } renvoyé par l'API (vide sans admin)
export function makeMedia(overrides = {}) {
  const list = (key) => {
    const o = overrides[key]
    if (Array.isArray(o) && o.length) return o
    const d = MEDIA_BY_KEY[key]
    return d ? (d.type === 'gallery' ? d.items : [{ src: d.src, poster: d.poster }]) : []
  }
  const one = (key) => {
    const first = list(key)[0] || {}
    const d = MEDIA_BY_KEY[key] || {}
    // une vidéo remplacée sans image d'attente n'affiche pas l'ancienne image
    const poster = first.poster ?? (first.src === d.src ? d.poster : undefined)
    return { src: first.src || '', poster: poster || undefined }
  }
  // fichier envoyé depuis l'admin introuvable (ex. dossier uploads/ effacé) → fichier d'origine
  const fallbackFor = (src) => {
    for (const [key, items] of Object.entries(overrides)) {
      const i = (items || []).findIndex((x) => x && (x.src === src || x.poster === src))
      if (i < 0) continue
      const d = MEDIA_BY_KEY[key]
      if (!d) return null
      if (d.type === 'gallery') return (d.items[i] || d.items[0]).src
      return items[i].poster === src ? d.poster : d.src
    }
    return null
  }
  return { one, list, fallbackFor }
}

export const DEFAULT_MEDIA = makeMedia()
export const MediaContext = createContext(DEFAULT_MEDIA)
export const useMedia = () => useContext(MediaContext)
