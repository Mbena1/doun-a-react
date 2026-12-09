/**
 * RÉSEAUX SOCIAUX
 * Liens Facebook, Instagram, TikTok, LinkedIn (page Contact et pied de page).
 * Les adresses se modifient dans l'admin (menu « Paramètres ») ; un lien vide masque le réseau.
 */
import { useContact } from '../../context/ContactContext'

export default function Socials() {
  const { socials } = useContact()
  return (
    <div className="soc">
      {socials.map((s) => (
        <a key={s.key} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={`Dounéa sur ${s.key}`}>
          <svg>
            <use href={'#' + s.icon} />
          </svg>
          {s.name}
        </a>
      ))}
    </div>
  )
}
