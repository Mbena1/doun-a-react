/**
 * GLISSER À LA SOURIS DANS UN CARROUSEL
 * Au doigt, le défilement horizontal est natif. Ce hook ajoute la même chose à la souris
 * (ordinateur en petite fenêtre, simulateur de téléphone dans le navigateur) :
 * on attrape le carrousel et on le fait glisser vers la gauche ou la droite.
 */
import { useEffect } from 'react'

export default function useDragScroll(ref) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let down = false
    let moved = false
    let startX = 0
    let startLeft = 0

    const onDown = (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return // le tactile reste natif
      if (el.scrollWidth <= el.clientWidth) return // rien à faire défiler (ex. grille sur ordinateur)
      down = true
      moved = false
      startX = e.clientX
      startLeft = el.scrollLeft
      el.style.scrollSnapType = 'none' // pas d'aimantation pendant le glissé
      el.style.cursor = 'grabbing'
    }
    const onMove = (e) => {
      if (!down) return
      const dx = e.clientX - startX
      if (Math.abs(dx) > 5) moved = true
      el.scrollLeft = startLeft - dx
      e.preventDefault()
    }
    const onUp = () => {
      if (!down) return
      down = false
      el.style.cursor = ''
      el.style.scrollSnapType = '' // l'aimantation recale la carte la plus proche
    }
    // après un glissé, on n'ouvre pas le lien de la carte
    const onClick = (e) => {
      if (moved) {
        e.preventDefault()
        e.stopPropagation()
        moved = false
      }
    }
    const noImgDrag = (e) => e.preventDefault()

    el.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    el.addEventListener('click', onClick, true)
    el.addEventListener('dragstart', noImgDrag)
    return () => {
      el.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      el.removeEventListener('click', onClick, true)
      el.removeEventListener('dragstart', noImgDrag)
    }
  }, [ref])
}
