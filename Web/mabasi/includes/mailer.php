<?php
/* Petites fonctions communes : réponse JSON, nettoyage, envoi d'e-mail MIME avec pièces jointes */
require_once __DIR__ . '/config.php';

function json_out(array $data, int $code = 200): void {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function clean(string $s, int $max = 2000): string {
    $s = trim(str_replace(["\r\n", "\r"], "\n", $s));
    $s = preg_replace('/[^\P{C}\n\t]/u', '', $s) ?? '';
    return mb_substr($s, 0, $max);
}

function header_safe(string $s): string {
    return trim(preg_replace('/[\r\n]+/', ' ', $s));
}

function encode_header(string $s): string {
    return '=?UTF-8?B?' . base64_encode(header_safe($s)) . '?=';
}

/** Anti-spam simple : champ caché rempli ou formulaire envoyé en moins de 3 s */
function looks_like_spam(): bool {
    if (!empty($_POST['website'])) return true;
    $t = (int)($_POST['t'] ?? 0);
    if ($t > 0 && (microtime(true) * 1000 - $t) < 3000) return true;
    return false;
}

/** Limite : 8 envois par heure et par adresse IP */
function rate_limited(string $bucket, int $max = 8): bool {
    $dir = sys_get_temp_dir() . '/mabasi_rl';
    if (!is_dir($dir)) @mkdir($dir, 0700, true);
    $file = $dir . '/' . $bucket . '_' . md5($_SERVER['REMOTE_ADDR'] ?? 'x');
    $now = time();
    $hits = array_filter(array_map('intval', @file($file, FILE_IGNORE_NEW_LINES) ?: []), fn($h) => $h > $now - 3600);
    if (count($hits) >= $max) return true;
    $hits[] = $now;
    @file_put_contents($file, implode("\n", $hits));
    return false;
}

/**
 * Envoie un e-mail texte + HTML, avec pièces jointes éventuelles.
 * $attachments = [['path' => '/chemin/fichier', 'name' => 'nom.png', 'type' => 'image/png'], ...]
 */
function send_mail(string $to, string $subject, string $text, string $html = '', array $attachments = [], string $replyTo = ''): bool {
    $mixed = 'mix_' . bin2hex(random_bytes(8));
    $alt = 'alt_' . bin2hex(random_bytes(8));
    $headers = [
        'From: ' . encode_header(MAIL_FROM_NAME) . ' <' . MAIL_FROM . '>',
        'MIME-Version: 1.0',
        'Content-Type: multipart/mixed; boundary="' . $mixed . '"',
        'X-Mailer: Mabasi website',
    ];
    if ($replyTo && filter_var($replyTo, FILTER_VALIDATE_EMAIL)) $headers[] = 'Reply-To: ' . header_safe($replyTo);

    $body = "--$mixed\r\nContent-Type: multipart/alternative; boundary=\"$alt\"\r\n\r\n";
    $body .= "--$alt\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n" . chunk_split(base64_encode($text)) . "\r\n";
    if ($html) $body .= "--$alt\r\nContent-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n" . chunk_split(base64_encode($html)) . "\r\n";
    $body .= "--$alt--\r\n";
    foreach ($attachments as $a) {
        if (!is_file($a['path'])) continue;
        $name = encode_header($a['name']);
        $body .= "--$mixed\r\nContent-Type: " . ($a['type'] ?? 'application/octet-stream') . "; name=\"$name\"\r\n"
               . "Content-Transfer-Encoding: base64\r\nContent-Disposition: attachment; filename=\"$name\"\r\n\r\n"
               . chunk_split(base64_encode(file_get_contents($a['path']))) . "\r\n";
    }
    $body .= "--$mixed--";
    return mail($to, encode_header($subject), $body, implode("\r\n", $headers), '-f' . MAIL_FROM);
}
