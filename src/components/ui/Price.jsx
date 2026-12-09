/**
 * PRIX ANIMÉ
 * Affiche un prix en FCFA ; quand on bascule « Au cabinet / À domicile »,
 * l'ancien prix glisse vers le haut et le nouveau arrive par le bas.
 *   arr  : [prix] ou [min, max] ; null = « Au cabinet uniquement »
 *   star : ajoute un astérisque (renvoi à la note « table de massage »)
 */
import { useEffect, useState } from 'react'
import { fp } from '../../data/catalogue'
import { reduce } from '../../utils/device'

const keyOf = (arr, star) => (arr ? fp(arr) + (star ? '*' : '') : 'na')

function PriceText({ arr, star, style }) {
  if (!arr) return <span style={style}>Au cabinet uniquement</span>
  return (
    <span style={style}>
      {fp(arr)}
      {star ? '*' : ''}
      <small>FCFA</small>
    </span>
  )
}

export default function Price({ arr, star }) {
  const key = keyOf(arr, star)
  const [shown, setShown] = useState({ key, arr, star })
  const [anim, setAnim] = useState(null)

  useEffect(() => {
    if (key === shown.key) return
    if (reduce) {
      setShown({ key, arr, star })
      return
    }
    let r1, r2
    setAnim({ transform: 'translateY(-100%)', opacity: 0 }) // 1. l'ancien prix sort
    const t = setTimeout(() => {
      setShown({ key, arr, star }) // 2. le nouveau prix arrive par le bas
      setAnim({ transform: 'translateY(100%)', opacity: 0 })
      r1 = requestAnimationFrame(() => (r2 = requestAnimationFrame(() => setAnim(null))))
    }, 260)
    return () => {
      clearTimeout(t)
      cancelAnimationFrame(r1)
      cancelAnimationFrame(r2)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  return (
    <div className={arr ? 'price' : 'price na'}>
      <PriceText key={shown.key} arr={shown.arr} star={shown.star} style={anim || undefined} />
    </div>
  )
}
