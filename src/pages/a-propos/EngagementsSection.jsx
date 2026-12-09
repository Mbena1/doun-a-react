/**
 * À PROPOS › 4. « NOS ENGAGEMENTS » — CE QUI GUIDE CHACUN DE NOS SOINS
 * 5 repères placés en cercle autour d'un disque central.
 * Le repère actif change toutes les 3,4 s ; un clic sur un repère arrête la rotation.
 */
import { useEffect, useRef, useState } from 'react'
import Icon from '../../components/icons/Icon'
import Reveal from '../../components/animation/Reveal'
import { useView } from '../../context/ViewContext'
import { ENGAGEMENTS } from '../../data/contenus'

function Orbit() {
  const { active } = useView()
  const [current, setCurrent] = useState(0) // repère sélectionné
  const [shownText, setShownText] = useState(0) // texte affiché au centre (change après le fondu)
  const [fading, setFading] = useState(false)
  const [auto, setAuto] = useState(true)
  const activeRef = useRef(active)
  activeRef.current = active

  // fondu du texte central à chaque changement
  useEffect(() => {
    setFading(true)
    const t = setTimeout(() => {
      setShownText(current)
      setFading(false)
    }, 250)
    return () => clearTimeout(t)
  }, [current])

  // rotation automatique (seulement quand la page À propos est affichée)
  useEffect(() => {
    if (!auto) return
    const id = setInterval(() => {
      if (activeRef.current) setCurrent((i) => (i + 1) % ENGAGEMENTS.length)
    }, 3400)
    return () => clearInterval(id)
  }, [auto])

  const e = ENGAGEMENTS[shownText]
  return (
    <Reveal className="orbit" id="orbit">
      <div className="ringo" />
      <div className="center">
        <div className={fading ? 'swap out' : 'swap'} id="orbitTxt">
          <svg viewBox="0 0 24 24">
            <use href="#i-lotus" />
          </svg>
          <b>{e.title}</b>
          <span>{e.text}</span>
        </div>
      </div>
      {ENGAGEMENTS.map((item, i) => {
        const angle = -Math.PI / 2 + (i * 2 * Math.PI) / ENGAGEMENTS.length
        return (
          <button
            key={item.title}
            type="button"
            className={i === current ? 'node on' : 'node'}
            aria-label={item.title}
            style={{ left: 50 + 38 * Math.cos(angle) + '%', top: 50 + 38 * Math.sin(angle) + '%' }}
            onClick={() => {
              setCurrent(i)
              setAuto(false)
            }}
          >
            <Icon id={item.ic} />
            <small>{item.title}</small>
          </button>
        )
      })}
    </Reveal>
  )
}

export default function EngagementsSection() {
  return (
    <section className="band">
      <div className="wrap duo">
        <div>
          <Reveal as="span" className="label">Nos engagements</Reveal>
          <Reveal as="h2" className="h2" split>
            Ce qui guide <em>chacun de nos soins.</em>
          </Reveal>
          <Reveal as="p" className="lead" style={{ marginTop: 22 }}>
            Cinq repères, à chaque rendez-vous.
          </Reveal>
        </div>
        <Orbit />
      </div>
    </section>
  )
}
