<?php
/*
 * IMAGES ET VIDÉOS DU SITE — gérées depuis l'espace admin (« Images & vidéos »).
 *
 *   media_map()     { emplacement: [{ src, poster }] } : ce que le site doit afficher
 *   media_upload()  enregistre un fichier envoyé dans le dossier uploads/ (à la racine du site)
 *   media_set()     remplace le contenu d'un emplacement (liste vide = retour à l'original)
 *
 * Les emplacements sont décrits dans src/data/medias.js (copié dans medias.json).
 * Formats acceptés : JPG, PNG, WebP (images) ; MP4, WebM, MOV (vidéos).
 * La taille maximale dépend du réglage PHP « upload_max_filesize » (voir api/.user.ini).
 */
 
const MEDIA_TABLE_SQL = "CREATE TABLE IF NOT EXISTS media (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  slot       VARCHAR(40) NOT NULL,
  pos        INT NOT NULL DEFAULT 0,
  src        VARCHAR(255) NOT NULL,
  poster     VARCHAR(255) NULL,
  created_at DATETIME NOT NULL,
  KEY m_slot (slot, pos)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci";
 
const UPLOAD_DIR = __DIR__ . '/../uploads';
// chemins autorisés : fichiers d'origine du site ou fichiers envoyés depuis l'admin
const MEDIA_PATH_RE = '~^(assets/(img|video)/[A-Za-z0-9._-]+|uploads/[A-Za-z0-9._-]+)$~';
 
/* Le fichier existe-t-il sur CE serveur ? (fichiers d'origine assets/… : toujours oui) */
function media_exists(?string $path): bool {
    if (!$path || strncmp($path, 'uploads/', 8) !== 0) return true;
    return is_file(UPLOAD_DIR . '/' . basename($path));
}
 
/*
 * Ce que le site affiche, par emplacement.
 *  - pour le site ($admin = false) : un fichier absent du dossier uploads/ de ce serveur est ignoré
 *    (le site garde alors l'image d'origine au lieu d'une image cassée) ;
 *  - pour l'admin ($admin = true) : tout est renvoyé, avec « missing: true » sur les fichiers absents,
 *    pour pouvoir prévenir et les renvoyer.
 * Cas typique d'un fichier absent : photo envoyée depuis une autre adresse de l'admin
 * (ex. localhost:8000 au lieu de localhost/dounea), donc rangée dans un autre dossier uploads/.
 */
function media_map(bool $admin = false): array {
    $map = [];
    foreach (db()->query('SELECT slot, src, poster FROM media ORDER BY slot, pos, id') as $r) {
        $ok = media_exists($r['src']);
        $poster = $r['poster'] && media_exists($r['poster']) ? $r['poster'] : null;
        if ($admin) {
            $it = ['src' => $r['src'], 'poster' => $r['poster'] ?: null];
            if (!$ok || ($r['poster'] && !$poster)) $it['missing'] = true;
            $map[$r['slot']][] = $it;
        } elseif ($ok) {
            $map[$r['slot']][] = ['src' => $r['src'], 'poster' => $poster];
        }
    }
    return $map;
}
 
/* Taille maximale d'un envoi (Mo), selon la configuration PHP */
function ini_bytes(string $k): int {
    $v = trim((string)ini_get($k)); $n = (int)$v;
    switch (strtolower(substr($v, -1))) { case 'g': $n *= 1024; case 'm': $n *= 1024; case 'k': $n *= 1024; }
    return $n;
}
function upload_max_mb(): int {
    $b = min(array_filter([ini_bytes('upload_max_filesize'), ini_bytes('post_max_size')]) ?: [2 * 1048576]);
    return max(1, (int)floor($b / 1048576));
}
 
