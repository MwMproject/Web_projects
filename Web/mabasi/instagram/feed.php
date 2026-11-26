<?php
/* ==========================================================================
   Fil Instagram de @mabasi_lab pour la page d'accueil
   - interroge l'API Instagram (graph.instagram.com) au maximum toutes les
     INSTAGRAM_CACHE_MINUTES minutes, le reste du temps sert le cache
   - renouvelle tout seul le jeton (valable 60 jours) une fois par semaine
   - si Instagram ne répond pas, on sert l'ancien cache
   Le jeton n'est JAMAIS envoyé au navigateur.
   ========================================================================== */
require __DIR__ . '/../includes/config.php';

header('Content-Type: application/json; charset=utf-8');
header('X-Robots-Tag: noindex');

$dataDir = __DIR__ . '/data';
$cacheFile = "$dataDir/feed.json";
$tokenFile = "$dataDir/token.json";
if (!is_dir($dataDir)) @mkdir($dataDir, 0750, true);

function out(array $posts, string $source): void {
    header('Cache-Control: public, max-age=600');
    echo json_encode(['source' => $source, 'posts' => $posts], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}
function get_json(string $url): ?array {
    $ctx = stream_context_create(['http' => ['timeout' => 8, 'ignore_errors' => true, 'header' => "Accept: application/json\r\n"]]);
    if (function_exists('curl_init')) {
        $c = curl_init($url);
        curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 8, CURLOPT_CONNECTTIMEOUT => 5]);
        $r = curl_exec($c);
        curl_close($c);
    } else {
        $r = @file_get_contents($url, false, $ctx);
    }
    $j = $r ? json_decode($r, true) : null;
    return is_array($j) ? $j : null;
}

// 1. Cache encore frais ?
$cache = is_file($cacheFile) ? json_decode((string)file_get_contents($cacheFile), true) : null;
if ($cache && (time() - ($cache['time'] ?? 0)) < INSTAGRAM_CACHE_MINUTES * 60) out($cache['posts'], 'cache');

// 2. Jeton : celui renouvelé (data/token.json) sinon celui de config.php
$tok = is_file($tokenFile) ? json_decode((string)file_get_contents($tokenFile), true) : null;
$token = $tok['token'] ?? INSTAGRAM_TOKEN;
if (!$token) { $cache ? out($cache['posts'], 'stale') : out([], 'not-configured'); }

// 3. Renouvellement automatique du jeton (tous les 7 jours, il dure 60 jours)
if (!$tok || (time() - ($tok['refreshed'] ?? 0)) > 7 * 86400) {
    $r = get_json('https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=' . urlencode($token));
    if (!empty($r['access_token'])) {
        $token = $r['access_token'];
        file_put_contents($tokenFile, json_encode(['token' => $token, 'refreshed' => time(), 'expires_in' => $r['expires_in'] ?? null]), LOCK_EX);
    } elseif (!$tok) {
        // premier passage : on mémorise quand même la date pour ne pas réessayer à chaque visite
        file_put_contents($tokenFile, json_encode(['token' => $token, 'refreshed' => time()]), LOCK_EX);
    }
}

// 4. Publications
$fields = 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp';
$r = get_json('https://graph.instagram.com/me/media?fields=' . $fields . '&limit=' . (int)INSTAGRAM_POSTS . '&access_token=' . urlencode($token));
if (empty($r['data'])) {
    if (!empty($r['error'])) error_log('Instagram feed: ' . json_encode($r['error']));
    // on réessaiera dans 5 minutes, en servant l'ancien contenu
    if ($cache) { $cache['time'] = time() - INSTAGRAM_CACHE_MINUTES * 60 + 300; file_put_contents($cacheFile, json_encode($cache), LOCK_EX); out($cache['posts'], 'stale'); }
    out([], 'error');
}
$posts = array_map(fn($p) => [
    'id' => $p['id'],
    'caption' => mb_substr($p['caption'] ?? '', 0, 300),
    'media_type' => $p['media_type'] ?? 'IMAGE',
    'media_url' => $p['media_url'] ?? null,
    'thumbnail_url' => $p['thumbnail_url'] ?? null,
    'permalink' => $p['permalink'] ?? 'https://www.instagram.com/mabasi_lab',
    'timestamp' => $p['timestamp'] ?? null,
], $r['data']);
file_put_contents($cacheFile, json_encode(['time' => time(), 'posts' => $posts], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), LOCK_EX);
out($posts, 'live');
