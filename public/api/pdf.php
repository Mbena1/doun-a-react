<?php
/*
 * BON DE RÉSERVATION DOUNÉA — génération du fichier PDF (sans bibliothèque).
 *
 *   bon_pdf($r)  reçoit une ligne de la table « reservations » et renvoie
 *                le contenu du PDF (format A4, une page).
 *
 * Polices standard du lecteur PDF (Helvetica / Times) : rien à installer.
 * Le logo est le fichier pdf-logo.jpg placé à côté de ce fichier.
 * Coordonnées en bas du bon : celles de l'admin (Paramètres), sinon PDF_CONTACT ci-dessous.
 */

const PDF_CONTACT = 'WhatsApp / Tél. : +229 01 42 77 70 77   ·   contact@dounea.com   ·   Abomey-Calavi, Bénin';

/* Largeurs des caractères Helvetica (pour centrer, aligner à droite et couper les lignes). */
const PDF_W = [
  'F1' => [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584,761,556,500,222,556,333,1000,556,556,333,1000,667,333,1000,500,611,500,500,222,222,333,333,350,556,1000,333,1000,500,333,944,500,500,667,278,333,556,556,556,556,260,556,333,737,370,556,584,333,737,333,400,584,333,333,333,556,537,278,333,333,365,556,834,834,834,611,667,667,667,667,667,667,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,500,556,556,556,556,278,278,278,278,556,556,556,556,556,556,556,584,611,556,556,556,556,500,556,500],
  'F2' => [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584,761,556,500,278,556,500,1000,556,556,333,1000,667,333,1000,500,611,500,500,278,278,500,500,350,556,1000,333,1000,556,333,944,500,500,667,278,333,556,556,556,556,280,556,333,737,370,556,584,333,737,333,400,584,333,333,333,611,556,278,333,333,365,556,834,834,834,611,722,722,722,722,722,722,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,556,556,556,556,556,278,278,278,278,611,611,611,611,611,611,611,584,611,611,611,611,611,556,611,556],
];

/* Petit moteur PDF : textes, rectangles, lignes et une image JPEG. */
final class MiniPdf {
    private string $s = '';            // contenu de la page (instructions PDF)
    private ?array $img = null;        // image JPEG [données, largeur, hauteur]
    const H = 842;                     // hauteur d'une page A4 en points

