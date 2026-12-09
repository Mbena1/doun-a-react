/**
 * COMPTEUR ANIMÉ
 * Compte de 0 jusqu'à « to » quand le chiffre arrive à l'écran (ex. « 10 ans de taekwondo »).
 */
import { useEffect, useRef, useState } from 'react'
import { useView } from '../../context/ViewContext'

export default function Counter({ to }) {
  const ref = useRef(null)
  const { active, epoch } = useView()
  const [n, setN] = useState(0)

  useEffect(() => {
    if (!active) return
    setN(0)
    let done = false
    let raf
    const check = () => {
      if (done) return
      if (ref.current.getBoundingClientRect().top > innerHeight * 0.9) return
      done = true
      const t0 = performance.now()
      const step = (now) => {
        const k = Math.min(1, (now - t0) / 1600)
        setN(Math.round(to * (1 - Math.pow(1 - k, 3)))) // ralentit vers la fin
        if (k < 1) raf = requestAnimationFrame(step)
      }
      raf = requestAnimationFrame(step)
    }
    const first = requestAnimationFrame(check)
    addEventListener('scroll', check, { passive: true })
    return () => {
      removeEventListener('scroll', check)
      cancelAnimationFrame(raf)
      cancelAnimationFrame(first)
    }
  }, [active, epoch, to])

  return (
    <span ref={ref} data-count={to}>
      {n}
    </span>
  )
}
