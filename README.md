# Dounéa — Bien-être & Kinésithérapie (React)

Version React (Vite) du site Dounéa : 4 pages (Accueil, À propos, Tarifs & Prestations, Contact),
mêmes textes, styles, images, vidéos et animations que la maquette d'origine, avec l'espace administrateur.

---

## 1. Lancer le projet

Prérequis : Node.js 18 ou plus récent.

```bash
npm install
npm run dev       # site en développement → http://localhost:5173 (admin : /admin/)
npm run api       # serveur PHP pour l'API pendant « npm run dev » (2e terminal, MySQL démarré)
npm run build     # version à mettre en ligne → dossier dist/
npm run preview   # vérifier le build → http://localhost:4173
npm run admin     # build + serveur PHP local → http://localhost:8000 (site + admin complets)
```

Avec `npm run dev`, Vite transmet `/api` et `/uploads` au premier serveur PHP qui répond (voir `vite.config.js`) :
`npm run api` (localhost:8000), sinon XAMPP avec le site copié dans `htdocs/dounea`. Les demandes du formulaire
arrivent alors dans l'admin. Si aucun serveur PHP ne répond, le formulaire affiche « Demande non enregistrée »
et le terminal de Vite affiche un avertissement.

---

## 2. Arborescence du projet

```
dounea-react/
├── index.html                  page HTML de départ (polices, PWA, icône)
├── package.json                dépendances et commandes npm
├── vite.config.js              configuration de Vite (+ medias.json, renvoi /api vers PHP en dev)
├── LISEZ-MOI-INSTALLATION.txt  installation de l'espace admin chez l'hébergeur
│
├── public/                     fichiers copiés tels quels dans dist/
│   ├── assets/img/             photos
│   ├── assets/video/           vidéos (.mp4) et leurs images d'attente (.jpg)
│   ├── icons/                  icônes de l'application (PWA)
│   ├── manifest.webmanifest    description de l'application installable
│   ├── sw.js                   service worker (hors connexion, installation)
│   ├── admin/                  ESPACE ADMINISTRATEUR (HTML / CSS / JS)
│   │   ├── index.html          structure (menu, connexion, panneaux)
│   │   ├── admin.css           styles
│   │   └── admin.js            tableau de bord, réservations, notifications, tarifs, images & vidéos
│   ├── api/                    moteur PHP de l'admin
│   │   ├── index.php           l'API (connexion MySQL, réservations, statistiques…)
│   │   ├── config.php          réglages : accès MySQL, code d'installation, e-mail
│   │   ├── media.php           envoi et choix des images / vidéos du site
│   │   ├── settings.php        paramètres (coordonnées, réseaux, e-mails, envoi SMTP)
│   │   ├── pdf.php             création du bon de réservation PDF (sans bibliothèque)
│   │   ├── pdf-logo.jpg        logo utilisé dans le PDF
│   │   ├── dounea.sql          création des tables MySQL + catalogue de départ
│   │   └── .user.ini           taille maximale des fichiers envoyés (hébergeur)
│   ├── uploads/                images et vidéos envoyées depuis l'admin (ne pas effacer en ligne)
│   └── robots.txt
│
└── src/                        CODE DU SITE
    ├── main.jsx                point d'entrée : styles + application + PWA
    ├── App.jsx                 assemble le site : en-tête, 4 pages, pied de page, barre mobile
    │
    ├── data/                   ★ CONTENUS À MODIFIER
    │   ├── site.js             téléphone, e-mail, WhatsApp, menus, titres d'onglet
    │   ├── medias.js           emplacements des images / vidéos modifiables depuis l'admin
    │   ├── catalogue.js        prestations, packs, prix (FCFA), filtres
    │   └── contenus.js         textes des sections (soins, étapes, raisons, chiffres, FAQ…)
    │
    ├── pages/                  UN DOSSIER PAR PAGE, UN FICHIER PAR SECTION
    │   ├── accueil/
    │   │   ├── AccueilPage.jsx        assemble la page Accueil
    │   │   ├── HeroAccueil.jsx        1. haut de page vidéo
    │   │   ├── EcouteSection.jsx      2. « Chez Dounéa, chaque soin commence par l'écoute »
    │   │   ├── SoinsSection.jsx       3. « Nos soins »
    │   │   ├── SoinCard.jsx              carte d'un soin (vidéo au survol)
    │   │   ├── DomicileSection.jsx    4. « L'expérience à domicile » (4 étapes)
    │   │   ├── PacksSection.jsx       5. « Les packs »
    │   │   └── CitationSection.jsx    6. citation sur le lotus
    │   ├── a-propos/
    │   │   ├── AProposPage.jsx        assemble la page À propos
    │   │   ├── ApprocheSection.jsx    1. « Notre approche » + 3 piliers
    │   │   ├── RaisonsSection.jsx     2. « Pourquoi Dounéa » (accordéon)
    │   │   ├── ExpertiseSection.jsx   3. chiffres (taekwondo, fédérations, fondation)
    │   │   ├── EngagementsSection.jsx 4. « Nos engagements » (orbite)
    │   │   └── GalerieSection.jsx     5. galerie défilante
    │   ├── tarifs/
    │   │   ├── TarifsPage.jsx         assemble la page Tarifs
    │   │   ├── BarreOutils.jsx        cabinet / domicile + filtres
    │   │   ├── LigneTarif.jsx         ligne d'une prestation
    │   │   └── CartePack.jsx          carte d'un pack
    │   └── contact/
    │       ├── ContactPage.jsx            assemble la page Contact
    │       ├── CoordonneesSection.jsx     téléphone, WhatsApp, e-mail, horaires, zone
    │       ├── FormulaireReservation.jsx  réservation en 3 étapes
    │       └── FaqSection.jsx             questions fréquentes
    │
    ├── components/             BRIQUES RÉUTILISABLES
    │   ├── layout/             Header, Footer (+ bouton admin), BottomNav (barre mobile), Socials
    │   ├── sections/           PageHero (haut des pages), CtaSection (bloc d'appel à l'action)
    │   ├── overlays/           Loader, Curtain (rideau), Cursor, InstallPrompt (PWA)
    │   ├── animation/          Reveal (apparitions), WordsReveal (mots qui s'allument), Counter
    │   ├── media/              AutoVideo (vidéos lues seulement si visibles)
    │   ├── ui/                 Price (prix animé)
    │   └── icons/              IconSprite (toutes les icônes), Icon (afficher une icône)
    │
    ├── hooks/                  LOGIQUE
    │   ├── useRouter.js        navigation entre les 4 pages + rideau
    │   ├── useScrollEffects.js en-tête, barre de progression, parallaxe, défilement horizontal
    │   ├── useSmoothScroll.js  défilement doux (Lenis)
    │   └── useAdminApi.js      connexion à l'admin (prix, statistiques)
    │
    ├── services/api.js         appels à l'API PHP (prix, réservation, statistiques)
    ├── context/                données partagées (page affichée, catalogue)
    ├── utils/                  détection de l'appareil, fonctions de défilement
    └── styles/
        ├── site.css            charte graphique d'origine (inchangée)
        └── ajouts.css          barre mobile, section « l'écoute », PWA, bouton admin, responsive
```