    /* Texte en Windows-1252 (accents français) */
    /* UTF-8 → Windows-1252 (iconv, ou mbstring si iconv n'est pas disponible / échoue, ex. sous Windows) */
    static function cp1252(string $t): string {
        $t = strtr($t, ['’' => "'", '‘' => "'", '…' => '...', "\u{202F}" => ' ', "\u{00A0}" => ' ']);
        $r = function_exists('iconv') ? @iconv('UTF-8', 'Windows-1252//TRANSLIT//IGNORE', $t) : false;
        if ($r === false && function_exists('mb_convert_encoding')) $r = @mb_convert_encoding($t, 'Windows-1252', 'UTF-8');
        return $r === false ? (string)preg_replace('/[^\x20-\x7E]/', '?', $t) : $r;
    }
    static function enc(string $t): string {
        $t = self::cp1252($t);
        return strtr((string)$t, ['\\' => '\\\\', '(' => '\\(', ')' => '\\)', "\r" => '', "\n" => ' ']);
    }
    /* Largeur d'un texte en points */
    static function width(string $t, string $font, float $size): float {
        if ($font === 'F3') return mb_strlen($t) * $size * 0.5;
        $t = self::cp1252($t); $w = 0;
        for ($i = 0, $n = strlen($t); $i < $n; $i++) { $c = ord($t[$i]); $w += $c >= 32 ? PDF_W[$font][$c - 32] : 0; }
        return $w * $size / 1000;
    }
    /* Coupe un texte en lignes de largeur maximale $max */
    static function wrap(string $t, string $font, float $size, float $max): array {
        $lines = []; $cur = '';
        foreach (preg_split('/\s+/u', trim($t)) as $word) {
            $try = $cur === '' ? $word : "$cur $word";
            if ($cur !== '' && self::width($try, $font, $size) > $max) { $lines[] = $cur; $cur = $word; } else $cur = $try;
        }
        if ($cur !== '') $lines[] = $cur;
        return $lines ?: [''];
    }
    private static function rgb(string $hex): string {
        return implode(' ', array_map(fn($i) => round(hexdec(substr($hex, $i, 2)) / 255, 3), [1, 3, 5]));
    }
    /* Rectangle plein ($y = haut du rectangle, mesuré depuis le haut de la page) */
    function rect(float $x, float $y, float $w, float $h, string $color): void {
        $this->s .= self::rgb($color) . " rg $x " . (self::H - $y - $h) . " $w $h re f\n";
    }
    function line(float $x1, float $y, float $x2, string $color, float $width = .6): void {
        $yy = self::H - $y;
        $this->s .= self::rgb($color) . " RG $width w $x1 $yy m $x2 $yy l S\n";
    }
    /* Texte ($y = ligne de base, depuis le haut). $align : L, C ou R */
    function text(float $x, float $y, string $t, string $font = 'F1', float $size = 11, string $color = '#163d1c', string $align = 'L'): void {
        if ($align !== 'L') { $w = self::width($t, $font, $size); $x -= $align === 'C' ? $w / 2 : $w; }
        $this->s .= 'BT ' . self::rgb($color) . " rg /$font $size Tf " . round($x, 2) . ' ' . round(self::H - $y, 2) . ' Td (' . self::enc($t) . ") Tj ET\n";
    }
    function image(string $file, float $x, float $y, float $w): void {
        if (!is_file($file) || !($info = @getimagesize($file)) || $info[2] !== IMAGETYPE_JPEG) return;
        $this->img = [file_get_contents($file), $info[0], $info[1]];
        $h = $w * $info[1] / $info[0];
        $this->s .= "q $w 0 0 $h $x " . (self::H - $y - $h) . " cm /Im1 Do Q\n";
    }
    /* Assemble le fichier PDF final */
    function output(string $title): string {
        $o = []; // objets PDF numérotés à partir de 1
        $o[] = '<< /Type /Catalog /Pages 2 0 R >>';
        $o[] = '<< /Type /Pages /Kids [3 0 R] /Count 1 >>';
        $o[] = '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R /F3 6 0 R >>'
             . ($this->img ? ' /XObject << /Im1 8 0 R >>' : '') . ' >> /Contents 7 0 R >>';
        foreach (['Helvetica', 'Helvetica-Bold', 'Times-Bold'] as $f) $o[] = "<< /Type /Font /Subtype /Type1 /BaseFont /$f /Encoding /WinAnsiEncoding >>";
        $o[] = '<< /Length ' . strlen($this->s) . " >>\nstream\n" . $this->s . "\nendstream";
        if ($this->img) $o[] = "<< /Type /XObject /Subtype /Image /Width {$this->img[1]} /Height {$this->img[2]} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " . strlen($this->img[0]) . " >>\nstream\n" . $this->img[0] . "\nendstream";
        $o[] = '<< /Title (' . self::enc($title) . ') /Producer (Dounea) /CreationDate (D:' . date('YmdHis') . ') >>';
        $pdf = "%PDF-1.4\n%\xE2\xE3\xCF\xD3\n"; $xref = [];
        foreach ($o as $i => $obj) { $xref[] = strlen($pdf); $pdf .= ($i + 1) . " 0 obj\n$obj\nendobj\n"; }
        $start = strlen($pdf); $n = count($o) + 1;
        $pdf .= "xref\n0 $n\n0000000000 65535 f \n";
        foreach ($xref as $off) $pdf .= sprintf("%010d 00000 n \n", $off);
        return $pdf . "trailer\n<< /Size $n /Root 1 0 R /Info " . count($o) . " 0 R >>\nstartxref\n$start\n%%EOF";
    }
}

