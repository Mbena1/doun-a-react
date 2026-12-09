<?php
/*
 * API Dounéa — site public + espace administrateur.
 * PHP 7.4+ avec PDO MySQL (MySQL 5.7+ / MariaDB 10.3+). Aucune dépendance.
 */
declare(strict_types=1);
// Jamais d'erreur PHP affichée dans la réponse (XAMPP les affiche par défaut et cela casse le JSON) :
// elles vont dans le journal d'erreurs PHP.
ini_set('display_errors', '0');
error_reporting(E_ALL);
const DOUNEA_VERSION = '11'; // même numéro que le site (index.html) et l'admin (admin.js)
$CFG = require __DIR__ . '/config.php';
require __DIR__ . '/media.php';    // images et vidéos gérées depuis l'admin
require __DIR__ . '/settings.php'; // coordonnées, réseaux sociaux, envoi des e-mails (menu « Paramètres »)
require __DIR__ . '/pdf.php'; // bon de réservation en PDF
date_default_timezone_set($CFG['timezone']);
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

$https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
session_name('dounea_admin');
session_set_cookie_params(['lifetime' => 0, 'path' => '/', 'secure' => $https, 'httponly' => true, 'samesite' => 'Strict']);

const STATUSES = ['attente', 'confirmee', 'reportee', 'annulee', 'terminee'];
const PAGES = ['accueil', 'a-propos', 'tarifs', 'contact'];
const EVENTS = ['view', 'wa', 'tel', 'mail'];

/* Envoie la réponse tout de suite, puis continue un travail lent (e-mails) sans faire attendre le visiteur */
function respond_then(array $data, callable $after): void {
    ignore_user_abort(true); set_time_limit(120);
    $json = json_encode($data, JSON_UNESCAPED_UNICODE);
    if (session_status() === PHP_SESSION_ACTIVE) session_write_close();
    while (ob_get_level()) ob_end_clean();
    header('Content-Length: ' . strlen($json)); header('Connection: close'); header('Content-Encoding: none');
    echo $json;
    if (function_exists('fastcgi_finish_request')) fastcgi_finish_request(); else { @ob_flush(); flush(); }
    try { $after(); } catch (Throwable $e) { error_log('[dounea] ' . $e->getMessage()); }
    exit;
}
function out($data, int $code = 200): void { http_response_code($code); echo json_encode($data, JSON_UNESCAPED_UNICODE); exit; }
function fail(string $msg, int $code = 400): void { out(['ok' => false, 'error' => $msg], $code); }
function body(): array { $b = json_decode(file_get_contents('php://input') ?: '[]', true); return is_array($b) ? $b : []; }
function s($v, int $max = 200): string { return mb_substr(trim(strip_tags((string)($v ?? ''))), 0, $max); }
function now(): string { return date('Y-m-d H:i:s'); }
function iphash(): string { global $CFG; return hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . '|' . $CFG['setup_code']); }

/*
 * Connexion à la base MySQL / MariaDB (paramètres dans config.php).
 * Si les tables n'existent pas encore, elles sont créées à partir de dounea.sql.
 */
function db(): PDO {
    global $CFG; static $pdo = null;
    if ($pdo) return $pdo;
    $dsn = 'mysql:host=' . $CFG['db_host'] . ';port=' . (int)($CFG['db_port'] ?? 3306) . ';dbname=' . $CFG['db_name'] . ';charset=utf8mb4';
    $pdo = new PDO($dsn, $CFG['db_user'], $CFG['db_pass'], [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,   // vraies requêtes préparées : les nombres restent des nombres
        PDO::ATTR_STRINGIFY_FETCHES  => false,
    ]);
    // Même fuseau horaire que PHP (Bénin, UTC+1).
    $pdo->exec("SET time_zone = '" . date('P') . "'");
    // Première visite : création automatique des tables si dounea.sql n'a pas été importé.
    if (!$pdo->query("SHOW TABLES LIKE 'prestations'")->fetchColumn()) install($pdo);
    // Mise à jour d'une base existante : e-mail du client + suivi « nouvelle demande » (notifications admin).
    if (!$pdo->query("SHOW COLUMNS FROM reservations LIKE 'seen'")->fetchColumn()) {
        $pdo->exec("ALTER TABLE reservations ADD email VARCHAR(120) NOT NULL DEFAULT '' AFTER tel, ADD seen TINYINT(1) NOT NULL DEFAULT 0");
        $pdo->exec('UPDATE reservations SET seen=1'); // les anciennes demandes ne sont pas « nouvelles »
    }
    // Mise à jour : table des images / vidéos choisies dans l'admin.
    if (!$pdo->query("SHOW TABLES LIKE 'media'")->fetchColumn()) $pdo->exec(MEDIA_TABLE_SQL);
    return $pdo;
}

