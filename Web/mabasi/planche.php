<?php
/* ==========================================================================
   Réception des demandes de la page /create (configurateur de planches)
   - enregistre tout dans /commandes/<référence>/ (dossier protégé, accessible via FTP/WinSCP)
   - envoie un e-mail à MAIL_TO avec le récapitulatif, l'aperçu et les fichiers
   - envoie une confirmation au client
   ========================================================================== */
require __DIR__ . '/includes/mailer.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') json_out(['ok' => false, 'error' => 'Method not allowed'], 405);
if (empty($_POST) && (int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 0) {
    json_out(['ok' => false, 'error' => 'Files too large for the server (limit ' . ini_get('post_max_size') . ').'], 413);
}
if (!empty($_POST['website'])) json_out(['ok' => true, 'ref' => 'MB']);
if (rate_limited('planche', 6)) json_out(['ok' => false, 'error' => 'Too many requests, please try again later.'], 429);

$name = clean($_POST['name'] ?? '', 120);
$company = clean($_POST['company'] ?? '', 120);
$email = clean($_POST['email'] ?? '', 200);
$phone = clean($_POST['phone'] ?? '', 50);
$deadline = clean($_POST['deadline'] ?? '', 20);
$comment = clean($_POST['comment'] ?? '', 5000);
$order = json_decode($_POST['order'] ?? '', true);

if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || !is_array($order) || empty($_POST['terms'])) {
    json_out(['ok' => false, 'error' => 'Missing information.'], 422);
}

/* ---------- Dossier de la commande ---------- */
$ref = 'MB-' . date('ymd') . '-' . strtoupper(bin2hex(random_bytes(2)));
$dir = __DIR__ . '/commandes/' . $ref;
if (!@mkdir($dir, 0750, true)) json_out(['ok' => false, 'error' => 'Server storage error.'], 500);

$allowed = ['png', 'jpg', 'jpeg', 'webp', 'svg', 'pdf', 'ai', 'eps'];
$saved = [];   // [path, name, type, size]
$previews = [];
$layouts = [];

function collect(string $field): array {
    if (empty($_FILES[$field]['name'])) return [];
    $out = [];
    foreach ((array)$_FILES[$field]['name'] as $i => $n) {
        $out[] = ['name' => $n, 'tmp' => $_FILES[$field]['tmp_name'][$i], 'error' => $_FILES[$field]['error'][$i], 'size' => $_FILES[$field]['size'][$i]];
    }
    return $out;
}
function safe_name(string $n): string {
    $n = preg_replace('/[^A-Za-z0-9._-]+/', '_', basename($n));
    return trim($n, '._') ?: 'file';
}
$mime = ['png' => 'image/png', 'jpg' => 'image/jpeg', 'jpeg' => 'image/jpeg', 'webp' => 'image/webp', 'svg' => 'image/svg+xml', 'pdf' => 'application/pdf', 'ai' => 'application/postscript', 'eps' => 'application/postscript'];

foreach (['files' => &$saved, 'previews' => &$previews, 'layouts' => &$layouts] as $field => &$bucket) {
    foreach (collect($field) as $f) {
        if ($f['error'] !== UPLOAD_ERR_OK || !is_uploaded_file($f['tmp'])) continue;
        $ext = strtolower(pathinfo($f['name'], PATHINFO_EXTENSION));
        if (!in_array($ext, $allowed, true)) continue;
        $target = $dir . '/' . ($field === 'files' ? '' : $field . '-') . safe_name($f['name']);
        $k = 1;
        while (file_exists($target)) $target = preg_replace('/(\.\w+)$/', '-' . $k++ . '$1', $target);
        if (move_uploaded_file($f['tmp'], $target)) {
            $bucket[] = ['path' => $target, 'name' => basename($target), 'type' => $mime[$ext] ?? 'application/octet-stream', 'size' => filesize($target)];
        }
    }
}
unset($bucket);

$meta = ['ref' => $ref, 'date' => date('c'), 'customer' => compact('name', 'company', 'email', 'phone', 'deadline', 'comment'), 'order' => $order, 'ip' => $_SERVER['REMOTE_ADDR'] ?? ''];
file_put_contents($dir . '/commande.json', json_encode($meta, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));