/* ---------- Le bon de réservation ---------- */
function bon_pdf(array $r): string {
    $VERT = '#195421'; $NUIT = '#0F2F15'; $OR = '#CAA345'; $IVOIRE = '#F7F3E8'; $INK = '#163d1c'; $MUTE = '#4d6a51';
    $p = new MiniPdf(); $L = 50; $R = 545; // marges gauche / droite

    // ===== En-tête vert : logo + titre + référence =====
    $p->rect(0, 0, 595, 150, $VERT);
    $p->image(__DIR__ . '/pdf-logo.jpg', $L - 6, 16, 170);
    $p->text($R, 70, 'BON DE RÉSERVATION', 'F2', 15, '#FFFFFF', 'R');
    $recue = strtotime((string)$r['created_at']) ?: time();
    $p->text($R, 94, 'Demande reçue le ' . date('d/m/Y', $recue) . ' à ' . date('H:i', $recue), 'F1', 10, $OR, 'R');
    $p->rect(0, 150, 595, 4, $OR);

    // ===== Statut =====
    $st = ['attente' => 'En attente de confirmation', 'confirmee' => 'Rendez-vous confirmé', 'reportee' => 'Rendez-vous reporté',
           'annulee' => 'Rendez-vous annulé', 'terminee' => 'Séance effectuée'][$r['status']] ?? '';
    $y = 196;
    $p->text($L, $y, 'Bonjour ' . $r['nom'] . ',', 'F3', 17, $VERT);
    $p->text($L, $y + 22, 'Voici le récapitulatif de votre demande de réservation chez Dounéa.', 'F1', 11, $MUTE);
    $p->text($R, $y, $st, 'F2', 10, $r['status'] === 'annulee' ? '#a33a1e' : $OR, 'R');

    // ===== Tableau du détail de la commande =====
    $jours = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
    $mois = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
    $d = strtotime((string)$r['date']);
    $date = $d ? $jours[(int)date('w', $d)] . ' ' . date('j', $d) . ' ' . $mois[(int)date('n', $d) - 1] . ' ' . date('Y', $d) : (string)$r['date'];
    $rows = [
        ['Soin', $r['presta_name']],
        ['Lieu', $r['lieu'] === 'domicile' ? 'À domicile' : 'Au cabinet (Abomey-Calavi)'],
        ['Date souhaitée', $date],
        ['Créneau', $r['creneau'] . ($r['heure'] ? ' · ' . $r['heure'] : '')],
        ['Nom', $r['nom']],
        ['Téléphone', $r['tel']],
    ];
    if (!empty($r['email'])) $rows[] = ['E-mail', $r['email']];
    if ($r['lieu'] === 'domicile') $rows[] = ['Adresse', implode(', ', array_filter([$r['adresse'], $r['quartier'], $r['ville']]))];
    if (!empty($r['commentaire'])) $rows[] = ['Commentaire', $r['commentaire']];

    $y += 52; $colV = $L + 150; $maxV = $R - $colV - 14;
    $p->text($L, $y, 'DÉTAIL DE LA COMMANDE', 'F2', 9, $OR); $y += 10;
    foreach ($rows as $i => [$k, $v]) {
        $lines = MiniPdf::wrap((string)$v, 'F2', 11, $maxV);
        $h = 16 + 15 * count($lines);
        if ($i % 2 === 0) $p->rect($L, $y, $R - $L, $h, $IVOIRE);
        $p->text($L + 14, $y + 19, $k, 'F1', 10, $MUTE);
        foreach ($lines as $j => $ln) $p->text($colV, $y + 19 + 15 * $j, $ln, 'F2', 11, $INK);
        $y += $h;
    }
    $p->line($L, $y, $R, '#d9d2bf');

    // ===== Tarif =====
    $y += 22;
    $p->rect($L, $y, $R - $L, 64, $NUIT);
    $p->text($L + 18, $y + 27, 'TARIF INDICATIF', 'F2', 9, $OR);
    $p->text($L + 18, $y + 45, $r['lieu'] === 'domicile' ? 'Déplacement inclus selon la distance' : 'Réglé sur place, le jour du soin', 'F1', 9, '#FFFFFF');
    $p->text($R - 18, $y + 41, $r['prix'] ?: 'Sur devis', 'F3', 22, '#FFFFFF', 'R');

    // ===== Informations =====
    $y += 96;
    $info = [
        'Ceci est une demande de réservation, pas encore une confirmation : Dounéa vérifie la disponibilité et vous recontacte rapidement (WhatsApp ou appel).',
        'Pour modifier ou annuler, répondez simplement à notre message WhatsApp ou appelez-nous.',
    ];
    foreach ($info as $t) {
        $p->rect($L, $y - 8, 3, 3, $OR);
        foreach (MiniPdf::wrap($t, 'F1', 10, $R - $L - 14) as $ln) { $p->text($L + 12, $y, $ln, 'F1', 10, $MUTE); $y += 14; }
        $y += 6;
    }

    // ===== Pied de page =====
    $p->line($L, 784, $R, $OR, 1);
    $p->text(297.5, 804, 'Dounéa · Bien-être & Kinésithérapie', 'F3', 12, $VERT, 'C');
    $p->text(297.5, 821, function_exists('contact_line') ? contact_line() : PDF_CONTACT, 'F1', 8.5, $MUTE, 'C'); // coordonnées des Paramètres
    return $p->output('Bon de réservation Dounéa');
}
