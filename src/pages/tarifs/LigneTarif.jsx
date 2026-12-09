/**
 * TARIFS › LIGNE D'UNE PRESTATION
 * Icône · nom + sous-titre · durée · prix (animé) · bouton Réserver.
 * Le bouton est désactivé si le soin n'existe pas à domicile et que « À domicile » est choisi.
 */
import Icon from '../../components/icons/Icon'
import Reveal from '../../components/animation/Reveal'
import Price from '../../components/ui/Price'

export default function LigneTarif({ p, mode, hidden, onBook }) {
  const dom = mode === 'domicile'
  return (
    <Reveal className={hidden ? 'pr-row hide' : 'pr-row'} data-cat={p.cat} data-id={p.id}>
      <span className="ic">
        <Icon id={p.ic} />
      </span>
      <h3>
        {p.n}
        <small>{p.s}</small>
      </h3>
      <span className="du">
        <Icon id="i-clock" />
        {p.d}
      </span>
      <Price arr={dom ? p.dom : p.cab} star={dom && p.id === 'massage-complet'} />
      <button className="res" data-book={p.id} disabled={dom && !p.dom} onClick={() => onBook(p.id)}>
        Réserver <Icon id="i-arrow" />
      </button>
    </Reveal>
  )
}
