<?php
/*
 * PARAMÈTRES DU SITE — modifiables dans l'admin (menu « Paramètres »).
 *
 *   Coordonnées affichées sur le site : WhatsApp, téléphone, e-mail de contact,
 *   réseaux sociaux (Facebook, Instagram, TikTok, LinkedIn).
 *   E-mails : adresse qui reçoit les nouvelles demandes, expéditeur, serveur SMTP.
 *
 * Les valeurs sont rangées dans la table « settings ». Sans valeur enregistrée,
 * on utilise celles de config.php (notify_email) ou celles par défaut ci-dessous.
 */
 
/* Valeurs par défaut (avant tout réglage dans l'admin) */
const SITE_DEFAULTS = [
    'wa'        => '+229 01 42 77 70 77',  // numéro WhatsApp qui reçoit les messages du site
    'phone'     => '(+229) 01 42 77 70 77', // téléphone affiché (appels)
    'mail'      => 'contact@dounea.com',    // e-mail affiché sur le site (bouton « Par e-mail »)
    'facebook'  => 'https://www.facebook.com/share/1fR4HmwkeR/',
    'instagram' => 'https://www.instagram.com/dounea_therapeutique',
    'tiktok'    => 'https://www.tiktok.com/@dounea_kine',
    'linkedin'  => 'https://www.linkedin.com/in/doun%C3%A9a-undefined-a88242451',
];
const PUBLIC_KEYS = ['wa', 'phone', 'mail', 'facebook', 'instagram', 'tiktok', 'linkedin'];
const MAIL_KEYS = ['notify_email', 'mail_from', 'mail_from_name', 'smtp_host', 'smtp_port', 'smtp_secure', 'smtp_user'];
 
/* Toutes les valeurs enregistrées (préfixe « s_ » dans la table settings) */
function site_settings(): array {
    static $cache = null;
    if ($cache !== null) return $cache;
    $cache = [];
    foreach (db()->query("SELECT k, v FROM settings WHERE k LIKE 's\\_%'") as $r) $cache[substr($r['k'], 2)] = (string)$r['v'];
    return $cache;
}
function sset(string $k): string {
    global $CFG;
    $s = site_settings();
    if (array_key_exists($k, $s)) return $s[$k];
    if ($k === 'notify_email') return (string)($CFG['notify_email'] ?? '');
    return SITE_DEFAULTS[$k] ?? '';
}
 
/* Ce que le site public reçoit (coordonnées + réseaux) */
function site_public(): array {
    $o = []; foreach (PUBLIC_KEYS as $k) $o[$k] = sset($k);
    return $o;
}
 
/* Ce que l'admin affiche dans « Paramètres » (le mot de passe SMTP n'est jamais renvoyé) */
function settings_admin(): array {
    $o = site_public();
    foreach (MAIL_KEYS as $k) $o[$k] = sset($k);
    $o['smtp_pass_set'] = sset('smtp_pass') !== '';
    $o['mail_mode'] = sset('smtp_host') !== '' ? 'smtp' : 'mail';
    return $o;
}
 
