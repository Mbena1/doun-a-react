/**
 * VIDÉO D'AMBIANCE
 * Muette, en boucle, lue seulement quand elle est visible ET que sa page est affichée
 * (économise la batterie et les données mobiles).
 *   auto={false} : pas de lecture automatique (cartes « Nos soins » : lecture au survol)
 */
import { useEffect, useRef } from 'react'
import { useView } from '../../context/ViewContext'

export default function AutoVideo({ auto = true, videoRef, ...props }) {
  const local = useRef(null)
  const ref = videoRef || local
  const { active, epoch } = useView()

  useEffect(() => {
    const v = ref.current
    v.muted = true
    if (!auto) return
    if (!active) {
      v.pause()
      return
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) v.play()?.catch(() => {})
          else v.pause()
        }),
      { threshold: 0.05 },
    )
    io.observe(v)
    return () => io.disconnect()
  }, [auto, active, epoch, ref])

  return <video ref={ref} muted loop playsInline {...(auto ? { 'data-auto': '' } : {})} {...props} />
}
