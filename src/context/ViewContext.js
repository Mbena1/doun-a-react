/**
 * CONTEXTE DE PAGE
 * Chaque page (Accueil, À propos…) reçoit :
 *   active : la page est-elle affichée ?
 *   epoch  : nombre d'affichages → relance les animations d'apparition à chaque visite
 */
import { createContext, useContext } from 'react'

export const ViewContext = createContext({ active: false, epoch: 0 })
export const useView = () => useContext(ViewContext)
