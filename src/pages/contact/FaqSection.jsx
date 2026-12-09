/**
 * CONTACT › QUESTIONS FRÉQUENTES (« Bon à savoir. »)
 * Questions dépliables (balises <details>), textes dans data/contenus.js.
 */
import Reveal from '../../components/animation/Reveal'
import { FAQ } from '../../data/contenus'

export default function FaqSection() {
  return (
    <section className="band" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="sec-hd" style={{ justifyContent: 'center', textAlign: 'center' }}>
          <div>
            <Reveal as="span" className="label">Questions fréquentes</Reveal>
            <Reveal as="h2" className="h2" split>Bon à savoir.</Reveal>
          </div>
        </div>
        <div className="faq">
          {FAQ.map(([question, answer]) => (
            <Reveal as="details" key={question}>
              <summary>
                {question} <i />
              </summary>
              <p>{answer}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
