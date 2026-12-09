/**
 * PAGE À PROPOS (#a-propos)
 *
 *   PageHero             « Dounéa, l'harmonie du corps. »
 *   1. ApprocheSection     notre approche + 3 piliers
 *   2. RaisonsSection      4 raisons (accordéon d'images)
 *   3. ExpertiseSection    l'expertise sportive en chiffres
 *   4. EngagementsSection  5 engagements en orbite
 *   5. GalerieSection      bande de photos
 *   CtaSection           « L'éveil et l'équilibre, à retrouver ensemble. »
 */
import Icon from '../../components/icons/Icon'
import PageHero from '../../components/sections/PageHero'
import CtaSection from '../../components/sections/CtaSection'
import ApprocheSection from './ApprocheSection'
import RaisonsSection from './RaisonsSection'
import ExpertiseSection from './ExpertiseSection'
import EngagementsSection from './EngagementsSection'
import GalerieSection from './GalerieSection'

export default function AProposPage() {
  return (
    <>
      <PageHero
        media="hero-a-propos"
        label="À propos"
        title={<>Dounéa, <em>l'harmonie du corps.</em></>}
        lead="Le bien-être et la kinésithérapie, réunis pour un mieux-être qui dure."
      />
      <ApprocheSection />
      <RaisonsSection />
      <ExpertiseSection />
      <EngagementsSection />
      <GalerieSection />

      <div className="cta-gap" />
      <CtaSection
        media="cta-a-propos"
        label="Le lotus Dounéa"
        title={<>L'éveil et l'équilibre, <em>à retrouver ensemble.</em></>}
        lead="Le lotus de notre logo incarne ce que nous vous aidons à retrouver."
      >
        <a className="btn mag" href="#contact">
          Prendre rendez-vous <Icon id="i-arrow" className="ico arrow" />
        </a>
        <a className="btn ghost mag" href="#tarifs">
          Nos prestations
        </a>
      </CtaSection>
    </>
  )
}
