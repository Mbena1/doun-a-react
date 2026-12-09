/**
 * ACCUEIL › 6. CITATION
 * « Le bien-être commence par l'écoute du corps. » sur la vidéo du lotus.
 */
import AutoVideo from '../../components/media/AutoVideo'
import Reveal from '../../components/animation/Reveal'
import { useMedia } from '../../context/MediaContext'

export default function CitationSection() {
  const v = useMedia().one('citation') // vidéo modifiable dans l'admin
  return (
    <section className="quote">
      <AutoVideo preload="metadata" poster={v.poster} src={v.src} />
      <div className="wrap">
        <Reveal as="blockquote" split>« Le bien-être commence par l'écoute du corps. »</Reveal>
        <Reveal as="cite">L'équipe Dounéa</Reveal>
      </div>
    </section>
  )
}