/* ---------- Récapitulatif texte ---------- */
$lines = [];
$lines[] = "New print request $ref";
$lines[] = str_repeat('=', 40);
$lines[] = "Product: " . ($order['productLabel'] ?? $order['product'] ?? '?');
foreach (($order['options'] ?? []) as $k => $v) $lines[] = ucfirst($k) . ": $v";
$lines[] = "Quantity: " . ($order['quantity'] ?? '?');
$sizes = array_filter($order['sizes'] ?? []);
if ($sizes) $lines[] = 'Sizes: ' . implode(', ', array_map(fn($k, $v) => "$k: $v", array_keys($sizes), $sizes));
foreach (($order['sides'] ?? []) as $s) {
    $lines[] = '';
    $lines[] = strtoupper($s['side'] ?? '') . " – print area " . ($s['area'] ?? '');
    foreach (($s['items'] ?? []) as $i => $it) {
        $lines[] = sprintf('  %d. %s – %s x %s cm at (%s ; %s) cm, rotation %s°, %s', $i + 1, $it['file'], $it['width_cm'], $it['height_cm'], $it['x_cm'], $it['y_cm'], $it['rotation'], is_numeric($it['dpi']) ? $it['dpi'] . ' dpi' : $it['dpi']);
    }
}
if (!empty($order['warnings'])) { $lines[] = ''; $lines[] = 'Warnings:'; foreach ($order['warnings'] as $w) $lines[] = '  ! ' . strip_tags($w); }
$lines[] = '';
$lines[] = 'Customer';
$lines[] = str_repeat('-', 40);
$lines[] = "Name: $name" . ($company ? " ($company)" : '');
$lines[] = "Email: $email";
$lines[] = 'Phone: ' . ($phone ?: '-');
$lines[] = 'Needed by: ' . ($deadline ? date('d.m.Y', strtotime($deadline)) : '-');
$lines[] = '';
$lines[] = "Comment:\n" . ($comment ?: '-');
$lines[] = '';
$lines[] = "All files are stored on the server in /commandes/$ref/ (download with WinSCP).";
$lines[] = "layout-*.svg = production file at real size (mm), open it in Illustrator / Inkscape.";
$text = implode("\n", $lines);

/* ---------- E-mail à Mabasi ---------- */
$attach = $previews;
$total = array_sum(array_column($previews, 'size'));
$extra = array_merge($layouts, $saved);
$extraSize = array_sum(array_column($extra, 'size'));
if ($total + $extraSize <= MAX_ATTACH_MB * 1048576) {
    $attach = array_merge($attach, $extra);
} else {
    $text .= "\n\n(Files too large to be attached: " . round(($total + $extraSize) / 1048576, 1) . " MB – get them from the server.)";
}
$h = fn($s) => htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8');
$html = '<div style="font-family:Arial,sans-serif;font-size:14px;line-height:1.5"><pre style="font-family:Consolas,monospace;font-size:13px;white-space:pre-wrap">' . $h($text) . '</pre></div>';
$ok = send_mail(MAIL_TO, "Print request $ref – " . ($order['productLabel'] ?? '') . " – $name", $text, $html, $attach, $email);

/* ---------- Confirmation au client ---------- */
if (SEND_CUSTOMER_CONFIRMATION) {
    $ct = "Hello $name,\n\nThank you for your print request ($ref). We have received your files and will get back to you within 1 working day with a quote and a proof.\nNothing will be printed before your approval.\n\nSummary:\n- Product: " . ($order['productLabel'] ?? '') . "\n- Quantity: " . ($order['quantity'] ?? '') . "\n\nBest regards,\nMabasi\nChemin de la Plantaz 7 – 1424 Champagne – Switzerland\n+41 24 436 12 34 – www.mabasi.com";
    send_mail($email, "Your print request $ref – Mabasi", $ct, '', $previews);
}

json_out($ok ? ['ok' => true, 'ref' => $ref] : ['ok' => true, 'ref' => $ref, 'warning' => 'mail']);
