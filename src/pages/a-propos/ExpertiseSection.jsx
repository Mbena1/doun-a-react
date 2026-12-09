/**
 * À PROPOS › 3. « UNE EXPERTISE ISSUE DU TERRAIN » — LE SPORT, UNE ÉCOLE DU CORPS
 * 3 chiffres qui comptent jusqu'à leur valeur quand ils apparaissent.
 */
import Reveal from '../../components/animation/Reveal'
import Counter from '../../components/animation/Counter'
import { CHIFFRES } from '../../data/contenus'

export default function ExpertiseSection() {
  return (
    <section className="band dark">
      <div className="wrap">
        <div className="sec-hd">
          <div>
            <Reveal as="span" className="label">Une expertise issue du terrain</Reveal>
            <Reveal as="h2" className="h2" split>
              Le sport, <em>une école du corps.</em>
            </Reveal>
          </div>
        </div>
        <div className="stats">
          {CHIFFRES.map((c, i) => (
            <Reveal className="stat" key={c.title} d={i ? `${i * 0.12}s` : undefined}>
              <div className="n">
                <Counter to={c.n} />
                {c.plus && <sup>+</sup>}
              </div>
              <b>{c.title}</b>
              <span>{c.text}</span>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