/* Exécute dounea.sql (tables + catalogue de départ), requête par requête. */
function install(PDO $pdo): void {
    $sql = (string)file_get_contents(__DIR__ . '/dounea.sql');
    $sql = preg_replace('/^\s*--.*$/m', '', $sql);                   // retire les commentaires
    foreach (preg_split('/;\s*(\r?\n|$)/', $sql) as $q) if (trim($q) !== '') $pdo->exec($q);
}

function setting(string $k): ?string { $st = db()->prepare('SELECT v FROM settings WHERE k=?'); $st->execute([$k]); $v = $st->fetchColumn(); return $v === false ? null : $v; }
function set_setting(string $k, string $v): void { db()->prepare('REPLACE INTO settings(k,v) VALUES(?,?)')->execute([$k, $v]); }

function too_many(string $kind, int $max, int $window): bool {
    $p = db(); $t = time();
    $p->prepare('DELETE FROM attempts WHERE ts < ?')->execute([$t - 86400]);
    $st = $p->prepare('SELECT COUNT(*) FROM attempts WHERE ip=? AND kind=? AND ts > ?');
    $st->execute([iphash(), $kind, $t - $window]);
    return (int)$st->fetchColumn() >= $max;
}
function hit(string $kind): void { db()->prepare('INSERT INTO attempts(ip,kind,ts) VALUES(?,?,?)')->execute([iphash(), $kind, time()]); }

function fmt($n): string { return number_format((int)$n, 0, ',', '.'); }
function price_txt($a, $b): string { $a = (int)$a; $b = (int)$b; if (!$a) return ''; return fmt($a) . ($b ? ' – ' . fmt($b) : '') . ' FCFA'; }

function admin(): void {
    session_start();
    if (empty($_SESSION['uid'])) fail('Session expirée, reconnectez-vous.', 401);
    if ($_SERVER['REQUEST_METHOD'] === 'POST' && (($_SERVER['HTTP_X_CSRF'] ?? '') !== ($_SESSION['csrf'] ?? '-'))) fail('Jeton de sécurité invalide.', 403);
    if (time() - ($_SESSION['seen'] ?? 0) > 4 * 3600) { session_destroy(); fail('Session expirée, reconnectez-vous.', 401); }
    $_SESSION['seen'] = time();
}

function resa_row(array $r): array {
    $r['history'] = json_decode($r['history'] ?: '[]', true); $r['id'] = (int)$r['id'];
    $r['seen'] = (int)($r['seen'] ?? 1); $r['pdf'] = pdf_url((string)$r['ref']);
    return $r;
}

/* ---------- Bon PDF : lien privé (clé secrète par référence) ---------- */
function pdf_key(string $ref): string {
    $secret = setting('pdf_secret');
    if ($secret === null) { $secret = bin2hex(random_bytes(16)); set_setting('pdf_secret', $secret); }
    return substr(hash_hmac('sha256', $ref, $secret), 0, 24);
}
/* Adresse complète du site (ex. https://dounea.com), déduite de l'adresse de l'API */
function site_url(): string {
    global $https;
    $dir = rtrim(str_replace('\\', '/', dirname(dirname($_SERVER['SCRIPT_NAME'] ?? '/api/index.php'))), '/');
    return ($https ? 'https' : 'http') . '://' . ($_SERVER['HTTP_HOST'] ?? 'localhost') . $dir;
}
function pdf_url(string $ref): string { return site_url() . '/api/index.php?a=pdf&ref=' . rawurlencode($ref) . '&k=' . pdf_key($ref); }


