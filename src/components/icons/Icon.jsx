/**
 * ICÔNE
 * Affiche une icône du sprite (voir IconSprite.jsx).
 *   <Icon id="i-arrow" />                         icône standard
 *   <Icon id="i-arrow" className="ico arrow" />   avec une classe en plus
 *   <Icon id="i-wa" style={WA_ICON_STYLE} />      logo WhatsApp (rempli)
 */
export default function Icon({ id, className = 'ico', style }) {
  return (
    <svg className={className} style={style}>
      <use href={`#${id}`} />
    </svg>
  )
}

// le logo WhatsApp est plein (pas au trait)
export const WA_ICON_STYLE = { fill: 'currentColor', stroke: 'none' }
