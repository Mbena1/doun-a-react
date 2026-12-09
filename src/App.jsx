/**
 * APPLICATION DOUNÉA — assemble tout le site
 *
 *  ┌ IconSprite      icônes (chargées une fois)
 *  ├ Loader          écran de chargement
 *  ├ Curtain         rideau entre deux pages
 *  ├ Cursor          curseur personnalisé (ordinateur)
 *  ├ Header          en-tête + menu
 *  ├ <main>          les 4 pages (une seule affichée à la fois)
 *  ├ Footer          pied de page + accès administrateur
 *  ├ BottomNav       barre du bas (mobile)
 *  └ InstallPrompt   invitation à installer l'app (PWA)
 *
 * États partagés entre les pages :
 *   mode   cabinet / domicile (page Tarifs → prix ; « Réserver » → formulaire)
 *   filter catégorie affichée dans les tarifs
 *   pick   soin présélectionné dans le formulaire de réservation
 */
import { useCallback, useEffect, useState } from 'react'

// contextes
import { ViewContext } from './context/ViewContext'
import { CatalogContext } from './context/CatalogContext'
import { MediaContext } from './context/MediaContext'
import { ContactContext } from './context/ContactContext'

// hooks (logique)
import useRouter from './hooks/useRouter'
import useSmoothScroll from './hooks/useSmoothScroll'
import useScrollEffects from './hooks/useScrollEffects'
import useAdminApi from './hooks/useAdminApi'

// composants communs
import IconSprite from './components/icons/IconSprite'
import Loader from './components/overlays/Loader'
import Curtain from './components/overlays/Curtain'
import Cursor from './components/overlays/Cursor'
import InstallPrompt from './components/overlays/InstallPrompt'
import Header from './components/layout/Header'
import Footer from './components/layout/Footer'
import BottomNav from './components/layout/BottomNav'

// pages
import AccueilPage from './pages/accueil/AccueilPage'
import AProposPage from './pages/a-propos/AProposPage'
import TarifsPage from './pages/tarifs/TarifsPage'
import ContactPage from './pages/contact/ContactPage'

import { VIEWS } from './data/site'

const PAGES = { accueil: AccueilPage, 'a-propos': AProposPage, tarifs: TarifsPage, contact: ContactPage }

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [mode, setMode] = useState('cabinet')
  const [filter, setFilter] = useState('all')
  const [pick, setPick] = useState(null)

  /* ---------- navigation entre les pages ---------- */
  // clic sur un lien interne : applique le filtre (data-cat) ou le soin présélectionné (data-pick)
  const onLink = useCallback((page, data) => {
    if (data.cat) setFilter(data.cat)
    else if (page === 'tarifs') setFilter('all')
    if (data.pick) setPick({ id: data.pick })
  }, [])
  const onLeave = useCallback(() => setMenuOpen(false), [])
  const { cur, curRef, epochs, curtain, navigate } = useRouter({ onLink, onLeave })

  /* ---------- effets globaux ---------- */
  useSmoothScroll()
  useScrollEffects(curRef, cur, epochs)
  const { catalog, media, contact } = useAdminApi(curRef) // prix + images / vidéos (admin ou valeurs d'origine)

  // image ou vidéo de l'admin qui ne se charge pas → on affiche celle d'origine
  useEffect(() => {
    const onError = (e) => {
      const el = e.target
      if (!(el instanceof HTMLImageElement || el instanceof HTMLVideoElement)) return
      const src = el.getAttribute('src') || ''
      if (!src.startsWith('uploads/')) return
      const fb = media.fallbackFor(src)
      if (fb) {
        // visible dans la console (F12) : aide à repérer un dossier uploads/ manquant sur le serveur
        console.warn('[Dounéa] fichier de l’admin introuvable : ' + src + ' → fichier d’origine affiché')
        el.setAttribute('src', fb)
      }
    }
    document.addEventListener('error', onError, true)
    return () => document.removeEventListener('error', onError, true)
  }, [media])

  // menu burger ouvert → classe sur <body> (gérée par le CSS)
  useEffect(() => {
    document.body.classList.toggle('menu-open', menuOpen)
  }, [menuOpen])

  /* ---------- « Réserver » depuis les tarifs ---------- */
  const onBook = (id) => {
    setPick({ id, lieu: mode })
    navigate('contact')
  }
  const clearPick = useCallback(() => setPick(null), [])

  // propriétés propres à certaines pages
  const pageProps = {
    tarifs: { mode, setMode, filter, setFilter, onBook },
    contact: { pick, clearPick },
  }

  return (
    <CatalogContext.Provider value={catalog}>
    <MediaContext.Provider value={media}>
    <ContactContext.Provider value={contact}>
      <IconSprite />
      <Loader cur={cur} />
      <Curtain state={curtain} />
      <div className="progress" id="progress" />
      <Cursor />
      <Header cur={cur} menuOpen={menuOpen} setMenuOpen={setMenuOpen} />

      <main>
        {VIEWS.map((name) => {
          const Page = PAGES[name]
          return (
            <section key={name} className={cur === name ? 'view on' : 'view'} data-view={name}>
              <ViewContext.Provider value={{ active: cur === name, epoch: epochs[name] }}>
                <Page {...(pageProps[name] || {})} />
              </ViewContext.Provider>
            </section>
          )
        })}
      </main>

      <Footer />
      <BottomNav cur={cur} />
      <InstallPrompt />
    </ContactContext.Provider>
    </MediaContext.Provider>
    </CatalogContext.Provider>
  )
}