$a = $_GET['a'] ?? '';
try {
switch ($a) {

/* ---------------- public ---------------- */
case 'ping': out(['ok' => true]);

/* Bon de réservation PDF : lien privé (clé k) envoyé au client et à Dounéa */
case 'pdf':
    $ref = s($_GET['ref'] ?? '', 20);
    if (!$ref || !hash_equals(pdf_key($ref), (string)($_GET['k'] ?? ''))) fail('Lien invalide.', 403);
    $st = db()->prepare('SELECT * FROM reservations WHERE ref=?'); $st->execute([$ref]); $r = $st->fetch();
    if (!$r) fail('Bon introuvable.', 404);
    header('Content-Type: application/pdf');
    header('Content-Disposition: ' . (isset($_GET['dl']) ? 'attachment' : 'inline') . '; filename="bon-reservation-dounea.pdf"');
    header('X-Robots-Tag: noindex');
    echo bon_pdf($r); exit;

case 'prices':
    $rows = db()->query('SELECT id,kind,cat,name,sub,duration,cab_min,cab_max,dom_min,dom_max,star FROM prestations WHERE active=1 ORDER BY sort')->fetchAll();
    out(['ok' => true, 'items' => $rows, 'media' => media_map(), 'site' => site_public()]);

case 'track':
    $b = body();
    $page = in_array($b['page'] ?? '', PAGES, true) ? $b['page'] : null;
    $type = in_array($b['type'] ?? '', EVENTS, true) ? $b['type'] : null;
    if (!$page || !$type) fail('Événement inconnu.');
    if (preg_match('/bot|crawl|spider|slurp|preview/i', $_SERVER['HTTP_USER_AGENT'] ?? '')) out(['ok' => true]);
    $day = date('Y-m-d');
    // Visiteur anonyme : empreinte du jour, sans IP stockée ni cookie.
    $vid = substr(hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . ($_SERVER['HTTP_USER_AGENT'] ?? '') . $day . $CFG['setup_code']), 0, 16);
    db()->prepare('INSERT INTO events(ts,day,page,type,vid) VALUES(?,?,?,?,?)')->execute([now(), $day, $page, $type, $vid]);
    out(['ok' => true]);

case 'reserve':
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail('Méthode non autorisée.', 405);
    $b = body();
    // Anti-robots : champ piège rempli ET envoi en moins de 5 s, ou envoi en moins de 1,5 s.
    // (Le champ seul ne suffit pas : le remplissage automatique du navigateur peut le remplir
    //  chez un vrai client — c'était la cause des demandes « envoyées » mais absentes de l'admin.)
    $t = (int)($b['t'] ?? 0); $trap = trim((string)($b['dn_hp'] ?? $b['website'] ?? ''));
    if (($trap !== '' && $t < 5000) || ($t > 0 && $t < 1500)) out(['ok' => true, 'ref' => null, 'bot' => true]);
    if (too_many('resa', (int)$CFG['max_requests_per_hour'], 3600)) fail('Trop de demandes envoyées. Réessayez plus tard ou écrivez-nous sur WhatsApp.', 429);
    $st = db()->prepare('SELECT * FROM prestations WHERE id=? AND active=1'); $st->execute([s($b['soin'] ?? '', 40)]);
    $p = $st->fetch(); if (!$p) fail('Prestation inconnue.');
    $lieu = ($b['lieu'] ?? '') === 'domicile' ? 'domicile' : 'cabinet';
    if ($lieu === 'domicile' && !$p['dom_min']) fail('Ce soin est proposé au cabinet uniquement.');
    $date = s($b['date'] ?? '', 10);
    if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $date) || $date < date('Y-m-d')) fail('Date invalide.');
    $creneau = in_array($b['creneau'] ?? '', ['Matin', 'Après-midi', 'Soir'], true) ? $b['creneau'] : null;
    if (!$creneau) fail('Créneau invalide.');
    $heure = preg_match('/^\d{2}:\d{2}$/', (string)($b['heure'] ?? '')) ? $b['heure'] : '';
    $nom = s($b['nom'] ?? '', 80); $tel = s($b['tel'] ?? '', 30);
    if (mb_strlen($nom) < 2 || strlen(preg_replace('/\D/', '', $tel)) < 8) fail('Nom ou téléphone invalide.');
    $email = s($b['email'] ?? '', 120); // facultatif : pour recevoir le bon PDF
    if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) fail('Adresse e-mail invalide.');
    $adr = s($b['adresse'] ?? '', 160); $ville = s($b['ville'] ?? '', 60); $quart = s($b['quartier'] ?? '', 60);
    if ($lieu === 'domicile' && (!$adr || !$ville || !$quart)) fail("Adresse d'intervention incomplète.");
    if ($lieu === 'cabinet') { $adr = $ville = $quart = ''; }
    $prix = $lieu === 'domicile' ? price_txt($p['dom_min'], $p['dom_max']) : price_txt($p['cab_min'], $p['cab_max']);
    $name = $p['name'] . ($p['kind'] === 'pack' ? ' ' . $p['sub'] : '');
    $pdo = db(); $pdo->beginTransaction();
    $n = (int)$pdo->query("SELECT COUNT(*) FROM reservations WHERE created_at >= '" . date('Y-m') . "-01'")->fetchColumn() + 1;
    $ref = 'DN-' . date('ym') . '-' . str_pad((string)$n, 3, '0', STR_PAD_LEFT);
    while ((int)$pdo->query('SELECT COUNT(*) FROM reservations WHERE ref=' . $pdo->quote($ref))->fetchColumn()) { $n++; $ref = 'DN-' . date('ym') . '-' . str_pad((string)$n, 3, '0', STR_PAD_LEFT); }
    $hist = json_encode([['ts' => now(), 'txt' => 'Demande reçue depuis le site']], JSON_UNESCAPED_UNICODE);
    $pdo->prepare('INSERT INTO reservations(ref,created_at,updated_at,status,presta_id,presta_name,lieu,date,creneau,heure,nom,tel,email,adresse,ville,quartier,commentaire,prix,note,history,seen)
      VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,0)')
      ->execute([$ref, now(), now(), 'attente', $p['id'], $name, $lieu, $date, $creneau, $heure, $nom, $tel, $email, $adr, $ville, $quart, s($b['commentaire'] ?? '', 600), $prix, '', $hist]);
    $pdo->commit(); hit('resa');
    // Réponse immédiate au visiteur (la demande est enregistrée), PUIS envoi des e-mails
    // en arrière-plan : le formulaire ne reste pas bloqué pendant l'envoi.
    $link = pdf_url($ref);
    respond_then(['ok' => true, 'ref' => $ref, 'pdf' => $link, 'mailed' => $email !== ''], function () use ($pdo, $ref, $link, $name, $lieu, $date, $creneau, $heure, $nom, $tel, $email, $adr, $quart, $ville, $prix) {
        // Bon de réservation PDF, envoyé par e-mail à Dounéa et au client (s'il a donné son e-mail).
        $st = $pdo->prepare('SELECT * FROM reservations WHERE ref=?'); $st->execute([$ref]); $row = $st->fetch();
        $pdf = bon_pdf($row); $file = 'bon-reservation-dounea.pdf';
        $detail = "Soin : $name\nLieu : " . ($lieu === 'domicile' ? 'À domicile' : 'Au cabinet') .
                  "\nDate : $date · $creneau" . ($heure ? " · $heure" : '') . "\nClient : $nom\nTéléphone : $tel" . ($email ? "\nE-mail : $email" : '') .
                  ($lieu === 'domicile' ? "\nAdresse : $adr, $quart, $ville" : '') . "\nTarif indicatif : $prix";
        $notify = sset('notify_email'); // adresse réglée dans Paramètres (sinon config.php)
        if ($notify !== '')
            send_mail($notify, "Dounéa — nouvelle demande de $nom", "Nouvelle demande de réservation\n\n$detail\n\nBon PDF joint (ou en ligne : $link).\nÀ traiter dans l'espace administrateur.", $pdf, $file, $email);
        if ($email !== '')
            send_mail($email, "Votre demande de réservation — Dounéa",
                "Bonjour $nom,\n\nMerci pour votre demande de réservation chez Dounéa. Vous trouverez ci-joint votre bon de réservation (PDF).\n\n$detail\n\nNous vérifions la disponibilité et revenons vers vous très vite pour confirmer.\n\n— Dounéa · Bien-être & Kinésithérapie\nWhatsApp : " . sset('wa') . "\nTéléphone : " . sset('phone'),
                $pdf, $file, $notify);
    });

