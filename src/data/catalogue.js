/**
 * CATALOGUE DOUNÉA 2026 (prix en FCFA)
 * Valeurs par défaut : si l'espace admin est installé sur l'hébergement,
 * les prestations et les prix viennent de l'admin (voir services/api.js).
 *
 *   cab / dom : prix au cabinet / à domicile → [prix] ou [min, max] ; null = non proposé
 *   ic        : icône (voir components/icons/IconSprite.jsx)
 */

/* ---------- Prestations à la carte ---------- */
export const PRESTA = [
  { id: 'reflexo-0-3', cat: 'reflexo', ic: 'i-foot', n: 'Réflexologie plantaire 0-3 ans', s: 'Pour les tout-petits', d: '15 min', cab: [3000], dom: [5000] },
  { id: 'reflexo-ado', cat: 'reflexo', ic: 'i-foot', n: 'Réflexologie plantaire adolescent', s: 'Détente et équilibre', d: '30 min', cab: [5000], dom: [7000] },
  { id: 'reflexo-adulte', cat: 'reflexo', ic: 'i-foot', n: 'Réflexologie plantaire adulte', s: 'Rééquilibrer le corps par les pieds', d: '1h', cab: [10000], dom: [12000, 15000] },
  { id: 'massage-dos', cat: 'massage', ic: 'i-hand', n: 'Massage dos', s: 'Relâcher les tensions', d: '20 min', cab: [4000], dom: [6000] },
  { id: 'massage-jambes', cat: 'massage', ic: 'i-hand', n: 'Massage jambes', s: 'Jambes légères', d: '10 min', cab: [3000], dom: null },
  { id: 'massage-complet', cat: 'massage', ic: 'i-leaf', n: 'Massage complet', s: 'Détente profonde du corps', d: '1h', cab: [15000], dom: [20000], star: true },
  { id: 'bilan', cat: 'kine', ic: 'i-clip', n: 'Bilan kinésithérapique', s: 'Évaluer avant de soigner', d: '1h', cab: [10000], dom: [12000] },
  { id: 'kine', cat: 'kine', ic: 'i-body', n: 'Séance de kinésithérapie', s: 'Soulager et rééduquer en douceur', d: '30 min', cab: [8000, 10000], dom: [12000, 15000] },
]

/* ---------- Packs (toujours avec réflexologie plantaire) ---------- */
export const PACKS = [
  { id: 'pack-complet', ic: 'i-leaf', n: 'Massage complet', p: '+ réflexologie plantaire', d: '2h', cab: [20000], dom: [25000], sig: true, img: 'assets/img/huile.jpg' },
  { id: 'pack-ventouses', ic: 'i-cup', n: 'Massage dos aux ventouses', p: '+ réflexologie plantaire', d: '1h30', cab: [13000], dom: [16000], img: 'assets/img/ventouses.jpg' },
  { id: 'pack-jambes', ic: 'i-hand', n: 'Massage jambes', p: '+ réflexologie plantaire', d: '1h15', cab: [12000], dom: [15000], img: 'assets/img/jambes.jpg' },
  { id: 'pack-pieds', ic: 'i-drop', n: 'Bain de pieds', p: '+ réflexologie plantaire', d: '1h', cab: [11000], dom: [13000], img: 'assets/img/reflexologie.jpg' },
]

/* ---------- Filtres de la page Tarifs ---------- */
export const CATEGORIES = [
  ['all', 'Tout'],
  ['reflexo', 'Réflexologie'],
  ['massage', 'Massage'],
  ['kine', 'Kinésithérapie'],
]

/* ---------- Mise en forme des prix ---------- */
export const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.') // 15000 → « 15.000 »
export const fp = (a) => (a ? a.map(fmt).join(' – ') : null) // [8000,10000] → « 8.000 – 10.000 »
