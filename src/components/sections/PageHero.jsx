/**
 * HAUT DE PAGE (pages À propos, Tarifs, Contact)
 * Vidéo de fond + petit libellé + grand titre animé + phrase d'introduction.
 *   media : emplacement de la vidéo (data/medias.js, modifiable dans l'admin), ex. « hero-tarifs »
 *   title : titre ; la partie entre <em> s'affiche en doré italique
 */
import AutoVideo from '../media/AutoVideo'
import Reveal from '../animation/Reveal'
import { useMedia } from '../../context/MediaContext'

export default function PageHero({ media, label, title, lead }) {
  const v = useMedia().one(media)
  return (
    <div className="hero short">
      <div className="bg" data-par=".2">
        <AutoVideo preload="metadata" poster={v.poster} src={v.src} />
      </div>
      <div className="wrap">
        <Reveal as="span" className="label">{label}</Reveal>
        <Reveal as="h1" split>{title}</Reveal>
        <Reveal as="p" className="lead" d=".5s">{lead}</Reveal>
      </div>
      <div className="scroll-cue" />
    </div>
  )
}
