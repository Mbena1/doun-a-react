/**
 * PAGE ACCUEIL (#accueil)
 *
 *   1. HeroAccueil       grand haut de page vidéo
 *   2. EcouteSection     « Chez Dounéa, chaque soin commence par l'écoute… »
 *   3. SoinsSection      les 4 soins en cartes vidéo
 *   4. DomicileSection   l'expérience à domicile en 4 étapes
 *   5. PacksSection      les packs et leurs prix
 *   6. CitationSection   citation sur la vidéo du lotus
 *   7. CtaSection        « Offrez à votre corps un moment d'harmonie »
 */
import Icon from '../../components/icons/Icon'
import CtaSection from '../../components/sections/CtaSection'
import HeroAccueil from './HeroAccueil'
import EcouteSection from './EcouteSection'
import SoinsSection from './SoinsSection'
import DomicileSection from './DomicileSection'
import PacksSection from './PacksSection'
import CitationSection from './CitationSection'

export default function AccueilPage() {
  return (
    <>
      <HeroAccueil />
      <EcouteSection />
      <SoinsSection />
      <DomicileSection />
      <PacksSection />
      <CitationSection />

      <div className="cta-gap" />
      <CtaSection
        media="cta-accueil"
        label="Prenez rendez-vous"
        title={<>Offrez à votre corps <em>un moment d'harmonie.</em></>}
        lead="Au cabinet à Abomey-Calavi, ou directement chez vous."
      >
        <a className="btn mag" href="#contact">
          Réserver une séance <Icon id="i-arrow" className="ico arrow" />
        </a>
        <a className="btn ghost mag" href="#tarifs">
          Voir les tarifs
        </a>
      </CtaSection>
    </>
  )
}
