/**
 * APPARITION AU DÉFILEMENT
 * L'élément apparaît (classe « in ») quand il entre à l'écran, à chaque visite de la page.
 *
 *   <Reveal as="h2" className="h2" split>Titre <em>en or</em></Reveal>
 *     as     : balise HTML à produire (div par défaut)
 *     split  : découpe le texte mot par mot (titres qui montent mot à mot)
 *     d      : délai d'apparition (ex. ".2s") pour décaler plusieurs éléments
 */
import { Children, cloneElement, isValidElement, useEffect, useRef, useState } from 'react'
import { useView } from '../../context/ViewContext'

const cx = (...a) => a.filter(Boolean).join(' ')

// transforme « Prenez soin <em>de vous</em> » en <span class="w"><span>Prenez</span></span> …
function splitWords(children) {
  let i = 0
  const walk = (nodes) =>
    Children.map(nodes, (node) => {
      if (typeof node === 'string') {
        return node
          .split(/(\s+)/)
          .filter(Boolean)
          .map((w, k) =>
            /^\s+$/.test(w) ? (
              ' '
            ) : (
              <span className="w" key={k}>
                <span style={{ '--i': i++ }}>{w}</span>
              </span>
            ),
          )
      }
      if (isValidElement(node)) return cloneElement(node, undefined, walk(node.props.children))
      return node
    })
  return walk(children)
}

export default function Reveal({ as: Tag = 'div', split, className, d, style, children, ref: outerRef, ...rest }) {
  const ref = useRef(null)
  const { epoch } = useView()
  const [shown, setShown] = useState(false)

  // relie la référence interne et celle éventuellement passée par le parent
  const setRef = (el) => {
    ref.current = el
    if (outerRef) outerRef.current = el
  }

  // à chaque affichage de la page : on cache, puis on révèle quand l'élément est visible
  useEffect(() => {
    if (!epoch) return
    setShown(false)
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            setShown(true)
            io.unobserve(e.target)
          }
        }),
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
    )
    io.observe(ref.current)
    return () => io.disconnect()
  }, [epoch])

  const st = d ? { ...style, '--d': d } : style
  const attrs = split ? { 'data-reveal-split': '' } : { 'data-reveal': '' }
  return (
    <Tag ref={setRef} className={cx(className, split && 'split', shown && 'in') || undefined} style={st} {...attrs} {...rest}>
      {split ? splitWords(children) : children}
    </Tag>
  )
}
