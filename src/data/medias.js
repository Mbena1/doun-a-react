/**
 * IMAGES ET VIDÉOS DU SITE (emplacements modifiables depuis l'espace admin)
 *
 * Chaque ligne = un endroit du site où l'on peut changer la photo ou la vidéo.
 *   key     identifiant (ne pas changer : il relie l'admin et le site)
 *   page    page où il apparaît (sert à regrouper dans l'admin)
 *   label   nom affiché dans l'admin
 *   type    'image' | 'video' | 'gallery' (liste de photos)
 *   src     fichier d'origine (dans public/) ; poster = image d'attente d'une vidéo
 *
 * Ce fichier est aussi copié dans le site final sous le nom medias.json
 * (voir vite.config.js) pour que l'espace admin connaisse la liste.
 */
const img = (name) => `assets/img/${name}.jpg`
const vid = (name) => ({ src: `assets/video/${name}.mp4`, poster: `assets/video/${name}.jpg` })

export const MEDIAS = [
  // ---------- Accueil ----------
  { key: 'hero-accueil', page: 'Accueil', label: 'Vidéo du haut de page', type: 'video', ...vid('hero') },
  { key: 'ecoute-1', page: 'Accueil', label: '« L’écoute » — grande photo', type: 'image', src: img('huiles-etagere') },
  { key: 'ecoute-2', page: 'Accueil', label: '« L’écoute » — petite photo', type: 'image', src: img('geste') },
  { key: 'soin-massage', page: 'Accueil', label: 'Nos soins — Massage bien-être', type: 'video', ...vid('soin-massage') },
  { key: 'soin-ventouses', page: 'Accueil', label: 'Nos soins — Ventouses', type: 'video', ...vid('soin-ventouses') },
  { key: 'soin-reflexologie', page: 'Accueil', label: 'Nos soins — Réflexologie plantaire', type: 'video', ...vid('soin-reflexologie') },
  { key: 'soin-kine', page: 'Accueil', label: 'Nos soins — Kinésithérapie', type: 'video', ...vid('soin-kine') },
  { key: 'domicile-1', page: 'Accueil', label: 'Le soin vient à vous — 1. Vous réservez', type: 'image', src: img('huiles') },
  { key: 'domicile-2', page: 'Accueil', label: 'Le soin vient à vous — 2. Un bilan d’abord', type: 'image', src: img('reeducation') },
  { key: 'domicile-3', page: 'Accueil', label: 'Le soin vient à vous — 3. Le soin chez vous', type: 'image', src: img('mains-dos') },
  { key: 'domicile-4', page: 'Accueil', label: 'Le soin vient à vous — 4. Un suivi qui dure', type: 'image', src: img('ballon-debout') },
  { key: 'pack-pack-complet', page: 'Accueil', label: 'Pack — Massage complet', type: 'image', src: img('huile') },
  { key: 'pack-pack-ventouses', page: 'Accueil', label: 'Pack — Massage dos aux ventouses', type: 'image', src: img('ventouses') },
  { key: 'pack-pack-jambes', page: 'Accueil', label: 'Pack — Massage jambes', type: 'image', src: img('jambes') },
  { key: 'pack-pack-pieds', page: 'Accueil', label: 'Pack — Bain de pieds', type: 'image', src: img('reflexologie') },
  { key: 'citation', page: 'Accueil', label: 'Vidéo de la citation', type: 'video', ...vid('lotus') },
  { key: 'cta-accueil', page: 'Accueil', label: 'Vidéo du bloc « Réserver » (bas de page)', type: 'video', ...vid('contact') },

  // ---------- À propos ----------
  { key: 'hero-a-propos', page: 'À propos', label: 'Vidéo du haut de page', type: 'video', ...vid('lotus-r') },
  { key: 'approche-1', page: 'À propos', label: 'Notre approche — grande photo', type: 'image', src: img('mains-dos') },
  { key: 'approche-2', page: 'À propos', label: 'Notre approche — petite photo', type: 'image', src: img('reeducation') },
  { key: 'raison-1', page: 'À propos', label: 'Pourquoi Dounéa — 1. Un bilan', type: 'image', src: img('geste') },
  { key: 'raison-2', page: 'À propos', label: 'Pourquoi Dounéa — 2. Approche globale', type: 'image', src: img('massage') },
  { key: 'raison-3', page: 'À propos', label: 'Pourquoi Dounéa — 3. Le suivi', type: 'image', src: img('ballon') },
  { key: 'raison-4', page: 'À propos', label: 'Pourquoi Dounéa — 4. L’expertise', type: 'image', src: img('renfort') },
  {
    key: 'galerie', page: 'À propos', label: 'Galerie (bande de photos qui défile)', type: 'gallery',
    items: ['huile', 'ventouses', 'reflexologie', 'exercice', 'huiles-etagere', 'massage', 'ballon', 'percussion', 'jambes', 'renfort'].map((n) => ({ src: img(n) })),
  },
  { key: 'cta-a-propos', page: 'À propos', label: 'Vidéo du bloc « Réserver » (bas de page)', type: 'video', ...vid('lotus') },

  // ---------- Tarifs ----------
  { key: 'hero-tarifs', page: 'Tarifs', label: 'Vidéo du haut de page', type: 'video', ...vid('tarifs') },
  { key: 'cta-tarifs', page: 'Tarifs', label: 'Vidéo du bloc « Réserver » (bas de page)', type: 'video', ...vid('hero') },

  // ---------- Contact ----------
  { key: 'hero-contact', page: 'Contact', label: 'Vidéo du haut de page', type: 'video', ...vid('contact') },
]

/* Accès rapide par identifiant : MEDIA_BY_KEY['hero-accueil'] */
export const MEDIA_BY_KEY = Object.fromEntries(MEDIAS.map((m) => [m.key, m]))
