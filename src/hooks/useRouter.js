/**
 * ROUTEUR DES 4 PAGES (#accueil, #a-propos, #tarifs, #contact)
 *
 * Toutes les pages restent chargées ; seule la page « cur » est affichée.
 * Changer de page : un rideau doré monte (0,78 s), la page change, le rideau repart.
 * Les liens <a href="#tarifs"> du site sont interceptés automatiquement :
 *   data-cat="massage" → ouvre les tarifs filtrés sur cette catégorie
 *   data-pick="bilan"  → ouvre le formulaire avec ce soin présélectionné
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { TITLES, VIEWS } from '../data/site'
import { reduce } from '../utils/device'
import { smoothToTop, toTop } from '../utils/smoothScroll'
import { track } from '../services/api'

// page demandée dans l'adresse (ex. …/#tarifs), Accueil par défaut
const pageFromHash = () => {
  const h = location.hash.slice(1)
  return VIEWS.includes(h) ? h : 'accueil'
}

export default function useRouter({ onLink, onLeave }) {
  const [cur, setCur] = useState(pageFromHash)
  // nombre d'affichages de chaque page (relance les animations d'apparition)
  const [epochs, setEpochs] = useState(() => ({ accueil: 0, 'a-propos': 0, tarifs: 0, contact: 0, [pageFromHash()]: 1 }))
  const [curtain, setCurtain] = useState('') // '', 'on', 'off'
  const curRef = useRef(cur)
  const busy = useRef(false)

  // affiche une page immédiatement
  const show = useCallback((name) => {
    curRef.current = name
    setCur(name)
    setEpochs((e) => ({ ...e, [name]: e[name] + 1 }))
    toTop()
    track(name, 'view')
  }, [])

  // va vers une page avec le rideau de transition
  const go = useCallback(
    (name, instant) => {
      if (!VIEWS.includes(name)) name = 'accueil'
      onLeave?.()
      if (name === curRef.current && !instant) return smoothToTop() // déjà sur la page : on remonte
      if (instant || reduce) return show(name)
      if (busy.current) return
      busy.current = true
      setCurtain('on')
      setTimeout(() => {
        show(name)
        setCurtain('off')
        setTimeout(() => {
          setCurtain('')
          busy.current = false
        }, 900)
      }, 780)
    },
    [show, onLeave],
  )

  // titre de l'onglet
  useEffect(() => {
    document.title = TITLES[cur]
  }, [cur])

  // interception des liens internes + boutons précédent / suivant du navigateur
  useEffect(() => {
    const onClick = (e) => {
      const a = e.target.closest('a[href^="#"]')
      if (!a) return
      const page = a.getAttribute('href').slice(1)
      if (!VIEWS.includes(page)) return
      e.preventDefault()
      onLink?.(page, a.dataset)
      if (location.hash !== '#' + page) history.pushState(null, '', '#' + page)
      go(page)
    }
    const onPop = () => go(location.hash.slice(1) || 'accueil')
    const onHash = () => {
      const h = location.hash.slice(1)
      if (h !== curRef.current) go(h)
    }
    document.addEventListener('click', onClick)
    window.addEventListener('popstate', onPop)
    window.addEventListener('hashchange', onHash)
    return () => {
      document.removeEventListener('click', onClick)
      window.removeEventListener('popstate', onPop)
      window.removeEventListener('hashchange', onHash)
    }
  }, [go, onLink])

  // navigation déclenchée par le code (ex. bouton « Réserver » des tarifs)
  const navigate = useCallback(
    (page) => {
      history.pushState(null, '', '#' + page)
      go(page)
    },
    [go],
  )

  return { cur, curRef, epochs, curtain, navigate }
}
