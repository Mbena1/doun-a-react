/**
 * ACCUEIL › 4. « L'EXPÉRIENCE À DOMICILE » — LE SOIN VIENT À VOUS
 * 4 étapes en cartes. Ordinateur : la section se fige et les cartes défilent
 * horizontalement au fil du défilement (calcul dans hooks/useScrollEffects.js).
 * Mobile : simple carrousel à faire glisser.
 */
import { useRef } from 'react'
import useDragScroll from '../../hooks/useDragScroll'
import Icon from '../../components/icons/Icon'
import { ETAPES } from '../../data/contenus'
import { useMedia } from '../../context/MediaContext'

export default function DomicileSection() {
  const railRef = useRef(null)
  const media = useMedia() // photos modifiables dans l'admin (domicile-1 à 4)
  useDragScroll(railRef) // glisser à la souris sur mobile / tablette

  return (
    <section className="hz" id="hz">
      <div className="stick">
        <div className="intro">
          <div>
            <span className="label">L'expérience à domicile</span>
            <h2 className="h2">
              Le soin <em>vient à vous.</em>
            </h2>
          </div>
          <p className="lead">Quatre temps, à votre rythme.</p>
        </div>

        <div className="rail" id="rail" ref={railRef}>
          {ETAPES.map((e, i) => (
            <article className="card" key={e.img}>
              <div className="ph">
                <img src={media.one('domicile-' + (i + 1)).src} alt={e.alt} loading="lazy" />
              </div>
              <div className="tx">
                <div className="row">
                  <Icon id={e.ic} />
                </div>
                <h3>{e.title}</h3>
                <p>{e.text}</p>
              </div>
            </article>
          ))}
        </div>

        {/* jauge de progression (ordinateur) */}
        <div className="meter">
          <i id="hzmeter" />
        </div>
      </div>
    </section>
  )
}
