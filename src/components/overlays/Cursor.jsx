/**
 * CURSEUR PERSONNALISÉ (ordinateur uniquement)
 *  - un cercle doré suit la souris, il grossit sur les liens et affiche « Tarifs » sur les cartes de soins
 *  - les boutons « .mag » sont attirés par la souris (effet magnétique)
 *  - l'image flottante des packs (page Accueil) suit aussi la souris
 * Désactivé sur mobile, tablette et si l'utilisateur limite les animations.
 */
import { useEffect, useRef, useState } from 'react'
import { fine, reduce } from '../../utils/device'

export default function Cursor() {
  const c1 = useRef(null)
  const c2 = useRef(null)
  const [mode, setMode] = useState({ big: false, link: false, text: 'Voir' })
  useEffect(() => {
    if (!fine || reduce) return
    let mx = -100, my = -100, cx = -100, cy = -100, fx = 0, fy = 0, tx = 0, ty = 0, raf
    let magEl = null
    const onMove = (e) => {
      mx = e.clientX
      my = e.clientY
      c2.current.style.transform = `translate(${mx}px,${my}px)`
      tx = mx + 24
      ty = my - 160
      // boutons magnétiques
      const b = e.target.closest && e.target.closest('.mag')
      if (magEl && magEl !== b) magEl.style.transform = ''
      magEl = b
      if (b) {
        const r = b.getBoundingClientRect()
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.22}px,${(e.clientY - r.top - r.height / 2) * 0.3}px)`
      }
    }
    const loop = () => {
      cx += (mx - cx) * 0.16
      cy += (my - cy) * 0.16
      if (c1.current) c1.current.style.transform = `translate(${cx}px,${cy}px)`
      const fl = document.getElementById('floatImg')
      fx += (tx - fx) * 0.12
      fy += (ty - fy) * 0.12
      if (fl) fl.style.transform = `translate(${fx}px,${fy}px) ${fl.classList.contains('on') ? 'scale(1)' : 'scale(.6)'}`
      raf = requestAnimationFrame(loop)
    }
    loop()
    const onOver = (e) => {
      const big = e.target.closest('[data-cursor]')
      const l = e.target.closest('a,button,.acc,.node,label,summary')
      setMode((m) => ({ big: !!big, link: !big && !!l, text: big ? big.dataset.cursor : m.text }))
    }
    addEventListener('mousemove', onMove)
    document.addEventListener('mouseover', onOver)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseover', onOver)
    }
  }, [])
  return (
    <>
      <div className={'cur' + (mode.big ? ' big' : '') + (mode.link ? ' link' : '')} id="cur" ref={c1}>
        <span>{mode.text}</span>
      </div>
      <div className="cur-dot" id="curdot" ref={c2} />
    </>
  )
}
