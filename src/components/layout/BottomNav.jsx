/**
 * BARRE DE NAVIGATION DU BAS (mobile et tablette, écrans ≤ 940 px)
 * Accueil · À propos · [Réserver] · Tarifs · WhatsApp
 * Le bouton doré du centre ouvre la page Contact (formulaire de réservation).
 * Remplace sur mobile le menu burger et le bouton WhatsApp flottant (voir styles/ajouts.css).
 */
import Icon, { WA_ICON_STYLE } from '../icons/Icon'
import { useContact } from '../../context/ContactContext'

const ITEMS = [
  { page: 'accueil', label: 'Accueil', icon: 'i-home' },
  { page: 'a-propos', label: 'À propos', icon: 'i-lotus' },
  { page: 'contact', label: 'Réserver', icon: 'i-calendar', main: true },
  { page: 'tarifs', label: 'Tarifs', icon: 'i-tag' },
]

export default function BottomNav({ cur }) {
  const contact = useContact() // WhatsApp réglé dans l'admin
  return (
    <nav className="bnav" aria-label="Navigation mobile">
      {ITEMS.map(({ page, label, icon, main }) => (
        <a
          key={page}
          href={'#' + page}
          className={'bn' + (main ? ' main' : '') + (cur === page ? ' on' : '')}
          aria-current={cur === page ? 'page' : undefined}
        >
          <span className="bi">
            <Icon id={icon} />
          </span>
          <small>{label}</small>
        </a>
      ))}
      <a className="bn wa-bn" data-wa="" href={contact.waHref} target="_blank" rel="noopener">
        <span className="bi">
          <Icon id="i-wa" style={WA_ICON_STYLE} />
        </span>
        <small>WhatsApp</small>
      </a>
    </nav>
  )
}
