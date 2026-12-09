/**
 * CONTACT › COORDONNÉES
 * 4 cartes (téléphone, WhatsApp, e-mail, horaires) + bloc « Abomey-Calavi, Bénin »
 * avec radar animé et réseaux sociaux.
 */
import Icon, { WA_ICON_STYLE } from '../../components/icons/Icon'
import Reveal from '../../components/animation/Reveal'
import Socials from '../../components/layout/Socials'
import { useContact } from '../../context/ContactContext'

export default function CoordonneesSection() {
  const c = useContact() // coordonnées réglées dans l'admin
  return (
    <div>
      <div className="cards">
        <Reveal as="a" className="cc" href={c.telHref}>
          <span className="ic"><Icon id="i-phone" /></span>
          <span><small>Téléphone</small><b>{c.phone}</b></span>
        </Reveal>
        <Reveal as="a" className="cc wa-c" data-wa="" href={c.waHref} target="_blank" rel="noopener" d=".06s">
          <span className="ic"><Icon id="i-wa" style={WA_ICON_STYLE} /></span>
          <span><small>WhatsApp</small><b>Écrire à Dounéa</b></span>
        </Reveal>
        <Reveal as="a" className="cc" href={'mailto:' + c.mail} d=".12s">
          <span className="ic"><Icon id="i-mail" /></span>
          <span><small>E-mail</small><b>{c.mail}</b></span>
        </Reveal>
        <Reveal className="cc" d=".18s">
          <span className="ic"><Icon id="i-clock" /></span>
          <span><small>Horaires</small><b>Sur rendez-vous</b></span>
        </Reveal>
      </div>

      <Reveal className="zone">
        <div className="radar"><i /><i /><i /><b /></div>
        <h3>{c.address}</h3>
        <p>Cabinet à Abomey-Calavi. À domicile, le déplacement est confirmé avec vous selon la distance.</p>
        <Socials />
      </Reveal>
    </div>
  )
}
