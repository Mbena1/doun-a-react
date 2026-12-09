/**
 * TEXTE QUI S'ALLUME MOT À MOT
 * Utilisé pour la grande phrase « Chez Dounéa, chaque soin commence par l'écoute… ».
 * Les mots s'éclairent au fil du défilement (géré par hooks/useScrollEffects.js).
 * Les passages entre <em> sont affichés en doré italique.
 */
import { Children, Fragment, isValidElement } from 'react'

export default function WordsReveal({ children }) {
  const words = []
  Children.forEach(children, (node) => {
    const gold = isValidElement(node)
    const text = gold ? String(node.props.children) : String(node)
    text.split(/\s+/).filter(Boolean).forEach((w) => words.push({ w, gold }))
  })
  return (
    <p data-words="">
      {words.map((o, i) => (
        <Fragment key={i}>
          {i > 0 && ' '}
          <span className={o.gold ? 'sw gold' : 'sw'}>{o.w}</span>
        </Fragment>
      ))}
    </p>
  )
}
