/**
 * ÉCRAN DE CHARGEMENT
 * Lotus doré + barre de progression, affiché à l'ouverture du site.
 * Il disparaît dès que la vidéo d'accueil est prête (ou au plus tard après 2,6 s).
 */
import { useEffect, useState } from 'react'
import { reduce } from '../../utils/device'

export default function Loader({ cur }) {
  const [pct, setPct] = useState(10)
  const [out, setOut] = useState(false)
  const [gone, setGone] = useState(false)
  useEffect(() => {
    let started = false
    const timers = []
    const tick = setInterval(() => setPct((p) => Math.min(90, p + Math.random() * 14)), 180)
    const start = () => {
      if (started) return
      started = true
      clearInterval(tick)
      setPct(100)
      timers.push(
        setTimeout(() => {
          setOut(true)
          timers.push(setTimeout(() => setGone(true), 1200))
        }, reduce ? 0 : 350),
      )
    }
    const hv = document.querySelector('.view[data-view="accueil"] video')
    const onCan = () => timers.push(setTimeout(start, 700))
    if (hv && cur === 'accueil') hv.addEventListener('canplay', onCan, { once: true })
    const onLoad = () => timers.push(setTimeout(start, 900))
    if (document.readyState === 'complete') onLoad()
    else addEventListener('load', onLoad)
    timers.push(setTimeout(start, reduce ? 200 : 2600))
    return () => {
      clearInterval(tick)
      timers.forEach(clearTimeout)
      removeEventListener('load', onLoad)
      hv && hv.removeEventListener('canplay', onCan)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  if (gone) return null
  return (
    <div className={out ? 'loader out' : 'loader'} id="loader" aria-hidden="true">
      <div className="in">
        <svg viewBox="0 0 120 90">
          <path d="M60 78C50 68 46 55 46 42s5-24 14-32c9 8 14 19 14 32s-4 26-14 36z" />
          <path d="M60 78C46 76 36 66 32 52c9-1 18 3 24 10" />
          <path d="M60 78c14-2 24-12 28-26-9-1-18 3-24 10" />
          <path d="M60 78C42 80 24 72 14 58c12-4 25-1 34 7" />
          <path d="M60 78c18 2 36-6 46-20-12-4-25-1-34 7" />
        </svg>
        <b>Dounéa</b>
        <div className="bar">
          <i id="loadbar" style={{ width: pct + '%' }} />
        </div>
      </div>
    </div>
  )
}
