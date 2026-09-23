<?php

/**
 * CORS Security Helper
 * EVO Web 3D Viewer v1.7
 *
 * Panggil fungsi `evo_apply_secure_cors()` di awal setiap endpoint PHP.
 *
 * Cara kerja:
 * - Jika di WordPress: tidak ada CORS sama sekali (internal call, aman by default)
 * - Jika standalone (non-WP): hanya izinkan request dari domain yang sama (HTTP_HOST)
 * - Tolak semua origin asing
 *
 * Catatan: file ini adalah library, bukan endpoint.
 * Hanya boleh di-include lewat require_once dari endpoint lain.
 */

// Blokir akses langsung dari browser.
if (
    isset($_SERVER['SCRIPT_FILENAME']) &&
    realpath($_SERVER['SCRIPT_FILENAME']) === realpath(__FILE__)
) {
    http_response_code(403);
    exit;
}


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
    // Jika akses dari localhost (dev environment), izinkan.
    // Host dicocokkan persis (localhost / 127.0.0.1 / ::1),
    // bukan sekadar awalan string, agar origin seperti
    // "http://localhost.evil.com" tidak lolos.
    elseif ($request_origin && evo_is_local_origin($request_origin)) {
        header('Access-Control-Allow-Origin: ' . $request_origin);
        header('Vary: Origin');
    }
    // Semua origin asing = tidak ada CORS header = browser akan blok sendiri

    header('Access-Control-Allow-Methods: POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type');
    header('X-Content-Type-Options: nosniff');
}

function evo_is_local_origin(string $origin): bool {
    $parts = parse_url($origin);
    if (!$parts || empty($parts['scheme']) || empty($parts['host'])) {
        return false;
    }
    if (!in_array(strtolower($parts['scheme']), ['http', 'https'], true)) {
        return false;
    }
    $host = strtolower($parts['host']);
    return in_array($host, ['localhost', '127.0.0.1', '::1', '[::1]'], true);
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
