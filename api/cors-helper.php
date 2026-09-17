<?php

/**
 * CORS Security Helper
 * EVO Web 3D Viewer v1.6
 *
 * Panggil fungsi `evo_apply_secure_cors()` di awal setiap endpoint PHP.
 *
 * Cara kerja:
 * - Jika di WordPress: tidak ada CORS sama sekali (internal call, aman by default)
 * - Jika standalone (non-WP): hanya izinkan request dari domain yang sama (HTTP_HOST)
 * - Tolak semua origin asing
 */

function evo_apply_secure_cors() {

    // Jika ini environment WordPress, request sudah
    // dalam context server yang sama, tidak perlu CORS.
    if (defined('ABSPATH')) {
        return;
    }

    $allowed_origin = '';

    if (isset($_SERVER['HTTP_HOST'])) {
        $scheme         = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
        $allowed_origin = $scheme . '://' . $_SERVER['HTTP_HOST'];
    }

    $request_origin = $_SERVER['HTTP_ORIGIN'] ?? '';

    // Jika origin request sama dengan server host, izinkan
    if ($request_origin && $request_origin === $allowed_origin) {
        header('Access-Control-Allow-Origin: ' . $allowed_origin);
        header('Vary: Origin');
    }
    // Jika akses dari localhost (dev environment), izinkan
    elseif ($request_origin && (
        strpos($request_origin, 'http://localhost') === 0 ||
        strpos($request_origin, 'http://127.0.0.1') === 0
    )) {
        header('Access-Control-Allow-Origin: ' . $request_origin);
        header('Vary: Origin');
    }
    // Semua origin asing = tidak ada CORS header = browser akan blok sendiri

    header('Access-Control-Allow-Methods: POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type');
    header('X-Content-Type-Options: nosniff');
}

/**
 * Safe error response - tidak bocorkan detail internal ke client.
 */
function evo_error_response(int $code, string $public_message, ?Exception $e = null) {
    if ($e) {
        // Hanya log ke error_log server, TIDAK dikirim ke response
        error_log('[EVO 3D Viewer API Error] ' . $e->getMessage() . ' | File: ' . $e->getFile() . ':' . $e->getLine());
    }
    http_response_code($code);
    echo json_encode([
        'success' => false,
        'error'   => $public_message
        // 'details' dihilangkan - jangan bocorkan detail ke client!
    ]);
    exit;
}
