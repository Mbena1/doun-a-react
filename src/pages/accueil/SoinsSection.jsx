/**
 * ACCUEIL › 3. « NOS SOINS » — TROIS UNIVERS, UN MÊME ÉQUILIBRE
 * 4 cartes vidéo (grille sur ordinateur, carrousel à faire glisser sur mobile).
 */
import { useRef } from 'react'
import useDragScroll from '../../hooks/useDragScroll'
import Reveal from '../../components/animation/Reveal'
import SoinCard from './SoinCard'
import { SOINS } from '../../data/contenus'
import { fine } from '../../utils/device'

export default function SoinsSection() {
  const listRef = useRef(null)
  useDragScroll(listRef) // glisser à la souris (le doigt est natif)

  return (
    <section className="band" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="sec-hd">
          <div>
            <Reveal as="span" className="label">Nos soins</Reveal>
            <Reveal as="h2" className="h2" split>
              Trois univers, <em>un même équilibre.</em>
            </Reveal>
          </div>
          <Reveal as="p" className="lead">
            {fine ? 'Survolez un soin pour le voir en mouvement.' : 'Faites glisser pour découvrir nos soins.'}
          </Reveal>
        </div>
        <div className="soins" ref={listRef}>
          {SOINS.map((soin, i) => (
            <SoinCard key={soin.video} soin={soin} index={i} />
          ))}
        </div>
      </div>
    </section>
  )
}
