<?php

/**
 * Lightweight per-IP rate limit for public write endpoints.
 * EVO Web 3D Viewer v1.7
 *
 * Dipakai endpoint tulis publik (increment-counter, upload-history)
 * agar tidak bisa dibanjiri request dari satu IP.
 *
 * - Fail-open: jika file counter tidak bisa ditulis, request tetap
 *   dilanjutkan (jangan sampai proteksi ini malah mematikan API).
 * - File ratelimit.json otomatis diblokir dari HTTP oleh api/.htaccess.
 */

// Blokir akses langsung dari browser.
if (
    isset($_SERVER['SCRIPT_FILENAME']) &&
    realpath($_SERVER['SCRIPT_FILENAME']) === realpath(__FILE__)
) {
    http_response_code(403);
    exit;
}


function evo_rate_limit(string $bucket, int $max_requests = 60, int $window_seconds = 60): void
{
    $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';

    $key = $bucket . ':' . md5($ip);
    $now = time();

    $file = __DIR__ . '/ratelimit.json';

    $handle = @fopen($file, 'c+');

    if ($handle === false) {
        return; // fail-open
    }

    if (!flock($handle, LOCK_EX)) {
        fclose($handle);
        return; // fail-open
    }

    $raw  = stream_get_contents($handle);
    $data = json_decode($raw ?: '[]', true);

    if (!is_array($data)) {
        $data = [];
    }

    // Buang entri yang sudah kedaluwarsa.
    foreach ($data as $k => $entry) {
        if (!is_array($entry) || ($entry['until'] ?? 0) < $now) {
            unset($data[$k]);
        }
    }

    $entry       = $data[$key] ?? null;
    $blocked     = false;
    $retry_after = 0;

    if ($entry === null) {

        $data[$key] = [
            'until' => $now + $window_seconds,
            'count' => 1
        ];

    } elseif ((int) ($entry['count'] ?? 0) >= $max_requests) {

        $blocked     = true;
        $retry_after = max(1, (int) ($entry['until'] ?? ($now + $window_seconds)) - $now);

    } else {

        $entry['count'] = (int) ($entry['count'] ?? 0) + 1;
        $data[$key]     = $entry;
    }

    ftruncate($handle, 0);
    rewind($handle);
    fwrite($handle, json_encode($data));
    fflush($handle);

    flock($handle, LOCK_UN);
    fclose($handle);

    if ($blocked) {

        http_response_code(429);
        header('Retry-After: ' . $retry_after);

        echo json_encode([
            'success' => false,
            'error'   => 'Too many requests'
        ]);

        exit;
    }
}
