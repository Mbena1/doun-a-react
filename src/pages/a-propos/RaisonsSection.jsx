/**
 * À PROPOS › 2. « POURQUOI DOUNÉA » — QUATRE RAISONS DE NOUS CONFIER VOTRE CORPS
 * Accordéon d'images : ordinateur = s'ouvre au survol ; mobile = au toucher.
 */
import { useState } from 'react'
import Icon from '../../components/icons/Icon'
import Reveal from '../../components/animation/Reveal'
import { RAISONS } from '../../data/contenus'
import { fine } from '../../utils/device'
import { useMedia } from '../../context/MediaContext'

export default function RaisonsSection() {
  const [open, setOpen] = useState(0) // panneau ouvert
  const media = useMedia() // photos modifiables dans l'admin (raison-1 à 4)

  return (
    <section className="band" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="sec-hd">
          <div>
            <Reveal as="span" className="label">Pourquoi Dounéa</Reveal>
            <Reveal as="h2" className="h2" split>
              Quatre raisons <em>de nous confier votre corps.</em>
            </Reveal>
          </div>
        </div>

        <Reveal className="accord" id="accord">
          {RAISONS.map((r, i) => {
            const openThis = () => setOpen(i)
            return (
              <div
                key={r.img}
                className={open === i ? 'acc on' : 'acc'}
                tabIndex={0}
                onFocus={openThis}
                {...(fine ? { onMouseEnter: openThis } : { onClick: openThis })}
              >
                <img src={media.one('raison-' + (i + 1)).src} alt="" loading="lazy" />
                <div className="t">
                  <span className="ic">
                    <Icon id={r.ic} />
                  </span>
                  <h3>{r.title}</h3>
                  <p>{r.text}</p>
                </div>
              </div>
            )
          })}
        </Reveal>
      </div>
    </section>
  )
}
