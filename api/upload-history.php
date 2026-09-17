<?php

/**
 * API Endpoint: Upload History
 * EVO Web 3D Viewer v1.6
 *
 * Supports:
 * - Standalone PHP + PDO
 * - WordPress + $wpdb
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

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);

    echo json_encode([
        'success' => false,
        'error' => 'Method not allowed'
    ]);

    exit;
}


// ================================================================
// DATABASE
// ================================================================

require_once __DIR__ . '/db-config.php';
require_once __DIR__ . '/cors-helper.php';


// ================================================================
// READ JSON INPUT
// ================================================================

try {

    // Read JSON body.
    // HTTP mode: php://input
    // CLI mode: STDIN (used by local Node.js server)
    $raw_input = '';

    if (PHP_SAPI === 'cli') {
        $raw_input = stream_get_contents(STDIN);
    } else {
        $raw_input = file_get_contents('php://input');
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
            !isset($input[$field]) ||
            $input[$field] === ''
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
    // USER IP
    // ============================================================

    $user_ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';


    // ============================================================
    // PREPARE DATA
    // ============================================================

    $data = [

        'file_name' =>
        trim((string) $input['file_name']),

        'file_type' =>
        strtolower(trim((string) $input['file_type'])),

        'file_size_mb' =>
        (float) $input['file_size_mb'],

        'user_ip' =>
        $user_ip,

        'dimensions_x_mm' =>
        isset($input['dimensions_x_mm'])
            ? (float) $input['dimensions_x_mm']
            : null,

        'dimensions_y_mm' =>
        isset($input['dimensions_y_mm'])
            ? (float) $input['dimensions_y_mm']
            : null,

        'dimensions_z_mm' =>
        isset($input['dimensions_z_mm'])
            ? (float) $input['dimensions_z_mm']
            : null,

        'volume_cm3' =>
        isset($input['volume_cm3'])
            ? (float) $input['volume_cm3']
            : null,

        'material_used' =>
        isset($input['material_used'])
            ? trim((string) $input['material_used'])
            : null,

        'estimated_weight_gram' =>
        isset($input['estimated_weight_gram'])
            ? (float) $input['estimated_weight_gram']
            : null,

        'support_complexity' =>
        isset($input['support_complexity'])
            ? trim((string) $input['support_complexity'])
            : null
    ];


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


        $insert_id =
            $db_connection->insert_id;
    }


    // ============================================================
    // STANDALONE PDO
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


        $stmt =
            $db_connection->prepare($sql);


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
        "Upload history API error: " .
            $e->getMessage()
    );


    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Server error']);
}
