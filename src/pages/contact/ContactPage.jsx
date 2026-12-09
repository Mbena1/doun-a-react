/**
 * PAGE CONTACT & RÉSERVATION (#contact)
 *
 *   PageHero                « Prenons soin de vous. »
 *   CoordonneesSection      téléphone, WhatsApp, e-mail, horaires, zone
 *   FormulaireReservation   réservation en 3 étapes
 *   FaqSection              questions fréquentes
 */
import PageHero from '../../components/sections/PageHero'
import CoordonneesSection from './CoordonneesSection'
import FormulaireReservation from './FormulaireReservation'
import FaqSection from './FaqSection'

export default function ContactPage({ pick, clearPick }) {
  return (
    <>
      <PageHero
        media="hero-contact"
        label="Contact & réservation"
        title={<>Prenons soin <em>de vous.</em></>}
        lead="Une demande en ligne ou un message WhatsApp : nous revenons vers vous pour confirmer."
      />

      <section className="band" style={{ paddingTop: 'clamp(50px,6vw,90px)' }}>
        <div className="wrap ct">
          <CoordonneesSection />
          <FormulaireReservation pick={pick} clearPick={clearPick} />
        </div>
      </section>

      <FaqSection />
    </>
  )
}