/* ---------------- authentification ---------------- */
case 'me':
    session_start();
    $auth = !empty($_SESSION['uid']);
    if ($auth && empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(16));
    out(['ok' => true, 'auth' => $auth, 'setup' => setting('admin_hash') === null, 'user' => $auth ? setting('admin_user') : null, 'csrf' => $auth ? $_SESSION['csrf'] : null]);

case 'setup':
    if (setting('admin_hash') !== null) fail('Le compte administrateur existe déjà.', 403);
    if (too_many('login', 8, 900)) fail('Trop de tentatives. Patientez 15 minutes.', 429);
    $b = body();
    if (!hash_equals($CFG['setup_code'], (string)($b['code'] ?? ''))) { hit('login'); fail("Code d'installation incorrect."); }
    $u = s($b['user'] ?? '', 40); $pw = (string)($b['password'] ?? '');
    if (mb_strlen($u) < 3) fail("Identifiant trop court (3 caractères minimum).");
    if (strlen($pw) < 10) fail('Mot de passe trop court (10 caractères minimum).');
    set_setting('admin_user', $u); set_setting('admin_hash', password_hash($pw, PASSWORD_DEFAULT));
    session_start(); session_regenerate_id(true);
    $_SESSION['uid'] = $u; $_SESSION['csrf'] = bin2hex(random_bytes(16)); $_SESSION['seen'] = time();
    out(['ok' => true, 'csrf' => $_SESSION['csrf'], 'user' => $u]);

