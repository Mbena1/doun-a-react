/**
 * ACCUEIL › 2. « CHEZ DOUNÉA, CHAQUE SOIN COMMENCE PAR L'ÉCOUTE »
 * À gauche : la grande phrase qui s'allume mot à mot au défilement.
 * À droite : composition d'images (arche, photo ronde, étiquette, carte « Un bilan d'abord »).
 */
import Icon from '../../components/icons/Icon'
import Reveal from '../../components/animation/Reveal'
import WordsReveal from '../../components/animation/WordsReveal'
import { useMedia } from '../../context/MediaContext'

export default function EcouteSection() {
  const media = useMedia() // photos modifiables dans l'admin
  return (
    <section className="statement st2">
      <div className="wrap st-grid">
        {/* texte */}
        <div>
          <WordsReveal>
            Chez Dounéa, chaque soin commence par <em>l'écoute.</em> Détente et rééducation se complètent pour agir sur <em>la cause,</em> pas seulement sur le symptôme.
          </WordsReveal>
          <Reveal className="sig">
            <svg viewBox="0 0 24 24">
              <use href="#i-lotus" />
            </svg>
            <span>L'équipe Dounéa</span>
          </Reveal>
        </div>

        {/* composition d'images */}
        <div className="st-vis" aria-hidden="true">
          <div className="st-line" />
          <Reveal className="st-arch">
            <img src={media.one('ecoute-1').src} alt="" loading="lazy" />
          </Reveal>
          <Reveal className="st-round" d=".15s">
            <img src={media.one('ecoute-2').src} alt="" loading="lazy" />
          </Reveal>
          <Reveal className="st-chip" d=".3s">
            <Icon id="i-home" />
            Au cabinet · à domicile
          </Reveal>
          <Reveal className="st-card" d=".4s">
            <span className="ic">
              <Icon id="i-clip" />
            </span>
            <span>
              <b>Un bilan d'abord</b>
              <small>avant de choisir le soin</small>
            </span>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
