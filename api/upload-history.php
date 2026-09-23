<?php

/**
 * API Endpoint: Upload History
 * EVO Web 3D Viewer v1.6
 *
 * Security:
 * - POST only
 * - JSON validation
 * - File type allowlist
 * - File size validation
 * - String length validation
 * - Numeric range validation
 * - PDO prepared statements
 * - Generic error responses
 */

// ================================================================
// RESPONSE HEADERS
// ================================================================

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

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);

    echo json_encode([
        'success' => false,
        'error' => 'Method not allowed'
    ]);

    exit;
}


// ================================================================
// RATE LIMIT
// ================================================================

require_once __DIR__ . '/rate-limit.php';
evo_rate_limit('upload-history', 60, 60);


// ================================================================
// DATABASE
// ================================================================

require_once __DIR__ . '/db-config.php';


// ================================================================
// READ JSON INPUT
// ================================================================

try {

    $raw_input = file_get_contents('php://input');

    if ($raw_input === false || strlen($raw_input) > 16384) {
        http_response_code(400);

        echo json_encode([
            'success' => false,
            'error' => 'Invalid request body'
        ]);

        exit;
    }

    $input = json_decode($raw_input, true);

    if (!is_array($input)) {
        http_response_code(400);

        echo json_encode([
            'success' => false,
            'error' => 'Invalid JSON input'
        ]);

        exit;
    }


    // ============================================================
    // REQUIRED FIELDS
    // ============================================================

    $required_fields = [
        'file_name',
        'file_type',
        'file_size_mb'
    ];

    foreach ($required_fields as $field) {

        if (
            !array_key_exists($field, $input) ||
            $input[$field] === '' ||
            $input[$field] === null
        ) {

            http_response_code(400);

            echo json_encode([
                'success' => false,
                'error' => "Missing required field: $field"
            ]);

            exit;
        }
    }


    // ============================================================
    // FILE NAME VALIDATION
    // ============================================================

    $file_name = trim((string) $input['file_name']);

    if ($file_name === '' || strlen($file_name) > 255) {
        http_response_code(400);

        echo json_encode([
            'success' => false,
            'error' => 'Invalid file name'
        ]);

        exit;
    }


    // ============================================================
    // FILE TYPE VALIDATION
    // ============================================================

    $file_type = strtolower(
        trim((string) $input['file_type'])
    );

    $allowed_file_types = [
        'stp',
        'step',
        'stl',
        'obj',
        'mtl',
        'skp',
        'igs',
        'iges',
        '3mf',
        'glb'
    ];

    if (!in_array($file_type, $allowed_file_types, true)) {
        http_response_code(400);

        echo json_encode([
            'success' => false,
            'error' => 'Unsupported file type'
        ]);

        exit;
    }


    // ============================================================
    // FILE SIZE VALIDATION
    // ============================================================

    if (
        !is_numeric($input['file_size_mb']) ||
        !is_finite((float) $input['file_size_mb'])
    ) {
        http_response_code(400);

        echo json_encode([
            'success' => false,
            'error' => 'Invalid file size'
        ]);

        exit;
    }

    $file_size_mb = (float) $input['file_size_mb'];

    if ($file_size_mb < 0 || $file_size_mb > 400) {
        http_response_code(400);

        echo json_encode([
            'success' => false,
            'error' => 'File size exceeds allowed limit'
        ]);

        exit;
    }


    // ============================================================
    // USER IP
    // ============================================================

    $user_ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';

    if (strlen($user_ip) > 45) {
        $user_ip = 'unknown';
    }


    // ============================================================
    // OPTIONAL NUMERIC VALIDATION
    // ============================================================

    $numeric_fields = [
        'dimensions_x_mm',
        'dimensions_y_mm',
        'dimensions_z_mm',
        'volume_cm3',
        'estimated_weight_gram'
    ];

    $numeric_data = [];

    foreach ($numeric_fields as $field) {

        if (
            !array_key_exists($field, $input) ||
            $input[$field] === null ||
            $input[$field] === ''
        ) {
            $numeric_data[$field] = null;
            continue;
        }

        if (
            !is_numeric($input[$field]) ||
            !is_finite((float) $input[$field])
        ) {
            http_response_code(400);

            echo json_encode([
                'success' => false,
                'error' => "Invalid numeric field: $field"
            ]);

            exit;
        }

        $value = (float) $input[$field];

        if ($value < 0 || $value > 1000000000) {
            http_response_code(400);

            echo json_encode([
                'success' => false,
                'error' => "Invalid value for field: $field"
            ]);

            exit;
        }

        $numeric_data[$field] = $value;
    }


    // ============================================================
    // OPTIONAL STRING VALIDATION
    // ============================================================

    $material_used = null;

    if (
        array_key_exists('material_used', $input) &&
        $input['material_used'] !== null
    ) {
        $material_used = trim((string) $input['material_used']);

        if (strlen($material_used) > 100) {
            http_response_code(400);

            echo json_encode([
                'success' => false,
                'error' => 'Material name is too long'
            ]);

            exit;
        }
    }


    $support_complexity = null;

    if (
        array_key_exists('support_complexity', $input) &&
        $input['support_complexity'] !== null
    ) {
        $support_complexity =
            strtolower(
                trim((string) $input['support_complexity'])
            );

        $allowed_complexity = [
            'low',
            'medium',
            'high',
            'extreme'
        ];

        if (
            $support_complexity !== '' &&
            !in_array(
                $support_complexity,
                $allowed_complexity,
                true
            )
        ) {
            http_response_code(400);

            echo json_encode([
                'success' => false,
                'error' => 'Invalid support complexity'
            ]);

            exit;
        }

        if ($support_complexity === '') {
            $support_complexity = null;
        }
    }


    // ============================================================
    // PREPARE DATA
    // ============================================================

    $data = [

        'file_name' => $file_name,

        'file_type' => $file_type,

        'file_size_mb' => $file_size_mb,

        'user_ip' => $user_ip,

        'dimensions_x_mm' =>
            $numeric_data['dimensions_x_mm'],

        'dimensions_y_mm' =>
            $numeric_data['dimensions_y_mm'],

        'dimensions_z_mm' =>
            $numeric_data['dimensions_z_mm'],

        'volume_cm3' =>
            $numeric_data['volume_cm3'],

        'material_used' =>
            $material_used,

        'estimated_weight_gram' =>
            $numeric_data['estimated_weight_gram'],

        'support_complexity' =>
            $support_complexity
    ];


    // ============================================================
    // DATABASE INSERT
    // ============================================================

    global $db_connection;


    // ============================================================
    // WORDPRESS
    // ============================================================

    if (
        defined('ABSPATH') &&
        isset($db_connection) &&
        is_object($db_connection) &&
        get_class($db_connection) === 'wpdb'
    ) {

        $table_name =
            $db_connection->prefix .
            'evo_upload_history';

        $result = $db_connection->insert(
            $table_name,
            $data
        );

        if ($result === false) {
            throw new Exception(
                'Failed to insert upload history record'
            );
        }

        $insert_id = $db_connection->insert_id;
    }


    // ============================================================
    // STANDALONE PDO / SQLITE
    // ============================================================

    else {

        $sql = "
            INSERT INTO upload_history
            (
                file_name,
                file_type,
                file_size_mb,
                user_ip,
                dimensions_x_mm,
                dimensions_y_mm,
                dimensions_z_mm,
                volume_cm3,
                material_used,
                estimated_weight_gram,
                support_complexity
            )
            VALUES
            (
                :file_name,
                :file_type,
                :file_size_mb,
                :user_ip,
                :dimensions_x_mm,
                :dimensions_y_mm,
                :dimensions_z_mm,
                :volume_cm3,
                :material_used,
                :estimated_weight_gram,
                :support_complexity
            )
        ";

        $stmt = $db_connection->prepare($sql);

        $stmt->execute($data);

        $insert_id =
            $db_connection->lastInsertId();
    }


    // ============================================================
    // SUCCESS RESPONSE
    // ============================================================

    echo json_encode([
        'success' => true,
        'message' => 'Upload history recorded successfully',
        'id' => (int) $insert_id
    ]);

} catch (Exception $e) {

    error_log(
        '[EVO 3D Viewer] Upload history API error: ' .
        $e->getMessage()
    );

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'error' => 'Server error'
    ]);
}