case 'login':
    if (too_many('login', 8, 900)) fail('Trop de tentatives. Patientez 15 minutes.', 429);
    $b = body();
    $ok = hash_equals((string)setting('admin_user'), s($b['user'] ?? '', 40)) && password_verify((string)($b['password'] ?? ''), (string)setting('admin_hash'));
    if (!$ok) { hit('login'); usleep(400000); fail('Identifiant ou mot de passe incorrect.', 401); }
    session_start(); session_regenerate_id(true);
    $_SESSION['uid'] = setting('admin_user'); $_SESSION['csrf'] = bin2hex(random_bytes(16)); $_SESSION['seen'] = time();
    out(['ok' => true, 'csrf' => $_SESSION['csrf'], 'user' => $_SESSION['uid']]);

case 'logout':
    session_start(); $_SESSION = []; session_destroy(); out(['ok' => true]);

case 'password':
    admin(); $b = body();
    if (!password_verify((string)($b['old'] ?? ''), (string)setting('admin_hash'))) fail('Mot de passe actuel incorrect.');
    if (strlen((string)($b['new'] ?? '')) < 10) fail('Nouveau mot de passe trop court (10 caractères minimum).');
    set_setting('admin_hash', password_hash((string)$b['new'], PASSWORD_DEFAULT)); out(['ok' => true]);

/* ---------------- tableau de bord ---------------- */
case 'stats':
    admin(); $p = db();
    $days = max(7, min(90, (int)($_GET['days'] ?? 30)));
    $from = date('Y-m-d', strtotime('-' . ($days - 1) . ' days'));
    $prevFrom = date('Y-m-d', strtotime('-' . (2 * $days - 1) . ' days'));
    $q = function (string $sql, array $args = []) use ($p) { $st = $p->prepare($sql); $st->execute($args); return $st; };
    $cnt = fn(string $type, string $a, ?string $b = null) => (int)$q("SELECT COUNT(" . ($type === 'visitors' ? 'DISTINCT vid' : '*') . ") FROM events WHERE type=? AND day>=?" . ($b ? ' AND day<?' : ''), array_filter([$type === 'visitors' ? 'view' : $type, $a, $b]))->fetchColumn();
    $resaCnt = fn(string $a, ?string $b = null) => (int)$q('SELECT COUNT(*) FROM reservations WHERE created_at>=?' . ($b ? ' AND created_at<?' : ''), array_filter([$a, $b]))->fetchColumn();
    $series = [];
    for ($i = $days - 1; $i >= 0; $i--) { $d = date('Y-m-d', strtotime("-$i days")); $series[$d] = ['day' => $d, 'visitors' => 0, 'views' => 0, 'requests' => 0, 'contacts' => 0]; }
    foreach ($q("SELECT day, COUNT(DISTINCT CASE WHEN type='view' THEN vid END) v, SUM(type='view') pv, SUM(type IN ('wa','tel','mail')) c FROM events WHERE day>=? GROUP BY day", [$from]) as $r)
        if (isset($series[$r['day']])) { $series[$r['day']]['visitors'] = (int)$r['v']; $series[$r['day']]['views'] = (int)$r['pv']; $series[$r['day']]['contacts'] = (int)$r['c']; }
    foreach ($q('SELECT substr(created_at,1,10) d, COUNT(*) n FROM reservations WHERE created_at>=? GROUP BY d', [$from]) as $r)
        if (isset($series[$r['d']])) $series[$r['d']]['requests'] = (int)$r['n'];
    $pages = $q("SELECT page, COUNT(*) n FROM events WHERE type='view' AND day>=? GROUP BY page ORDER BY n DESC", [$from])->fetchAll();
    $presta = $q('SELECT presta_name name, COUNT(*) n FROM reservations WHERE created_at>=? GROUP BY presta_name ORDER BY n DESC LIMIT 5', [$from])->fetchAll();
    $status = []; foreach (STATUSES as $s) $status[$s] = 0;
    foreach ($q('SELECT status, COUNT(*) n FROM reservations GROUP BY status') as $r) $status[$r['status']] = (int)$r['n'];
    $upcoming = array_map('resa_row', $q("SELECT * FROM reservations WHERE date>=? AND status IN ('confirmee','reportee') ORDER BY date, heure LIMIT 6", [date('Y-m-d')])->fetchAll());
    $pending = array_map('resa_row', $q("SELECT * FROM reservations WHERE status='attente' ORDER BY created_at DESC LIMIT 6")->fetchAll());
    $lieu = $q('SELECT lieu, COUNT(*) n FROM reservations WHERE created_at>=? GROUP BY lieu', [$from])->fetchAll();
    out(['ok' => true, 'days' => $days,
      'kpi' => [
        'visitors' => [$cnt('visitors', $from), $cnt('visitors', $prevFrom, $from)],
        'requests' => [$resaCnt($from), $resaCnt($prevFrom, $from)],
        'whatsapp' => [$cnt('wa', $from), $cnt('wa', $prevFrom, $from)],
        'calls'    => [$cnt('tel', $from), $cnt('tel', $prevFrom, $from)],
      ],
      'series' => array_values($series), 'pages' => $pages, 'presta' => $presta, 'status' => $status, 'lieu' => $lieu,
      'upcoming' => $upcoming, 'pending' => $pending]);

