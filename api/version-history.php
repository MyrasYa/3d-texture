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
        'version' => '1',
        'title' => 'Current Version',
        'description' =>
        'Texture Studio and responsive UI improvements',
        'features' => [
            'Responsive panels for mobile (375px) and desktop',
            'Custom texture with repeat/offset/rotation adjustment',
            'Pattern Studio for procedural material',
            'STP/STEP file support',
            'STL file support',
            'Real-time upload history with database',
            'Custom texture with repeat/offset/rotation adjustment',
            
        ],
        'path' => '../index.html',
        'is_current' => true
    ],
];


// ================================================================
// RESPONSE
// ================================================================

echo json_encode([
    'success' => true,
    'versions' => $version_history
]);