/* Reconnaît le type réel du fichier d'après ses premiers octets (pas d'après son nom) */
function media_sniff(string $file): ?array {
    $h = (string)@file_get_contents($file, false, null, 0, 16);
    if (strncmp($h, "\xFF\xD8\xFF", 3) === 0) return ['image', 'jpg'];
    if (strncmp($h, "\x89PNG", 4) === 0) return ['image', 'png'];
    if (substr($h, 0, 4) === 'RIFF' && substr($h, 8, 4) === 'WEBP') return ['image', 'webp'];
    if (substr($h, 4, 4) === 'ftyp') return ['video', substr($h, 8, 2) === 'qt' ? 'mov' : 'mp4'];
    if (strncmp($h, "\x1A\x45\xDF\xA3", 4) === 0) return ['video', 'webm'];
    return null;
}
 
/* Enregistre le fichier envoyé ; renvoie ['src' => 'uploads/…', 'kind' => 'image'|'video'] */
function media_upload(): array {
    $max = upload_max_mb();
    if (empty($_FILES['file'])) {
        if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 0) fail("Fichier trop lourd (maximum $max Mo).", 413);
        fail('Aucun fichier reçu.');
    }
    $f = $_FILES['file'];
    if (in_array($f['error'], [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true)) fail("Fichier trop lourd (maximum $max Mo).", 413);
    if ($f['error'] !== UPLOAD_ERR_OK || !is_uploaded_file($f['tmp_name'])) fail("L'envoi a été interrompu. Réessayez.");
    $type = media_sniff($f['tmp_name']);
    if (!$type) fail('Format non accepté. Images : JPG, PNG ou WebP. Vidéos : MP4 ou WebM.');
    if ($type[0] === 'image' && !@getimagesize($f['tmp_name'])) fail('Image illisible.');
    if (!is_dir(UPLOAD_DIR)) @mkdir(UPLOAD_DIR, 0755, true);
    if (!is_dir(UPLOAD_DIR) || !is_writable(UPLOAD_DIR)) fail("Le fichier n'a pas pu être enregistré. Réessayez.", 500);
    $name = date('Ymd') . '-' . bin2hex(random_bytes(6)) . '.' . $type[1];
    if (!move_uploaded_file($f['tmp_name'], UPLOAD_DIR . '/' . $name)) fail("Impossible d'enregistrer le fichier.", 500);
    @chmod(UPLOAD_DIR . '/' . $name, 0644);
    return ['src' => 'uploads/' . $name, 'kind' => $type[0]];
}
 
/* Remplace le contenu d'un emplacement, puis supprime les fichiers envoyés qui ne servent plus */
function media_set(string $slot, array $items): void {
    if (!preg_match('/^[a-z0-9-]{2,40}$/', $slot)) fail('Emplacement inconnu.');
    $clean = [];
    foreach (array_slice($items, 0, 40) as $it) {
        $src = (string)($it['src'] ?? ''); $poster = (string)($it['poster'] ?? '');
        if (!preg_match(MEDIA_PATH_RE, $src)) fail('Fichier invalide.');
        if ($poster !== '' && !preg_match(MEDIA_PATH_RE, $poster)) fail('Image d’attente invalide.');
        $clean[] = [$src, $poster ?: null];
    }
    $pdo = db();
    $old = $pdo->prepare('SELECT src, poster FROM media WHERE slot=?'); $old->execute([$slot]); $old = $old->fetchAll();
    $pdo->beginTransaction();
    $pdo->prepare('DELETE FROM media WHERE slot=?')->execute([$slot]);
    $ins = $pdo->prepare('INSERT INTO media(slot,pos,src,poster,created_at) VALUES(?,?,?,?,?)');
    foreach ($clean as $i => [$src, $poster]) $ins->execute([$slot, $i, $src, $poster, now()]);
    $pdo->commit();
    // ménage : un fichier envoyé qui n'est plus utilisé nulle part est supprimé
    $chk = $pdo->prepare('SELECT COUNT(*) FROM media WHERE src=? OR poster=?');
    foreach ($old as $r) foreach ([$r['src'], $r['poster']] as $path) {
        if (!$path || strncmp($path, 'uploads/', 8) !== 0) continue;
        $chk->execute([$path, $path]);
        if (!(int)$chk->fetchColumn()) @unlink(UPLOAD_DIR . '/' . basename($path));
    }
}
 