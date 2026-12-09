/**
 * TEXTES ET IMAGES DES SECTIONS
 * Chaque bloc est utilisé par une page (indiquée en commentaire).
 */

/* Accueil › « Nos soins » : 4 cartes avec vidéo au survol */
export const SOINS = [
  { video: 'soin-massage', cat: 'massage', ic: 'i-hand', title: 'Massage bien-être', text: 'Détente profonde du corps.' },
  { video: 'soin-ventouses', cat: 'massage', ic: 'i-cup', title: 'Ventouses', text: 'Libérer les tensions musculaires.' },
  { video: 'soin-reflexologie', cat: 'reflexo', ic: 'i-foot', title: 'Réflexologie plantaire', text: 'Rééquilibrer le corps par les pieds.' },
  { video: 'soin-kine', cat: 'kine', ic: 'i-body', title: 'Kinésithérapie', text: 'Soulager et rééduquer en douceur.' },
]

/* Accueil › « L'expérience à domicile » : 4 étapes (défilement horizontal) */
export const ETAPES = [
  { img: 'huiles', alt: "Flacons d'huiles de soin Dounéa", ic: 'i-calendar', title: 'Vous réservez', text: 'Formulaire en ligne ou message WhatsApp : soin, date et adresse.' },
  { img: 'reeducation', alt: "Séance d'évaluation avec la praticienne", ic: 'i-clip', title: "Un bilan d'abord", text: 'Votre situation, vos douleurs et vos objectifs, avant de choisir le soin.' },
  { img: 'mains-dos', alt: 'Massage du dos', ic: 'i-home', title: 'Le soin chez vous', text: 'Dans votre environnement, table de massage sur demande.' },
  { img: 'ballon-debout', alt: 'Exercice guidé avec ballon', ic: 'i-route', title: 'Un suivi qui dure', text: 'Conseils, exercices et ajustements entre deux rendez-vous.' },
]

/* À propos › « Notre approche » : 3 piliers */
export const PILIERS = [
  { ic: 'i-leaf', title: 'Bien-être', text: 'Détente, relaxation et soins du corps.' },
  { ic: 'i-body', title: 'Kinésithérapie', text: 'Soulager, rééduquer, retrouver le mouvement.' },
  { ic: 'i-route', title: 'Accompagnement', text: 'Conseils et suivi pour avancer en confiance.' },
]

/* À propos › « Pourquoi Dounéa » : accordéon de 4 raisons */
export const RAISONS = [
  { img: 'geste', ic: 'i-clip', title: 'Un bilan avant chaque soin', text: 'Votre situation, vos douleurs et vos objectifs sont évalués avant de choisir le soin le plus adapté.' },
  { img: 'massage', ic: 'i-orbit', title: 'Une approche globale', text: 'Le corps dans son ensemble : détente et rééducation agissent sur la cause, pas seulement sur le symptôme.' },
  { img: 'ballon', ic: 'i-route', title: 'Un suivi entre les séances', text: 'Conseils, exercices et ajustements vous accompagnent entre deux rendez-vous, pour des résultats qui durent.' },
  { img: 'renfort', ic: 'i-award', title: 'Une expertise de terrain', text: 'Athlète et préparatrice physique : nous savons ce que le corps demande pour récupérer et performer.' },
]

/* À propos › « Une expertise issue du terrain » : 3 chiffres animés */
export const CHIFFRES = [
  { n: 10, plus: true, title: 'ans de taekwondo', text: 'Athlète de taekwondo depuis plus de dix ans.' },
  { n: 2, title: 'fédérations accompagnées', text: 'Taekwondo et escrime.' },
  { n: 1, title: 'fondation', text: 'Préparation physique de jeunes basketteurs.' },
]

/* À propos › « Nos engagements » : 5 repères en orbite */
export const ENGAGEMENTS = [
  { ic: 'i-chat', title: 'Écoute attentive', text: 'Comprendre votre besoin avant chaque soin.' },
  { ic: 'i-heart', title: 'Respect et bienveillance', text: 'Un accueil chaleureux, dans la discrétion.' },
  { ic: 'i-award', title: 'Professionnalisme', text: 'Des gestes maîtrisés, un souci constant du détail.' },
  { ic: 'i-user', title: 'Soins personnalisés', text: 'Chaque séance adaptée à la personne.' },
  { ic: 'i-sun', title: 'Cadre apaisant', text: 'Une atmosphère calme, propice à la détente.' },
]

/* À propos › galerie défilante */
export const GALERIE = ['huile', 'ventouses', 'reflexologie', 'exercice', 'huiles-etagere', 'massage', 'ballon', 'percussion', 'jambes', 'renfort']

/* Contact › questions fréquentes */
export const FAQ = [
  ["Mon rendez-vous est-il confirmé dès l'envoi ?", "Non. Votre demande est d'abord vérifiée (disponibilité, zone, déplacement), puis Dounéa vous confirme le rendez-vous ou vous propose un autre créneau."],
  ['Comment sont calculés les tarifs à domicile ?', 'Ils sont indicatifs et peuvent varier selon la distance. Les éventuels frais vous sont communiqués avant la confirmation.'],
  ['Faut-il prévoir une table de massage ?', 'Non, la praticienne peut apporter la sienne. Sa mise à disposition entraîne un supplément de 5.000 FCFA.'],
  ["Par quoi commencer si j'ai des douleurs ?", "Par un bilan kinésithérapique : il permet d'évaluer votre situation avant de choisir le soin. Nos soins ne remplacent pas un avis médical."],
]
