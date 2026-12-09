/**
 * EN-TÊTE
 *  - logo (blanc sur la vidéo, en couleur quand l'en-tête devient opaque au défilement)
 *  - menu principal (ordinateur) + bouton « Réserver une séance »
 *  - menu plein écran du burger (masqué sur mobile : remplacé par la barre du bas, voir BottomNav.jsx)
 *  - bouton WhatsApp flottant (ordinateur)
 * Les liens « #page » sont interceptés par le routeur (hooks/useRouter.js).
 */
import Icon from '../icons/Icon'
import { NAV } from '../../data/site'
import { useContact } from '../../context/ContactContext'

export default function Header({ cur, menuOpen, setMenuOpen }) {
  const contact = useContact() // coordonnées réglées dans l'admin
  const navLinks = NAV.map(([page, label]) => (
    <a key={page} className={cur === page ? 'l on' : 'l'} href={'#' + page} data-nav={page}>
      {label}
    </a>
  ))

  return (
    <>
      {/* ---------- barre du haut ---------- */}
      <header className="hd" id="hd">
        <div className="wrap">
          <a href="#accueil" className="logo" aria-label="Dounéa, accueil">
            <img className="w" src="assets/img/logo-white.png" alt="Dounéa — Bien-être & Kinésithérapie" />
            <img className="c" src="assets/img/logo.png" alt="" />
          </a>
          <nav className="nav" aria-label="Navigation principale">
            {navLinks}
            <a className="btn mag" href="#contact">
              Réserver une séance <Icon id="i-arrow" className="ico arrow" />
            </a>
            <button className="burger" id="burger" aria-label="Ouvrir le menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
              <i />
              <i />
            </button>
          </nav>
        </div>
      </header>

      {/* ---------- menu plein écran (burger) ---------- */}
      <div className="mmenu" id="mmenu">
        <div className="ring" />
        {navLinks}
        <div className="meta">
          <span>{contact.phone}</span>
          <span>{contact.mail}</span>
          <span>{contact.address}</span>
        </div>
      </div>

      {/* ---------- bouton WhatsApp flottant ---------- */}
      <a className="wa" data-wa="" href={contact.waHref} target="_blank" rel="noopener" aria-label="Réserver sur WhatsApp">
        <svg>
          <use href="#i-wa" />
        </svg>
        <span className="tip">Réserver sur WhatsApp</span>
      </a>
    </>
  )
}