---

## 3. Où modifier quoi

| Je veux changer…                                   | Fichier                                     |
|----------------------------------------------------|---------------------------------------------|
| un prix, une prestation, un pack                   | `src/data/catalogue.js` (ou depuis l'admin) |
| le téléphone, l'e-mail, le message WhatsApp        | `src/data/site.js`                          |
| un texte de section, la FAQ, les chiffres          | `src/data/contenus.js`                      |
| la mise en page d'une section                      | `src/pages/<page>/<Section>.jsx`            |
| le pied de page / le bouton administrateur         | `src/components/layout/Footer.jsx`          |
| la barre du bas sur mobile                         | `src/components/layout/BottomNav.jsx`       |
| l'affichage mobile / tablette                      | `src/styles/ajouts.css`                     |
| une photo ou une vidéo                             | `public/assets/img`, `public/assets/video`  |

---

## 4. Espace administrateur

**Accès :** petit bouton « Espace administrateur » (cadenas) en bas du pied de page, ou directement `https://votre-site.com/admin/`.

**Base de données : MySQL / MariaDB** (PHP 7.4+ avec PDO MySQL).

**En ligne :**
1. Chez l'hébergeur, créez une base MySQL et un utilisateur ayant tous les droits dessus.
2. phpMyAdmin → la base → « Importer » → `public/api/dounea.sql` (crée les 6 tables et le catalogue).
3. Dans `public/api/config.php` : remplissez `db_host`, `db_name`, `db_user`, `db_pass` et changez `setup_code`.
4. `npm run build`, puis envoyez tout le contenu de `dist/` dans `public_html/`.
5. Ouvrez `/admin/` : saisissez le code d'installation, choisissez un identifiant et un mot de passe (10 caractères minimum).

**En local avec XAMPP** (Apache + MySQL démarrés) : voir `LISEZ-MOI-INSTALLATION.txt`, partie « XAMPP ».

**Paramètres :** menu « Paramètres » de l'admin : numéro WhatsApp, téléphone et e-mail affichés sur le site,
liens Facebook / Instagram / TikTok / LinkedIn, e-mail qui reçoit les demandes, expéditeur, serveur SMTP
(Gmail, hébergeur…) avec bouton « Envoyer un e-mail de test ». Code : `public/api/settings.php` et
`src/context/ContactContext.js` (valeurs par défaut dans `src/data/site.js`).

**Images & vidéos :** menu « Images & vidéos » de l'admin. Chaque emplacement de `src/data/medias.js`
(haut de page, soins, étapes, packs, galerie…) peut recevoir une nouvelle photo ou vidéo ; « Rétablir l'original »
remet le fichier d'origine. Les fichiers vont dans `uploads/` ; les photos sont réduites avant l'envoi et une image
d'attente est créée pour chaque vidéo. Pour ajouter un emplacement : une ligne dans `medias.js`, puis `useMedia().one('clé')`
dans la section concernée.

**Liaison admin → base MySQL → site (v10) :**
- l'admin enregistre le choix dans la table `media` et le fichier dans `uploads/` **du serveur où l'admin est ouvert** ;
- le site relit l'API sans recharger la page (`src/hooks/useAdminApi.js`) : aussitôt après un changement fait dans
  l'admin du même navigateur (BroadcastChannel « dounea » + localStorage, envoyés par `admin.js`), au retour sur
  l'onglet, et toutes les 60 s ; prix, prestations et coordonnées suivent le même chemin ;
- `api/media.php` ne donne au site que les fichiers présents dans `uploads/` ; l'admin marque les autres
  « Fichier absent · à renvoyer » (fichier envoyé depuis une autre adresse, ex. localhost:8000) ;
- le service worker (`public/sw.js`) ne met jamais en cache `uploads/`, `api/` et `medias.json` ;
- `npm run build` garde le contenu de `dist/uploads` (plugin `keepUploads` de `vite.config.js`).
- **Mise en place dans XAMPP en une commande :** `npm run xampp` (build + copie dans `C:\xampp\htdocs\dounea`,
  `uploads/` et `api/config.php` conservés ; autre dossier : variable `XAMPP_DIR`). Script : `scripts/deploy-xampp.mjs`.
- **Diagnostic :** admin → Images & vidéos → « Diagnostic » : versions admin / API / site (même numéro partout,
  `DOUNEA_VERSION` dans api/index.php, `ADMIN_VERSION` dans admin.js, meta `dounea-version` dans index.html),
  dossier uploads, fichiers absents, ce que le site reçoit, bouton « Vider le cache du site ».
- **Règle simple :** ouvrir l'admin et le site à la même adresse (avec XAMPP : http://localhost/dounea/admin/ et http://localhost/dounea/).

**Nouvelles demandes :** chaque demande du formulaire est enregistrée dans l'admin (nouvel essai au moment de l'envoi si
l'API n'avait pas répondu), bon PDF créé (`api/pdf.php`), envoyé par e-mail à `notify_email` et au client,
lien ajouté aux messages WhatsApp / SMS / e-mail ; carte de notification dans l'admin (vérification toutes les 8 s, instantanée si le site est ouvert dans le même navigateur).
Les boutons WhatsApp directs (sans formulaire) ne contiennent pas de détails de commande : ils sont comptés dans les statistiques.

Quand l'API répond, le site utilise les prix de l'admin, y enregistre les réservations, affiche les images / vidéos choisies
et compte les visites et clics WhatsApp / appel / e-mail. Détails : `LISEZ-MOI-INSTALLATION.txt`.

---

## 5. Application installable (PWA)

- Android / Chrome / Edge : une carte « Installer l'app Dounéa » apparaît quelques secondes après l'arrivée.
- iPhone : la carte explique le geste « Partager → Sur l'écran d'accueil ». « Plus tard » la masque 7 jours.
- Fonctionne uniquement en **HTTPS** (ou sur localhost) et avec le build.

---

## 6. Affichage selon l'écran

| Largeur   | Comportement                                                            |
|-----------|-------------------------------------------------------------------------|
| > 940 px  | menu en haut, curseur personnalisé, survols, défilement horizontal       |
| ≤ 940 px  | barre de navigation en bas, en-tête opaque, pas de curseur ni de survol  |
| ≤ 600 px  | titres et marges réduits, boutons pleine largeur, pied de page compact  |

Vérifié sans débordement horizontal en 320, 375, 430, 768 et 1024 px.
