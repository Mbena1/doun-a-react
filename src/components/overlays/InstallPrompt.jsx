/**
 * INVITATION À INSTALLER L'APPLICATION (PWA)
 *  - Android / Chrome / Edge : carte « Installer l'app Dounéa » avec un bouton Installer
 *  - iPhone / iPad (Safari) : la carte explique le geste « Partager → Sur l'écran d'accueil »
 *  - « Plus tard » masque la carte pendant 7 jours ; rien ne s'affiche si l'app est déjà installée
 */
import { useEffect, useState } from 'react'

const LATER_KEY = 'dounea-install-later'
const LATER_DAYS = 7

export default function InstallPrompt() {
  const [evt, setEvt] = useState(null) // événement « beforeinstallprompt » du navigateur
  const [show, setShow] = useState(false)
  const [ios, setIos] = useState(false)

  useEffect(() => {
    // déjà installée → rien à proposer
    if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) return
    // « Plus tard » cliqué récemment
    let until = 0
    try {
      until = +localStorage.getItem(LATER_KEY) || 0
    } catch {
      /* stockage indisponible (navigation privée) */
    }
    if (Date.now() < until) return

    const timers = []
    const onBip = (e) => {
      e.preventDefault() // on garde l'événement pour l'utiliser avec notre propre bouton
      setEvt(e)
      timers.push(setTimeout(() => setShow(true), 4500))
    }
    const onInstalled = () => setShow(false)
    addEventListener('beforeinstallprompt', onBip)
    addEventListener('appinstalled', onInstalled)

    // Safari iOS ne propose pas d'installation automatique : on explique le geste
    const ua = navigator.userAgent
    const isIos = (/iphone|ipad|ipod/i.test(ua) || (ua.includes('Macintosh') && navigator.maxTouchPoints > 1)) && !/crios|fxios|edgios/i.test(ua)
    if (isIos) {
      setIos(true)
      timers.push(setTimeout(() => setShow(true), 6000))
    }
    return () => {
      timers.forEach(clearTimeout)
      removeEventListener('beforeinstallprompt', onBip)
      removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  const later = () => {
    try {
      localStorage.setItem(LATER_KEY, String(Date.now() + LATER_DAYS * 864e5))
    } catch {
      /* stockage indisponible */
    }
    setShow(false)
  }

  const install = async () => {
    if (!evt) return
    evt.prompt()
    const { outcome } = await evt.userChoice
    setEvt(null)
    setShow(false)
    if (outcome !== 'accepted') later()
  }

  if (!evt && !ios) return null
  return (
    <div className={'pwa' + (show ? ' on' : '')} role="dialog" aria-label="Installer l'application Dounéa" aria-hidden={!show}>
      <img src="icons/icon-192.png" alt="" width="52" height="52" />
      <div className="pwa-t">
        <b>Installer l'app Dounéa</b>
        {ios ? (
          <span>
            Touchez{' '}
            <svg className="ico share" viewBox="0 0 24 24">
              <path d="M12 15V3.5M8 7l4-4 4 4" />
              <path d="M7 10.5H5.5v10h13v-10H17" />
            </svg>{' '}
            Partager, puis « Sur l'écran d'accueil ».
          </span>
        ) : (
          <span>Réservez en un geste depuis votre écran d'accueil, même hors connexion.</span>
        )}
      </div>
      <div className="pwa-b">
        {!ios && (
          <button type="button" className="btn" onClick={install}>
            Installer
          </button>
        )}
        <button type="button" className="later" onClick={later}>
          {ios ? 'Compris' : 'Plus tard'}
        </button>
      </div>
    </div>
  )
}
