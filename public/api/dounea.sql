-- =====================================================================
--  Dounéa — base de données MySQL / MariaDB de l'espace administrateur
-- ---------------------------------------------------------------------
--  À importer UNE FOIS dans phpMyAdmin (onglet « Importer »), dans la
--  base créée chez l'hébergeur. Si vous l'oubliez, l'API crée elle-même
--  ces tables à la première visite (elle lit ce fichier).
--  Compatible MySQL 5.7+ et MariaDB 10.3+. Encodage : utf8mb4.
-- =====================================================================

SET NAMES utf8mb4;

-- Réglages : identifiant et mot de passe (haché) de l'administrateur.
CREATE TABLE IF NOT EXISTS settings (
  k VARCHAR(64) NOT NULL PRIMARY KEY,
  v TEXT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Statistiques de visite (anonymes : aucune IP stockée).
CREATE TABLE IF NOT EXISTS events (
  id   INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  ts   DATETIME NOT NULL,
  day  DATE NOT NULL,
  page VARCHAR(20) NOT NULL,
  type VARCHAR(10) NOT NULL,
  vid  VARCHAR(16) NOT NULL,
  KEY ev_day (day)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Anti-abus : tentatives de connexion et demandes de réservation.
CREATE TABLE IF NOT EXISTS attempts (
  id   INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  ip   VARCHAR(64) NOT NULL,
  kind VARCHAR(10) NOT NULL,
  ts   INT UNSIGNED NOT NULL,
  KEY at_ip (ip, kind, ts)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Catalogue des soins et des packs (prix en FCFA, NULL = non proposé).
CREATE TABLE IF NOT EXISTS prestations (
  id       VARCHAR(40) NOT NULL PRIMARY KEY,
  kind     VARCHAR(10) NOT NULL,          -- 'presta' ou 'pack'
  cat      VARCHAR(10) NOT NULL,          -- reflexo, massage, kine, pack
  name     VARCHAR(80) NOT NULL,
  sub      VARCHAR(120) NOT NULL DEFAULT '',
  duration VARCHAR(20) NOT NULL,
  cab_min  INT UNSIGNED NULL,
  cab_max  INT UNSIGNED NULL,
  dom_min  INT UNSIGNED NULL,
  dom_max  INT UNSIGNED NULL,
  star     TINYINT(1) NOT NULL DEFAULT 0,
  active   TINYINT(1) NOT NULL DEFAULT 1,
  sort     INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Demandes de réservation envoyées depuis le site.
CREATE TABLE IF NOT EXISTS reservations (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  ref         VARCHAR(20) NOT NULL,
  created_at  DATETIME NOT NULL,
  updated_at  DATETIME NOT NULL,
  status      VARCHAR(12) NOT NULL DEFAULT 'attente',
  presta_id   VARCHAR(40) NOT NULL,
  presta_name VARCHAR(220) NOT NULL,
  lieu        VARCHAR(10) NOT NULL,
  date        DATE NOT NULL,
  creneau     VARCHAR(12) NOT NULL,
  heure       VARCHAR(5) NOT NULL DEFAULT '',
  nom         VARCHAR(80) NOT NULL,
  tel         VARCHAR(30) NOT NULL,
  email       VARCHAR(120) NOT NULL DEFAULT '',   -- facultatif : reçoit le bon PDF
  adresse     VARCHAR(160) NOT NULL DEFAULT '',
  ville       VARCHAR(60) NOT NULL DEFAULT '',
  quartier    VARCHAR(60) NOT NULL DEFAULT '',
  commentaire TEXT,
  prix        VARCHAR(60) NOT NULL DEFAULT '',
  note        TEXT,
  history     TEXT,
  seen        TINYINT(1) NOT NULL DEFAULT 0,       -- 0 = nouvelle demande (notification admin)
  UNIQUE KEY r_ref (ref),
  KEY r_date (date),
  KEY r_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Catalogue Dounéa 2026 (INSERT IGNORE : ne touche pas aux prix déjà modifiés).
INSERT IGNORE INTO prestations (id, kind, cat, name, sub, duration, cab_min, cab_max, dom_min, dom_max, star, active, sort) VALUES
('reflexo-0-3',     'presta', 'reflexo', 'Réflexologie plantaire 0-3 ans',    'Pour les tout-petits',                '15 min', 3000,  NULL,  5000,  NULL,  0, 1, 0),
('reflexo-ado',     'presta', 'reflexo', 'Réflexologie plantaire adolescent', 'Détente et équilibre',                '30 min', 5000,  NULL,  7000,  NULL,  0, 1, 1),
('reflexo-adulte',  'presta', 'reflexo', 'Réflexologie plantaire adulte',     'Rééquilibrer le corps par les pieds', '1h',     10000, NULL,  12000, 15000, 0, 1, 2),
('massage-dos',     'presta', 'massage', 'Massage dos',                       'Relâcher les tensions',               '20 min', 4000,  NULL,  6000,  NULL,  0, 1, 3),
('massage-jambes',  'presta', 'massage', 'Massage jambes',                    'Jambes légères',                      '10 min', 3000,  NULL,  NULL,  NULL,  0, 1, 4),
('massage-complet', 'presta', 'massage', 'Massage complet',                   'Détente profonde du corps',           '1h',     15000, NULL,  20000, NULL,  1, 1, 5),
('bilan',           'presta', 'kine',    'Bilan kinésithérapique',            'Évaluer avant de soigner',            '1h',     10000, NULL,  12000, NULL,  0, 1, 6),
('kine',            'presta', 'kine',    'Séance de kinésithérapie',          'Soulager et rééduquer en douceur',    '30 min', 8000,  10000, 12000, 15000, 0, 1, 7),
('pack-complet',    'pack',   'pack',    'Massage complet',                   '+ réflexologie plantaire',            '2h',     20000, NULL,  25000, NULL,  1, 1, 8),
('pack-ventouses',  'pack',   'pack',    'Massage dos aux ventouses',         '+ réflexologie plantaire',            '1h30',   13000, NULL,  16000, NULL,  0, 1, 9),
('pack-jambes',     'pack',   'pack',    'Massage jambes',                    '+ réflexologie plantaire',            '1h15',   12000, NULL,  15000, NULL,  0, 1, 10),
('pack-pieds',      'pack',   'pack',    'Bain de pieds',                     '+ réflexologie plantaire',            '1h',     11000, NULL,  13000, NULL,  0, 1, 11);

-- Images et vidéos choisies dans l'admin (vide = celles d'origine du site).
CREATE TABLE IF NOT EXISTS media (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  slot       VARCHAR(40) NOT NULL,                -- emplacement (ex. hero-accueil, galerie)
  pos        INT NOT NULL DEFAULT 0,              -- ordre (galerie)
  src        VARCHAR(255) NOT NULL,               -- fichier (uploads/… ou assets/…)
  poster     VARCHAR(255) NULL,                   -- image d'attente d'une vidéo
  created_at DATETIME NOT NULL,
  KEY m_slot (slot, pos)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
