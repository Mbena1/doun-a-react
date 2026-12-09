/**
 * DÉFILEMENT DOUX (Lenis)
 * L'instance est créée par hooks/useSmoothScroll.js et partagée ici
 * pour que le routeur et le formulaire puissent faire défiler la page.
 */
export const smooth = { lenis: null }

// remonte instantanément en haut (changement de page)
export const toTop = () => {
  if (smooth.lenis) smooth.lenis.scrollTo(0, { immediate: true })
  else window.scrollTo(0, 0)
}

// défilement animé vers le haut (clic sur la page déjà ouverte)
export const smoothToTop = () => {
  if (smooth.lenis) smooth.lenis.scrollTo(0)
  else window.scrollTo({ top: 0, behavior: 'smooth' })
}

// défilement vers un élément (ex. formulaire), avec un décalage pour l'en-tête
export const scrollToEl = (el, offset = -100) => {
  if (smooth.lenis) smooth.lenis.scrollTo(el, { offset })
  else el.scrollIntoView({ behavior: 'smooth' })
}
