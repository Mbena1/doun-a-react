/**
 * EFFETS LIÉS AU DÉFILEMENT (sur la page affichée)
 *  - en-tête : devient opaque après le haut de page, se cache quand on descend
 *  - barre de progression dorée en haut de l'écran
 *  - parallaxe des éléments [data-par] (vidéos de haut de page, photo du collage)
 *  - mots qui s'allument [data-words] (phrase « l'écoute » de l'accueil)
 *  - défilement horizontal de « L'expérience à domicile » (ordinateur, > 900 px)
 */
import { useEffect } from 'react'

const $ = (s, r = document) => r.querySelector(s)
const $$ = (s, r = document) => [...r.querySelectorAll(s)]

export default function useScrollEffects(curRef, cur, epochs) {
  useEffect(() => {
    const hd = $('#hd')
    const prog = $('#progress')
    let lastY = 0
    let hzW = 0 // largeur à faire défiler pour la section horizontale

    // hauteur de la section horizontale = hauteur d'écran + largeur des cartes
    const layout = () => {
      const hz = $('#hz')
      const rail = $('#rail')
      if (!hz) return
      if (curRef.current === 'accueil' && innerWidth > 900) {
        hzW = rail.scrollWidth - innerWidth
        hz.style.height = innerHeight + Math.max(0, hzW) + 'px'
      } else {
        hz.style.height = ''
        rail.style.transform = ''
      }
    }

    const onScroll = () => {
      const y = scrollY
      const H = document.documentElement.scrollHeight - innerHeight

      // en-tête
      hd.classList.toggle('solid', y > innerHeight * 0.6)
      const hide = y > lastY && y > innerHeight && !document.body.classList.contains('menu-open')
      hd.classList.toggle('hide', hide)
      document.body.classList.toggle('hd-hidden', hide)
      lastY = y

      // barre de progression
      prog.style.transform = `scaleX(${H > 0 ? y / H : 0})`

      const view = $('.view.on')
      if (!view) return

      // parallaxe
      $$('[data-par]', view).forEach((el) => {
        const r = el.getBoundingClientRect()
        if (r.bottom < 0 || r.top > innerHeight) return
        el.style.transform = `translate3d(0,${(r.top + r.height / 2 - innerHeight / 2) * -parseFloat(el.dataset.par)}px,0)`
      })

      // mots qui s'allument
      $$('[data-words]', view).forEach((p) => {
        const r = p.getBoundingClientRect()
        const words = p.children
        const t = Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35)))
        const lit = Math.round(t * words.length)
        for (let i = 0; i < words.length; i++) words[i].classList.toggle('lit', i < lit)
      })

      // défilement horizontal (accueil, ordinateur)
      if (curRef.current === 'accueil' && innerWidth > 900 && hzW > 0) {
        const hz = $('#hz')
        const rail = $('#rail')
        const t = Math.min(1, Math.max(0, -hz.getBoundingClientRect().top / (hz.offsetHeight - innerHeight)))
        rail.style.transform = `translate3d(${-t * hzW}px,0,0)`
        $('#hzmeter').style.transform = `scaleX(${t})`
        $$('.card img', rail).forEach((im, i) => {
          im.style.transform = `scale(1.08) translateX(${(t * 4 - i) * -18}px)`
        })
      }
    }

    const onResize = () => {
      layout()
      onScroll()
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    // recalcul après chaque changement de page
    const raf = requestAnimationFrame(onResize)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
    }
  }, [curRef, cur, epochs])
}