/* Enregistrement avec vérifications */
function settings_save(array $b): void {
    $url = function (string $k) use ($b): ?string {
        if (!array_key_exists($k, $b)) return null;
        $v = trim((string)$b[$k]);
        if ($v === '') return '';
        if (!preg_match('~^https://[^\s"<>]+$~i', $v)) fail("Lien $k invalide : il doit commencer par https://");
        return mb_substr($v, 0, 300);
    };
    $mail = function (string $k, bool $required = false) use ($b): ?string {
        if (!array_key_exists($k, $b)) return null;
        $v = trim((string)$b[$k]);
        if ($v === '' && !$required) return '';
        if (!filter_var($v, FILTER_VALIDATE_EMAIL)) fail('Adresse e-mail invalide : ' . ($v ?: '(vide)'));
        return $v;
    };
    $phone = function (string $k) use ($b): ?string {
        if (!array_key_exists($k, $b)) return null;
        $v = s($b[$k], 40);
        if (strlen(preg_replace('/\D/', '', $v)) < 8) fail('Numéro invalide : ' . ($v ?: '(vide)'));
        return $v;
    };
    $new = [
        'wa' => $phone('wa'), 'phone' => $phone('phone'), 'mail' => $mail('mail', true),
        'facebook' => $url('facebook'), 'instagram' => $url('instagram'), 'tiktok' => $url('tiktok'), 'linkedin' => $url('linkedin'),
        'notify_email' => $mail('notify_email'), 'mail_from' => $mail('mail_from'),
        'mail_from_name' => array_key_exists('mail_from_name', $b) ? s($b['mail_from_name'], 60) : null,
        'smtp_host' => array_key_exists('smtp_host', $b) ? (preg_match('/^[a-z0-9.-]*$/i', trim((string)$b['smtp_host'])) ? trim((string)$b['smtp_host']) : fail('Serveur SMTP invalide.')) : null,
        'smtp_port' => array_key_exists('smtp_port', $b) ? (string)max(0, min(65535, (int)$b['smtp_port'])) : null,
        'smtp_secure' => array_key_exists('smtp_secure', $b) ? (in_array($b['smtp_secure'], ['tls', 'ssl', 'none'], true) ? $b['smtp_secure'] : 'tls') : null,
        'smtp_user' => array_key_exists('smtp_user', $b) ? s($b['smtp_user'], 120) : null,
    ];
    // mot de passe SMTP : changé seulement s'il est saisi (ou effacé avec smtp_pass_clear)
    if (!empty($b['smtp_pass_clear'])) $new['smtp_pass'] = '';
    elseif (isset($b['smtp_pass']) && (string)$b['smtp_pass'] !== '') $new['smtp_pass'] = (string)$b['smtp_pass'];
    foreach ($new as $k => $v) if ($v !== null) set_setting('s_' . $k, $v);
}
 
/* Ligne de coordonnées (bas du bon PDF, e-mails) */
function contact_line(): string {
    return 'WhatsApp : ' . sset('wa') . '   ·   Tél. : ' . sset('phone') . '   ·   ' . sset('mail') . '   ·   Abomey-Calavi, Bénin';
}
 
/* =====================================================================
 * ENVOI D'E-MAILS
 *   - avec un serveur SMTP réglé dans l'admin (Gmail, Hostinger, OVH…) : fonctionne
 *     aussi en local avec XAMPP ;
 *   - sinon avec la fonction mail() de l'hébergeur (ne part pas depuis XAMPP).
 * Renvoie true si l'envoi a été accepté. $err reçoit le message d'erreur éventuel.
 * ===================================================================== */
function send_mail(string $to, string $subject, string $text, ?string $pdf = null, string $file = 'bon.pdf', string $replyTo = '', ?string &$err = null): bool {
    $err = null;
    if (!filter_var($to, FILTER_VALIDATE_EMAIL)) { $err = 'Adresse du destinataire invalide.'; return false; }
    $host = preg_replace('/^www\./', '', preg_replace('/:\d+$/', '', $_SERVER['HTTP_HOST'] ?? 'dounea.com'));
    $smtp = sset('smtp_host') !== '';
    $from = sset('mail_from') ?: ($smtp && filter_var(sset('smtp_user'), FILTER_VALIDATE_EMAIL) ? sset('smtp_user') : 'no-reply@' . $host);
    $name = sset('mail_from_name') ?: 'Dounéa';
    $enc = fn(string $t) => '=?UTF-8?B?' . base64_encode($t) . '?=';
    $h = 'From: ' . $enc($name) . " <$from>\r\nMIME-Version: 1.0\r\n" . ($replyTo && filter_var($replyTo, FILTER_VALIDATE_EMAIL) ? "Reply-To: $replyTo\r\n" : '');
    $text = str_replace(["\r\n", "\n"], ["\n", "\r\n"], $text);
    if ($pdf === null) {
        $h .= "Content-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: 8bit";
        $body = $text;
    } else {
        $b = 'dn' . bin2hex(random_bytes(8));
        $h .= "Content-Type: multipart/mixed; boundary=\"$b\"";
        $body = "--$b\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: 8bit\r\n\r\n$text\r\n"
              . "--$b\r\nContent-Type: application/pdf; name=\"$file\"\r\nContent-Transfer-Encoding: base64\r\nContent-Disposition: attachment; filename=\"$file\"\r\n\r\n"
              . chunk_split(base64_encode($pdf)) . "--$b--";
    }
    if (!$smtp) {
        if (!function_exists('mail')) { $err = "L'e-mail n'a pas pu partir. Vérifiez le compte d'envoi dans Paramètres."; error_log('[dounea] mail() désactivée'); return false; }
        $ok = @mail($to, $enc($subject), $body, $h);
        if (!$ok) { $err = "L'e-mail n'a pas pu partir. Vérifiez le compte d'envoi dans Paramètres."; error_log('[dounea] mail() a échoué (normal avec XAMPP : régler le SMTP)'); }
        return $ok;
    }
    try {
        $data = "Date: " . date('r') . "\r\nTo: <$to>\r\nSubject: " . $enc($subject) . "\r\nMessage-ID: <" . bin2hex(random_bytes(12)) . "@$host>\r\n$h\r\n\r\n$body";
        smtp_send($to, $from, $data);
        return true;
    } catch (Throwable $e) {
        // détail technique dans le journal PHP ; message simple pour l'admin
        error_log('[dounea] SMTP : ' . $e->getMessage());
        $err = strpos($e->getMessage(), 'refusé') !== false ? $e->getMessage()
             : "Envoi impossible : vérifiez l'adresse et le port du compte d'envoi.";
        return false;
    }
}
 
