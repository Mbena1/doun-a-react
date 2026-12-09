/**
 * TARIFS › CARTE D'UN PACK
 * Le pack « signature » (Massage complet + réflexologie) est mis en avant en vert.
 */
import Icon from '../../components/icons/Icon'
import Reveal from '../../components/animation/Reveal'
import Price from '../../components/ui/Price'

export default function CartePack({ p, index, mode, onBook }) {
  const dom = mode === 'domicile'
  return (
    <Reveal as="article" className={p.sig ? 'pkc sig' : 'pkc'} d={`${index * 0.08}s`}>
      <div className="top">
        <span className="ic">
          <Icon id={p.ic} />
        </span>
        {p.sig && <span className="tag">Signature</span>}
      </div>
      <h3>
        {p.n}
        <span>{p.p}</span>
      </h3>
      <span className="du">
        <Icon id="i-clock" />
        {p.d}
      </span>
      <Price arr={dom ? p.dom : p.cab} />
      <button className="res" data-book={p.id} disabled={dom && !p.dom} onClick={() => onBook(p.id)}>
        Réserver <Icon id="i-arrow" />
      </button>
    </Reveal>
  )
}
