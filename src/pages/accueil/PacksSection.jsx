/**
 * ACCUEIL › 5. « LES PACKS » — ASSOCIER LES SOINS, PROLONGER L'EFFET
 * Liste des packs sur fond vert. Ordinateur : au survol d'un pack, une photo
 * flotte à côté de la souris (déplacement géré par components/overlays/Cursor.jsx).
 */
import { useState } from 'react'
import Icon from '../../components/icons/Icon'
import Reveal from '../../components/animation/Reveal'
import { useCatalog } from '../../context/CatalogContext'
import { fp } from '../../data/catalogue'
import { fine } from '../../utils/device'

export default function PacksSection() {
  const { packs } = useCatalog()
  const [floatOn, setFloatOn] = useState(false)
  const [floatIdx, setFloatIdx] = useState(0)

  const hover = (i) =>
    fine
      ? {
          onMouseEnter: () => {
            setFloatOn(true)
            setFloatIdx(i)
          },
          onMouseLeave: () => setFloatOn(false),
        }
      : {}

  return (
    <>
      <section className="band dark">
        <div className="wrap">
          <div className="sec-hd">
            <div>
              <Reveal as="span" className="label">Les packs</Reveal>
              <Reveal as="h2" className="h2" split>
                Associer les soins, <em>prolonger l'effet.</em>
              </Reveal>
            </div>
            <Reveal as="a" className="btn ghost mag" href="#tarifs">
              Tous les tarifs <Icon id="i-arrow" className="ico arrow" />
            </Reveal>
          </div>

          <div className="packs" id="homePacks">
            {packs.map((p, i) => (
              <Reveal as="a" key={p.id} className="pk" href="#tarifs" data-img={i} d={`${i * 0.07}s`} {...hover(i)}>
                <h3>
                  {p.n} <em style={{ color: 'var(--or-clair)' }}>{p.p}</em>
                  <small>À domicile : {fp(p.dom)} FCFA</small>
                </h3>
                <span className="du">{p.d}</span>
                <span className="pr">
                  {fp(p.cab)}
                  <small>FCFA au cabinet</small>
                </span>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* photo flottante (ordinateur) */}
      <div className={floatOn ? 'float-img on' : 'float-img'} id="floatImg">
        {packs.map((p, i) => (
          <img key={p.id} src={p.img} alt="" className={i === floatIdx ? 'on' : undefined} />
        ))}
      </div>
    </>
  )
}