/* Petit client SMTP (STARTTLS / SSL, identification AUTH LOGIN) */
function smtp_send(string $to, string $from, string $data): void {
    $host = sset('smtp_host'); $secure = sset('smtp_secure') ?: 'tls';
    $port = (int)sset('smtp_port') ?: ($secure === 'ssl' ? 465 : ($secure === 'tls' ? 587 : 25));
    $ssl = ['verify_peer' => true, 'verify_peer_name' => true, 'SNI_enabled' => true, 'peer_name' => $host];
    // XAMPP (Windows) : certificats racines fournis avec Apache si PHP n'en a pas
    if (!ini_get('openssl.cafile') && is_file('C:/xampp/apache/bin/curl-ca-bundle.crt')) $ssl['cafile'] = 'C:/xampp/apache/bin/curl-ca-bundle.crt';
    $ctx = stream_context_create(['ssl' => $ssl]);
    $s = @stream_socket_client(($secure === 'ssl' ? 'ssl://' : 'tcp://') . "$host:$port", $no, $msg, 15, STREAM_CLIENT_CONNECT, $ctx);
    if (!$s) throw new RuntimeException("Connexion au serveur SMTP $host:$port impossible ($msg).");
    stream_set_timeout($s, 20);
    $read = function () use ($s): string { $r = ''; while (($l = fgets($s, 1024)) !== false) { $r .= $l; if (strlen($l) < 4 || $l[3] === ' ') break; } return $r; };
    $cmd = function (?string $c, array $ok) use ($s, $read): string {
        if ($c !== null) fwrite($s, $c . "\r\n");
        $r = $read();
        if (!in_array((int)substr($r, 0, 3), $ok, true)) throw new RuntimeException('Réponse du serveur SMTP : ' . trim($r ?: 'aucune'));
        return $r;
    };
    $ehlo = 'EHLO ' . (preg_replace('/[^a-z0-9.-]/i', '', (string)gethostname()) ?: 'localhost');
    $cmd(null, [220]); $cmd($ehlo, [250]);
    if ($secure === 'tls') {
        $cmd('STARTTLS', [220]);
        $m = STREAM_CRYPTO_METHOD_TLS_CLIENT | (defined('STREAM_CRYPTO_METHOD_TLSv1_2_CLIENT') ? STREAM_CRYPTO_METHOD_TLSv1_2_CLIENT : 0) | (defined('STREAM_CRYPTO_METHOD_TLSv1_3_CLIENT') ? STREAM_CRYPTO_METHOD_TLSv1_3_CLIENT : 0);
        if (!@stream_socket_enable_crypto($s, true, $m)) throw new RuntimeException('Connexion sécurisée (TLS) impossible avec le serveur SMTP.');
        $cmd($ehlo, [250]);
    }
    if (sset('smtp_user') !== '') {
        $cmd('AUTH LOGIN', [334]); $cmd(base64_encode(sset('smtp_user')), [334]);
        try { $cmd(base64_encode(sset('smtp_pass')), [235]); }
        catch (RuntimeException $e) { throw new RuntimeException('Identifiant ou mot de passe SMTP refusé. (Gmail : utilisez un « mot de passe d’application ».)'); }
    }
    $cmd("MAIL FROM:<$from>", [250]); $cmd("RCPT TO:<$to>", [250, 251]); $cmd('DATA', [354]);
    fwrite($s, preg_replace('/^\./m', '..', $data) . "\r\n.\r\n"); $cmd(null, [250]);
    fwrite($s, "QUIT\r\n"); fclose($s);
}
 