/* ---------------- images & vidéos du site ---------------- */
case 'diag':         // diagnostic « Images & vidéos » : version, dossier uploads, fichiers en base présents ou non
    admin();
    $dir = UPLOAD_DIR; $real = realpath($dir);
    $files = $real ? array_values(array_filter(scandir($real), fn($f) => $f[0] !== '.' && $f !== 'index.html')) : [];
    $rows = [];
    foreach (db()->query('SELECT slot, src, poster FROM media ORDER BY slot, pos, id') as $r)
        foreach (['src', 'poster'] as $k) if ($r[$k]) $rows[] = ['slot' => $r['slot'], 'file' => $r[$k], 'ok' => media_exists($r[$k])];
    out(['ok' => true, 'version' => DOUNEA_VERSION, 'php' => PHP_VERSION,
         'uploads_dir' => $real ?: $dir, 'uploads_exists' => (bool)$real, 'uploads_writable' => $real && is_writable($real),
         'uploads_count' => count($files), 'max_mb' => upload_max_mb(), 'db_rows' => $rows]);

case 'media':        // liste des choix actuels + taille maximale d'envoi
    admin(); out(['ok' => true, 'media' => media_map(true), 'max_mb' => upload_max_mb()]);

case 'media_upload': // envoi d'un fichier (formulaire multipart, champ « file »)
    admin(); out(['ok' => true] + media_upload());

case 'media_set':    // { slot, items: [{ src, poster }] } : remplace le contenu d'un emplacement
    admin(); $b = body(); media_set((string)($b['slot'] ?? ''), (array)($b['items'] ?? [])); out(['ok' => true, 'media' => media_map(true)]);

case 'media_reset':  // { slot } : revient à l'image / la vidéo d'origine
    admin(); $b = body(); media_set((string)($b['slot'] ?? ''), []); out(['ok' => true, 'media' => media_map(true)]);

/* ---------------- paramètres (coordonnées, réseaux, e-mails) ---------------- */
case 'settings':
    admin(); out(['ok' => true, 'settings' => settings_admin()]);

case 'settings_save':
    admin(); settings_save(body()); out(['ok' => true, 'settings' => settings_admin()]);

case 'mail_test':    // e-mail d'essai vers l'adresse de réception des demandes
    admin(); $to = sset('notify_email');
    if ($to === '') fail("Indiquez d'abord l'e-mail qui reçoit les demandes.");
    $ok = send_mail($to, 'Dounéa — e-mail de test', "Bonjour,\n\nCet e-mail de test confirme que l'envoi depuis le site Dounéa fonctionne.\nLes nouvelles demandes de réservation arriveront à cette adresse.\n\n— Espace administrateur Dounéa", null, 'bon.pdf', '', $err);
    $ok ? out(['ok' => true, 'to' => $to]) : fail($err ?: 'Envoi impossible.');

/* ---------------- notifications (nouvelles demandes) ---------------- */
case 'notif':
    admin(); session_write_close();
    $items = db()->query('SELECT * FROM reservations WHERE seen=0 ORDER BY created_at DESC LIMIT 20')->fetchAll();
    $pending = (int)db()->query("SELECT COUNT(*) FROM reservations WHERE status='attente'")->fetchColumn();
    out(['ok' => true, 'pending' => $pending, 'items' => array_map('resa_row', $items)]);

case 'seen':
    admin(); $b = body();
    if (!empty($b['all'])) db()->exec('UPDATE reservations SET seen=1 WHERE seen=0');
    elseif ($ids = array_values(array_filter(array_map('intval', (array)($b['ids'] ?? []))))) db()->prepare('UPDATE reservations SET seen=1 WHERE id IN (' . implode(',', array_fill(0, count($ids), '?')) . ')')->execute($ids);
    out(['ok' => true]);

/* ---------------- réservations ---------------- */
case 'resa':
    admin(); $w = []; $args = [];
    if (($st = $_GET['status'] ?? '') && in_array($st, STATUSES, true)) { $w[] = 'status=?'; $args[] = $st; }
    if ($v = s($_GET['q'] ?? '', 60)) { $w[] = '(nom LIKE ? OR tel LIKE ? OR ref LIKE ? OR quartier LIKE ?)'; array_push($args, "%$v%", "%$v%", "%$v%", "%$v%"); }
    if ($v = s($_GET['presta'] ?? '', 40)) { $w[] = 'presta_id=?'; $args[] = $v; }
    if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $_GET['from'] ?? '')) { $w[] = 'date>=?'; $args[] = $_GET['from']; }
    if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $_GET['to'] ?? '')) { $w[] = 'date<=?'; $args[] = $_GET['to']; }
    $st = db()->prepare('SELECT * FROM reservations' . ($w ? ' WHERE ' . implode(' AND ', $w) : '') . ' ORDER BY created_at DESC LIMIT 500');
    $st->execute($args);
    out(['ok' => true, 'items' => array_map('resa_row', $st->fetchAll())]);

