<?php
/* Formulaire "Contact Us" du footer → e-mail à info@mabasi.com */
require __DIR__ . '/includes/mailer.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') json_out(['ok' => false, 'error' => 'Method not allowed'], 405);
if (looks_like_spam()) json_out(['ok' => true]); // on ne dit rien aux robots
if (rate_limited('contact')) json_out(['ok' => false, 'error' => 'Too many messages, please try again later.'], 429);

$first = clean($_POST['first'] ?? '', 100);
$last = clean($_POST['last'] ?? '', 100);
$email = clean($_POST['email'] ?? '', 200);
$phone = clean($_POST['phone'] ?? '', 50);
$message = clean($_POST['message'] ?? '', 5000);

if ($first === '' || $message === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    json_out(['ok' => false, 'error' => 'Please fill in the required fields.'], 422);
}

$name = trim("$first $last");
$text = "New message from the website\n\nName: $name\nEmail: $email\nPhone: " . ($phone ?: '-') . "\n\nMessage:\n$message\n\n--\nSent from " . ($_SERVER['HTTP_HOST'] ?? 'mabasi.com') . ' on ' . date('d.m.Y H:i');
$h = fn($s) => nl2br(htmlspecialchars($s, ENT_QUOTES, 'UTF-8'));
$html = "<div style=\"font-family:Arial,sans-serif;font-size:14px\"><h2 style=\"font-size:18px\">New message from the website</h2>"
      . "<p><b>Name:</b> {$h($name)}<br><b>Email:</b> <a href=\"mailto:{$h($email)}\">{$h($email)}</a><br><b>Phone:</b> " . ($phone ? $h($phone) : '-') . "</p>"
      . "<p style=\"padding:12px;background:#f4f1e8\">{$h($message)}</p></div>";

$ok = send_mail(MAIL_TO, "Website enquiry from $name", $text, $html, [], $email);
json_out($ok ? ['ok' => true] : ['ok' => false, 'error' => 'Mail server error'], $ok ? 200 : 500);
