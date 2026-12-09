/**
 * ACCUEIL › CARTE D'UN SOIN
 * Ordinateur : la vidéo se lance au survol et la carte s'incline selon la souris.
 * Mobile : la vidéo se lance quand la carte est visible.
 * Le clic ouvre la page Tarifs filtrée sur la catégorie du soin (data-cat).
 */
import { useRef } from 'react'
import Icon from '../../components/icons/Icon'
import AutoVideo from '../../components/media/AutoVideo'
import Reveal from '../../components/animation/Reveal'
import { fine } from '../../utils/device'
import { useMedia } from '../../context/MediaContext'

export default function SoinCard({ soin, index }) {
  const videoRef = useRef(null)
  const v = useMedia().one(soin.video) // vidéo modifiable dans l'admin

  const hover = fine
    ? {
        onMouseEnter: () => videoRef.current.play()?.catch(() => {}),
        onMouseLeave: (e) => {
          videoRef.current.pause()
          e.currentTarget.style.transform = ''
        },
        onMouseMove: (e) => {
          const card = e.currentTarget
          const r = card.getBoundingClientRect()
          const x = (e.clientX - r.left) / r.width - 0.5
          const y = (e.clientY - r.top) / r.height - 0.5
          card.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`
        },
      }
    : {}

  return (
    <Reveal as="a" className="soin" href="#tarifs" data-cat={soin.cat} data-cursor="Tarifs" d={index ? `.${index}s` : undefined} {...hover}>
      <AutoVideo auto={!fine} videoRef={videoRef} preload="metadata" poster={v.poster} src={v.src} />
      <span className="ic">
        <Icon id={soin.ic} />
      </span>
      <h3>{soin.title}</h3>
      <p>{soin.text}</p>
      <span className="go">
        <Icon id="i-arrow" />
      </span>
    </Reveal>
  )
}