case 'resa_update':
    admin(); $b = body(); $id = (int)($b['id'] ?? 0);
    $st = db()->prepare('SELECT * FROM reservations WHERE id=?'); $st->execute([$id]); $r = $st->fetch();
    if (!$r) fail('Réservation introuvable.', 404);
    $hist = json_decode($r['history'] ?: '[]', true); $set = []; $args = [];
    $labels = ['attente' => 'En attente', 'confirmee' => 'Confirmée', 'reportee' => 'Reportée', 'annulee' => 'Annulée', 'terminee' => 'Terminée'];
    if (isset($b['status']) && in_array($b['status'], STATUSES, true) && $b['status'] !== $r['status']) { $set[] = 'status=?'; $args[] = $b['status']; $hist[] = ['ts' => now(), 'txt' => 'Statut : ' . $labels[$b['status']]]; }
    if (isset($b['date']) && preg_match('/^\d{4}-\d{2}-\d{2}$/', $b['date']) && $b['date'] !== $r['date']) { $set[] = 'date=?'; $args[] = $b['date']; $hist[] = ['ts' => now(), 'txt' => 'Date déplacée au ' . date('d/m/Y', strtotime($b['date']))]; }
    if (isset($b['creneau']) && in_array($b['creneau'], ['Matin', 'Après-midi', 'Soir'], true) && $b['creneau'] !== $r['creneau']) { $set[] = 'creneau=?'; $args[] = $b['creneau']; }
    if (isset($b['heure']) && ($b['heure'] === '' || preg_match('/^\d{2}:\d{2}$/', $b['heure'])) && $b['heure'] !== $r['heure']) { $set[] = 'heure=?'; $args[] = $b['heure']; }
    if (isset($b['prix'])) { $set[] = 'prix=?'; $args[] = s($b['prix'], 60); }
    if (isset($b['note'])) { $set[] = 'note=?'; $args[] = s($b['note'], 1000); }
    if (!$set) out(['ok' => true, 'item' => resa_row($r)]);
    $set[] = 'updated_at=?'; $args[] = now(); $set[] = 'history=?'; $args[] = json_encode($hist, JSON_UNESCAPED_UNICODE); $args[] = $id;
    db()->prepare('UPDATE reservations SET ' . implode(',', $set) . ' WHERE id=?')->execute($args);
    $st->execute([$id]); out(['ok' => true, 'item' => resa_row($st->fetch())]);

case 'resa_delete':
    admin(); $b = body();
    db()->prepare('DELETE FROM reservations WHERE id=?')->execute([(int)($b['id'] ?? 0)]); out(['ok' => true]);

