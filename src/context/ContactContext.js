/**
 * CONTEXTE COORDONNÉES
 * Numéro WhatsApp, téléphone, e-mail et réseaux sociaux affichés sur le site :
 * ceux de l'espace admin (menu « Paramètres ») s'ils existent, sinon ceux de data/site.js.
 *
 *   const c = useContact()
 *   c.waHref            lien WhatsApp avec le message par défaut
 *   c.waLink(texte)     lien WhatsApp avec un message précis
 *   c.phone / c.telHref / c.mail / c.address / c.socials
 */
import { createContext, useContext } from 'react'
import { ADDRESS, MAIL, PHONE, SOCIALS, WA, WA_DEFAULT } from '../data/site'

// chiffres seulement, avec l'indicatif du Bénin si absent (ex. « 01 42 77 70 77 » → 2290142777077)
export const intl = (t) => {
  let d = String(t || '').replace(/\D/g, '')
  if (d.startsWith('00')) d = d.slice(2)
  if (d && !d.startsWith('229')) d = '229' + d
  return d
}

// s : réglages renvoyés par l'API ({ wa, phone, mail, facebook, instagram, tiktok, linkedin })
export function makeContact(s = {}) {
  const wa = intl(s.wa) || WA
  const phone = s.phone || PHONE
  const waLink = (text) => `https://wa.me/${wa}?text=${encodeURIComponent(text)}`
  const url = (k) => (s[k] !== undefined ? s[k] : SOCIALS[k]) || ''
  return {
    wa,
    waLink,
    waHref: waLink(WA_DEFAULT),
    phone,
    telHref: 'tel:+' + (intl(s.phone) || intl(PHONE)),
    mail: s.mail || MAIL,
    address: ADDRESS,
    socials: [
      { key: 'facebook', icon: 's-fb', name: 'Dounéa', url: url('facebook') },
      { key: 'instagram', icon: 's-ig', name: 'Dounéa_thérapeutique', url: url('instagram') },
      { key: 'tiktok', icon: 's-tt', name: 'Dounéa', url: url('tiktok') },
      { key: 'linkedin', icon: 's-in', name: 'Dounéa', url: url('linkedin') },
    ].filter((x) => x.url),
  }
}

export const DEFAULT_CONTACT = makeContact()
export const ContactContext = createContext(DEFAULT_CONTACT)
export const useContact = () => useContext(ContactContext)
