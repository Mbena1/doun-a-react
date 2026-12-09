/**
 * PIED DE PAGE
 *  1. logo + phrase d'accroche
 *  2. navigation, nos soins (le lien ouvre les tarifs filtrés), contact + réseaux
 *  3. grand « Dounéa » décoratif
 *  4. mentions + petit bouton « Espace administrateur » (ouvre le dossier admin/)
 */
import Icon from '../icons/Icon'
import Socials from './Socials'
import { ADMIN_HREF, NAV } from '../../data/site'
import { useContact } from '../../context/ContactContext'

const SOINS_LIENS = [
  ['massage', 'Massage bien-être'],
  ['massage', 'Ventouses'],
  ['reflexo', 'Réflexologie plantaire'],
  ['kine', 'Kinésithérapie'],
]

export default function Footer() {
  const contact = useContact() // coordonnées réglées dans l'admin
  return (
    <footer className="ft">
      <div className="wrap">
        {/* ---------- 1 + 2. colonnes ---------- */}
        <div className="grid">
          <div className="ft-brand">
            <img className="lg" src="assets/img/logo-white.png" alt="Dounéa" loading="lazy" />
            <p style={{ marginTop: 18, maxWidth: '30ch', fontSize: 15 }}>Massage, réflexologie plantaire et kinésithérapie, au cabinet ou à domicile.</p>
          </div>
          <div>
            <h4>Navigation</h4>
            <ul>
              {NAV.map(([page, label]) => (
                <li key={page}>
                  <a href={'#' + page}>{label}</a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4>Nos soins</h4>
            <ul>
              {SOINS_LIENS.map(([cat, label]) => (
                <li key={label}>
                  <a href="#tarifs" data-cat={cat}>
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="ft-contact">
            <h4>Contact</h4>
            <ul>
              <li><a href={contact.telHref}>{contact.phone}</a></li>
              <li><a href={'mailto:' + contact.mail}>{contact.mail}</a></li>
              <li>{contact.address}</li>
            </ul>
            <Socials />
          </div>
        </div>

        {/* ---------- 3. signature décorative ---------- */}
        <div className="giant" aria-hidden="true">Dounéa</div>

        {/* ---------- 4. mentions + accès administrateur ---------- */}
        <div className="bottom">
          <span>© 2026 Dounéa — Bien-être & Kinésithérapie</span>
          <span>Nos soins ne remplacent pas un avis médical.</span>
          <a className="ft-admin" href={ADMIN_HREF} id="adminLink" rel="nofollow">
            <Icon id="i-lock" />
            Espace administrateur
          </a>
        </div>
      </div>
    </footer>
  )
}