case 'clients':
    admin();
    $rows = db()->query("SELECT MAX(nom) nom, MAX(tel) tel, MAX(quartier) quartier, MAX(ville) ville, COUNT(*) total,
        SUM(status='terminee') faites, SUM(status='annulee') annulees, MAX(date) derniere, MIN(created_at) depuis
        FROM reservations GROUP BY REPLACE(REPLACE(tel,' ',''),'+','') ORDER BY derniere DESC")->fetchAll();
    // MySQL renvoie les SUM() en texte : on les remet en nombres.
    foreach ($rows as &$r) { $r['total'] = (int)$r['total']; $r['faites'] = (int)$r['faites']; $r['annulees'] = (int)$r['annulees']; }
    unset($r);
    out(['ok' => true, 'items' => $rows]);

case 'export':
    admin();
    header('Content-Type: text/csv; charset=utf-8'); header('Content-Disposition: attachment; filename="reservations-dounea-' . date('Y-m-d') . '.csv"');
    $f = fopen('php://output', 'w'); fwrite($f, "\xEF\xBB\xBF");
    fputcsv($f, ['Reçue le', 'Statut', 'Soin', 'Lieu', 'Date', 'Créneau', 'Heure', 'Client', 'Téléphone', 'Adresse', 'Quartier', 'Ville', 'Tarif', 'Commentaire', 'Note interne'], ';');
    foreach (db()->query('SELECT * FROM reservations ORDER BY date DESC') as $r)
        fputcsv($f, [$r['created_at'], $r['status'], $r['presta_name'], $r['lieu'], $r['date'], $r['creneau'], $r['heure'], $r['nom'], $r['tel'], $r['adresse'], $r['quartier'], $r['ville'], $r['prix'], $r['commentaire'], $r['note']], ';');
    exit;

/* ---------------- prestations & tarifs ---------------- */
case 'prestas':
    admin(); out(['ok' => true, 'items' => db()->query('SELECT * FROM prestations ORDER BY sort')->fetchAll()]);

case 'presta_save':
case 'presta_create':
    admin(); $b = body();
    $int = fn($v) => ($v === '' || $v === null) ? null : max(0, (int)$v);
    $name = s($b['name'] ?? '', 80); if (mb_strlen($name) < 2) fail('Nom de prestation requis.');
    $dur = s($b['duration'] ?? '', 20); if ($dur === '') fail('Durée requise.');
    $cab = $int($b['cab_min'] ?? null); if (!$cab) fail('Le prix au cabinet est requis.');
    $cabx = $int($b['cab_max'] ?? null); $dom = $int($b['dom_min'] ?? null); $domx = $dom ? $int($b['dom_max'] ?? null) : null;
    if ($cabx !== null && $cabx <= $cab) $cabx = null;
    if ($domx !== null && $domx <= $dom) $domx = null;
    $kind = ($b['kind'] ?? '') === 'pack' ? 'pack' : 'presta';
    $cat = $kind === 'pack' ? 'pack' : (in_array($b['cat'] ?? '', ['reflexo', 'massage', 'kine'], true) ? $b['cat'] : 'massage');
    $active = empty($b['active']) ? 0 : 1; $sub = s($b['sub'] ?? '', 120);
    $pdo = db();
    if ($a === 'presta_create') {
        // identifiant lisible tiré du nom (accents retirés sans dépendre d'iconv, qui varie selon le serveur)
        $ascii = strtr($name, ['à'=>'a','â'=>'a','ä'=>'a','á'=>'a','ç'=>'c','é'=>'e','è'=>'e','ê'=>'e','ë'=>'e','î'=>'i','ï'=>'i','í'=>'i','ô'=>'o','ö'=>'o','ó'=>'o','ù'=>'u','û'=>'u','ü'=>'u','ú'=>'u','ÿ'=>'y','œ'=>'oe','æ'=>'ae',
            'À'=>'a','Â'=>'a','Ç'=>'c','É'=>'e','È'=>'e','Ê'=>'e','Ë'=>'e','Î'=>'i','Ï'=>'i','Ô'=>'o','Ù'=>'u','Û'=>'u','Ü'=>'u','Œ'=>'oe']);
        $base = strtolower(trim((string)preg_replace('/[^a-z0-9]+/i', '-', $ascii), '-'));
        $base = substr($base ?: 'soin', 0, 30); $id = $base; $i = 2;
        $chk = $pdo->prepare('SELECT COUNT(*) FROM prestations WHERE id=?');
        while (true) { $chk->execute([$id]); if (!(int)$chk->fetchColumn()) break; $id = $base . '-' . $i++; }
        $sort = (int)$pdo->query('SELECT COALESCE(MAX(sort),0)+1 FROM prestations')->fetchColumn();
        $pdo->prepare('INSERT INTO prestations(id,kind,cat,name,sub,duration,cab_min,cab_max,dom_min,dom_max,star,active,sort) VALUES(?,?,?,?,?,?,?,?,?,?,0,?,?)')
            ->execute([$id, $kind, $cat, $name, $sub, $dur, $cab, $cabx, $dom, $domx, $active, $sort]);
    } else {
        $id = s($b['id'] ?? '', 40);
        $st = $pdo->prepare('SELECT COUNT(*) FROM prestations WHERE id=?'); $st->execute([$id]); if (!(int)$st->fetchColumn()) fail('Prestation introuvable.', 404);
        $pdo->prepare('UPDATE prestations SET kind=?, cat=?, name=?, sub=?, duration=?, cab_min=?, cab_max=?, dom_min=?, dom_max=?, active=? WHERE id=?')
            ->execute([$kind, $cat, $name, $sub, $dur, $cab, $cabx, $dom, $domx, $active, $id]);
    }
    $st = $pdo->prepare('SELECT * FROM prestations WHERE id=?'); $st->execute([$id]); out(['ok' => true, 'item' => $st->fetch()]);

case 'presta_delete':
    admin(); $b = body();
    db()->prepare('DELETE FROM prestations WHERE id=?')->execute([s($b['id'] ?? '', 40)]); out(['ok' => true]);

default: fail('Action inconnue.', 404);
}
} catch (Throwable $e) {
    error_log('[dounea] ' . $e->getMessage());
    fail('Erreur serveur. Réessayez dans un instant.', 500);
}
