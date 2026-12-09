/**
 * DÉTECTION DE L'APPAREIL
 * fine   : souris + écran large → effets de survol, curseur personnalisé, boutons magnétiques
 * reduce : l'utilisateur a demandé moins d'animations dans son système
 */
const mm = (q) => typeof window !== 'undefined' && window.matchMedia(q).matches

export const fine = mm('(pointer:fine) and (min-width:941px)')
export const reduce = mm('(prefers-reduced-motion:reduce)')
