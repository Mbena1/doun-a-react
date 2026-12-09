/**
 * CONTEXTE CATALOGUE
 * Fournit à toutes les pages les prestations et packs en cours
 * (valeurs par défaut de data/catalogue.js, ou celles de l'espace admin).
 */
import { createContext, useContext } from 'react'
import { PACKS, PRESTA } from '../data/catalogue'

// regroupe prestations + packs et ajoute une recherche par identifiant
export function makeCatalog(presta, packs) {
  const all = [...presta.map((p) => ({ ...p, kind: 'Prestation' })), ...packs.map((p) => ({ ...p, n: p.n + ' ' + p.p, kind: 'Pack' }))]
  return { presta, packs, all, byId: (id) => all.find((x) => x.id === id) }
}

export const DEFAULT_CATALOG = makeCatalog(PRESTA, PACKS)
export const CatalogContext = createContext(DEFAULT_CATALOG)
export const useCatalog = () => useContext(CatalogContext)
