<?php

/**
 * API Endpoint: Version History
 * EVO Web 3D Viewer v1.8
 */

header('Content-Type: application/json; charset=UTF-8');
require_once __DIR__ . '/cors-helper.php';
evo_apply_secure_cors();


// ================================================================
// CORS PREFLIGHT
// ================================================================

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}


// ================================================================
// METHOD VALIDATION
// ================================================================

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {

    http_response_code(405);

    echo json_encode([
        'success' => false,
        'error' => 'Method not allowed'
    ]);

    exit;
}


// ================================================================
// VERSION HISTORY
// ================================================================

$version_history = [
    [
        'version' => '2',
        'title' => 'Current Version',
        'description' =>
        'Canvas interaktif, zoom dinamis, dan UI yang lebih clean',
        'features' => [
            'Interactive canvas hint dengan drag & drop langsung ke canvas',
            'Sample buttons di tengah canvas untuk quick demo',
            'Zoom in/out dynamic sesuai ukuran model (no limit)',
            'Hapus bounding box dan dimension labels',
            'Rename "Ekspor" menjadi "Download"',
            'Hapus prefix "//" dari section titles',
            'Fix duplicate ID pada sample buttons',
            'Loading notification saat upload file',
        ],
        'path' => '../index.html',
        'is_current' => true
    ],
    [
        'version' => '1',
        'title' => 'Initial Release',
        'description' =>
        'Texture Studio and responsive UI improvements',
        'features' => [
            'Responsive panels for mobile (375px) and desktop',
            'Custom texture with repeat/offset/rotation adjustment',
            'Pattern Studio for procedural material',
            'STP/STEP file support',
            'STL file support',
            'Real-time upload history with database',
        ],
        'path' => '../index.html',
        'is_current' => false
    ],
];


// ================================================================
// RESPONSE
// ================================================================

echo json_encode([
    'success' => true,
    'versions' => $version_history
]);
