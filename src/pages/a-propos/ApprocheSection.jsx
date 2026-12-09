/**
 * À PROPOS › 1. « NOTRE APPROCHE » — ÉCOUTER, ADAPTER, ACCOMPAGNER
 * À gauche : collage de deux photos (la seconde bouge légèrement au défilement).
 * À droite : texte + 3 piliers (Bien-être, Kinésithérapie, Accompagnement).
 */
import Icon from '../../components/icons/Icon'
import Reveal from '../../components/animation/Reveal'
import { PILIERS } from '../../data/contenus'
import { useMedia } from '../../context/MediaContext'

export default function ApprocheSection() {
  const media = useMedia() // photos modifiables dans l'admin
  return (
    <section className="band">
      <div className="wrap duo">
        {/* collage photos */}
        <div className="collage">
          <Reveal className="a mask-img">
            <img src={media.one('approche-1').src} alt="Mains de la praticienne pendant un massage" loading="lazy" />
          </Reveal>
          <Reveal className="b mask-img" d=".2s" data-par="-.08">
            <img src={media.one('approche-2').src} alt="Accompagnement en rééducation" loading="lazy" />
          </Reveal>
          <div className="ring" />
        </div>

        {/* texte + piliers */}
        <div>
          <Reveal as="span" className="label">Notre approche</Reveal>
          <Reveal as="h2" className="h2" split>
            Écouter, adapter, <em>accompagner.</em>
          </Reveal>
          <Reveal as="p" className="lead" style={{ marginTop: 22 }}>
            Prendre le temps d'écouter, adapter chaque soin à la personne, l'accompagner vers un mieux-être durable.
          </Reveal>
          <div className="pillars">
            {PILIERS.map((p, i) => (
              <Reveal className="pillar" key={p.title} d={i ? `.${i}s` : undefined}>
                <span className="ic">
                  <Icon id={p.ic} />
                </span>
                <div>
                  <b>{p.title}</b>
                  <span>{p.text}</span>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
