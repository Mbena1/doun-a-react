/**
 * INFORMATIONS GÉNÉRALES DU SITE
 * Coordonnées, pages, titres d'onglet et liens WhatsApp.
 * → Valeurs par défaut : le téléphone, le WhatsApp, l'e-mail et les réseaux sociaux
 *   se modifient ensuite dans l'espace admin (menu « Paramètres »).
 */

/* ---------- Coordonnées ---------- */
export const WA = '2290142777077' // numéro WhatsApp (format international, sans « + »)
export const MAIL = 'contact@dounea.com'
export const PHONE = '(+229) 01 42 77 70 77' // tel qu'affiché
export const TEL_HREF = 'tel:+2290142777077' // lien d'appel
export const ADDRESS = 'Abomey-Calavi, Bénin'

/* ---------- Réseaux sociaux (icône, nom affiché, lien) ---------- */
export const SOCIALS = {
  facebook: 'https://www.facebook.com/share/1fR4HmwkeR/',
  instagram: 'https://www.instagram.com/dounea_therapeutique',
  tiktok: 'https://www.tiktok.com/@dounea_kine',
  linkedin: 'https://www.linkedin.com/in/doun%C3%A9a-undefined-a88242451',
}

/* ---------- Pages du site (navigation par ancres : #accueil, #a-propos…) ---------- */
export const VIEWS = ['accueil', 'a-propos', 'tarifs', 'contact']

// libellés des menus (en-tête, pied de page)
export const NAV = [
  ['accueil', 'Accueil'],
  ['a-propos', 'À propos'],
  ['tarifs', 'Tarifs & Prestations'],
  ['contact', 'Contact'],
]

// titre de l'onglet du navigateur pour chaque page
export const TITLES = {
  accueil: 'Dounéa — Bien-être & Kinésithérapie',
  'a-propos': 'À propos — Dounéa',
  tarifs: 'Tarifs & Prestations — Dounéa',
  contact: 'Contact & réservation — Dounéa',
}

/* ---------- WhatsApp ---------- */
export const waLink = (text) => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`
export const WA_DEFAULT = "Bonjour DOUNÉA, je souhaite réserver une séance à domicile. Pourriez-vous m'indiquer vos disponibilités et vos tarifs ?"
export const WA_HREF = waLink(WA_DEFAULT)

/* ---------- Espace administrateur (dossier public/admin) ---------- */
export const ADMIN_HREF = 'admin/'
