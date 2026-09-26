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
        'version' => '1.8',
        'title' => 'Current Version',
        'description' =>
        'Enhanced 3MF support, security hardening, and API connectivity',
        'features' => [
            'Improved 3MF loader with better error handling and mesh validation',
            'Enhanced security with tmp directory blocking and hardened .htaccess',
            'Version history API integration for dynamic version switching',
            '3MF texture preservation on import',
            'Better debug logging for 3MF structure issues',
            'All API endpoints connected and active'
        ],
        'path' => '../index.html',
        'is_current' => true
    ],

    [
        'version' => '1.7',
        'title' => 'Texture Studio',
        'description' =>
        'Texture Studio, hardened API security, and responsive UI improvements',
        'features' => [
            'Texture Studio for OBJ/MTL/scanner texture workflows',
            'Custom texture with repeat/offset/rotation adjustment',
            'Pattern Studio for procedural materials',
            'Transform Model with live numeric rotation labels',
            'GLB import and export',
            'API security hardening with request rate limiting',
            'Escaped output for untrusted file names and metadata',
            'Responsive panels for mobile (375px) and desktop'
        ],
        'path' => '../versions/v1.7/index.html',
        'is_current' => false
    ],

    [
        'version' => '1.6',
        'title' => 'Database Integration',
        'description' =>
        'Latest version with database integration and enhanced features',
        'features' => [
            'Real-time upload history with database',
            'Auto support structure detection',
            'Improved material weight estimation',
            'Professional UI with Inter/JetBrains Mono fonts',
            'Large file optimization',
            'Copy link functionality',
            'Version history selector'
        ],
        'path' => '../index.html',
        'is_current' => false
    ],

    [
        'version' => '1.5',
        'title' => 'SketchUp Integration',
        'description' =>
        'Added SketchUp (.skp) support and official branding',
        'features' => [
            'SketchUp (.skp) file support',
            'Official Evolusi 3D logo branding',
            'Mobile-friendly 3D labels',
            'Simplified interface'
        ],
        'path' => '../versions/v1.5/index.html',
        'is_current' => false
    ],

    [
        'version' => '1.4',
        'title' => 'OBJ/MTL Support',
        'description' =>
        'Added Wavefront 3D format support and metal materials',
        'features' => [
            'OBJ and MTL file support',
            'Aluminium material density',
            'Stainless Steel material density',
            'Enhanced material options'
        ],
        'path' => '../versions/v1.4/index.html',
        'is_current' => false
    ],

    [
        'version' => '1.3',
        'title' => 'CAD Solid Foundation',
        'description' =>
        'Initial CAD solid viewer with basic features',
        'features' => [
            'STP/STEP file support',
            'STL file support',
            'IGES/IGS file support',
            'Cross-section cutting',
            'Basic weight estimation',
            'CAD edge contours'
        ],
        'path' => '../versions/v1.3/index.html',
        'is_current' => false
    ]
];


// ================================================================
// RESPONSE
// ================================================================

echo json_encode([
    'success' => true,
    'versions' => $version_history
]);
