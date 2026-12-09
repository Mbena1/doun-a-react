/**
 * ACCUEIL › 1. GRAND HAUT DE PAGE
 * Vidéo plein écran, titre « Prenez soin de vous, où que vous soyez. »,
 * boutons Réserver / WhatsApp et badge tournant « au cabinet · à domicile » (ordinateur).
 */
import Icon, { WA_ICON_STYLE } from '../../components/icons/Icon'
import AutoVideo from '../../components/media/AutoVideo'
import Reveal from '../../components/animation/Reveal'
import { useContact } from '../../context/ContactContext'
import { useMedia } from '../../context/MediaContext'

export default function HeroAccueil() {
  const contact = useContact() // WhatsApp réglé dans l'admin
  const v = useMedia().one('hero-accueil') // vidéo modifiable dans l'admin
  return (
    <div className="hero">
      <div className="bg" data-par=".25">
        <AutoVideo autoPlay preload="auto" poster={v.poster} src={v.src} />
      </div>

      <div className="wrap">
        <Reveal as="span" className="label">Bien-être & Kinésithérapie · Abomey-Calavi</Reveal>
        <Reveal as="h1" split>
          Prenez soin de vous, <em>où que vous soyez.</em>
        </Reveal>
        <Reveal as="p" className="lead" d=".5s">
          Massage, réflexologie plantaire et kinésithérapie, au cabinet ou chez vous.
        </Reveal>
        <Reveal className="btns" d=".7s">
          <a className="btn mag" href="#contact">
            Réserver une séance <Icon id="i-arrow" className="ico arrow" />
          </a>
          <a className="btn ghost mag" data-wa="" href={contact.waHref} target="_blank" rel="noopener">
            <Icon id="i-wa" style={WA_ICON_STYLE} /> WhatsApp
          </a>
        </Reveal>
      </div>

      {/* badge circulaire tournant (masqué sur mobile) */}
      <div className="badge" aria-hidden="true">
        <svg className="txt" viewBox="0 0 150 150">
          <defs>
            <path id="circ" d="M75 75m-58 0a58 58 0 1 1 116 0a58 58 0 1 1-116 0" />
          </defs>
          <text>
            <textPath href="#circ" textLength="362" lengthAdjust="spacing">
              au cabinet · à domicile · au cabinet · à domicile ·{' '}
            </textPath>
          </text>
        </svg>
        <div className="core">
          <Icon id="i-lotus" />
        </div>
      </div>
      <div className="scroll-cue" />
    </div>
  )
}
