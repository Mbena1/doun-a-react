/**
 * À PROPOS › 5. GALERIE
 * Bande de photos qui défile en continu (la liste est doublée pour boucler sans saut).
 * Photos modifiables dans l'admin (emplacement « galerie » : ajouter, retirer, réordonner).
 */
import { useMedia } from '../../context/MediaContext'

export default function GalerieSection() {
  const photos = useMedia().list('galerie')
  return (
    <section className="strip" aria-label="Galerie Dounéa">
      <div className="track" id="strip">
        {[...photos, ...photos].map((p, i) => (
          <img key={i} src={p.src} alt="" loading="lazy" />
        ))}
      </div>
    </section>
  )
}
