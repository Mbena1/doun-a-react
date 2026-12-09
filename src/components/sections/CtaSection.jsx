/**
 * BLOC D'APPEL À L'ACTION (bas de chaque page)
 * Carte arrondie avec vidéo de fond, titre, phrase et boutons (passés en enfants).
 *   media : emplacement de la vidéo (data/medias.js, modifiable dans l'admin), ex. « cta-accueil »
 */
import AutoVideo from '../media/AutoVideo'
import Reveal from '../animation/Reveal'
import { useMedia } from '../../context/MediaContext'

export default function CtaSection({ media, label, title, lead, children }) {
  const v = useMedia().one(media)
  return (
    <section className="cta">
      <AutoVideo preload="metadata" poster={v.poster} src={v.src} />
      <div className="wrap">
        <Reveal as="span" className="label">{label}</Reveal>
        <Reveal as="h2" split>{title}</Reveal>
        <Reveal as="p" className="lead">{lead}</Reveal>
        <Reveal className="btns">{children}</Reveal>
      </div>
    </section>
  )
}
