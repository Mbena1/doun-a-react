/**
 * DÉFILEMENT DOUX (bibliothèque Lenis)
 * Rend le défilement à la molette fluide sur ordinateur.
 * Désactivé sur mobile / tablette et si l'utilisateur limite les animations.
 */
import { useEffect } from 'react'
import Lenis from 'lenis'
import { fine, reduce } from '../utils/device'
import { smooth } from '../utils/smoothScroll'

export default function useSmoothScroll() {
  useEffect(() => {
    // seulement sur ordinateur : au doigt, le défilement natif reste fluide et laisse glisser les carrousels
    if (reduce || !fine) return
    const lenis = new Lenis({ lerp: 0.09, smoothWheel: true })
    smooth.lenis = lenis
    let raf
    const loop = (t) => {
      lenis.raf(t)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      lenis.destroy()
      smooth.lenis = null
    }
  }, [])
}
