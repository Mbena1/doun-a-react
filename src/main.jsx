/**
 * POINT D'ENTRÉE
 * Charge les styles, affiche l'application et active le mode application installable (PWA).
 */
import { createRoot } from 'react-dom/client'
import './styles/site.css' // charte graphique d'origine (inchangée)
import './styles/ajouts.css' // ajouts : barre mobile, section « l'écoute », PWA, responsive
import App from './App.jsx'

createRoot(document.getElementById('root')).render(<App />)

// PWA : service worker (public/sw.js) — uniquement sur le site en ligne, pas en développement
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {})
  })
}
