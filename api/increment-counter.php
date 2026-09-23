<?php

/**
 * API Endpoint: Increment Global Counter
 * EVO Web 3D Viewer v1.6
 *
 * Supports:
 * - Standalone PHP + PDO / SQLite
 * - WordPress + $wpdb
 *
 * Security:
 * - POST only
 * - Atomic SQLite increment
 * - Generic error response
 * - No database error leakage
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
evo_rate_limit('increment', 60, 60);


// ================================================================
// DATABASE
// ================================================================

require_once __DIR__ . '/db-config.php';


// ================================================================
// INCREMENT COUNTER
// ================================================================

try {

    global $db_connection;

    $new_counter_value = 0;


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
            'evo_global_counter';


        // --------------------------------------------------------
        // Atomic increment
        // --------------------------------------------------------

        $updated = $db_connection->query(
            "UPDATE $table_name
             SET
                total_uploads = total_uploads + 1,
                last_updated = NOW()
             WHERE id = 1"
        );


        if ($updated === false) {

            throw new Exception(
                'Failed to increment WordPress counter'
            );
        }


        // --------------------------------------------------------
        // Get new value
        // --------------------------------------------------------

        $result = $db_connection->get_row(
            "SELECT total_uploads
             FROM $table_name
             WHERE id = 1"
        );


        if (!$result) {

            throw new Exception(
                'Counter row not found'
            );
        }


        $new_counter_value =
            (int) $result->total_uploads;
    }


    // ============================================================
    // STANDALONE PDO / SQLITE
    // ============================================================

    else {

        // --------------------------------------------------------
        // Make sure counter row exists
        // --------------------------------------------------------

        $insert_stmt = $db_connection->prepare(
            "INSERT OR IGNORE INTO global_counter
            (
                id,
                total_uploads,
                last_updated
            )
            VALUES
            (
                1,
                52401,
                CURRENT_TIMESTAMP
            )"
        );

        $insert_stmt->execute();


        // --------------------------------------------------------
        // Atomic increment
        // --------------------------------------------------------

        $update_stmt = $db_connection->prepare(
            "UPDATE global_counter
             SET
                total_uploads = total_uploads + 1,
                last_updated = CURRENT_TIMESTAMP
             WHERE id = 1"
        );

        $update_stmt->execute();


        // --------------------------------------------------------
        // Get latest counter value
        // --------------------------------------------------------

        $stmt = $db_connection->prepare(
            "SELECT total_uploads
             FROM global_counter
             WHERE id = 1"
        );

        $stmt->execute();

        $result = $stmt->fetch();


        if (!$result) {

            throw new Exception(
                'Counter row not found'
            );
        }


        $new_counter_value =
            (int) $result['total_uploads'];
    }


    // ============================================================
    // SUCCESS RESPONSE
    // ============================================================

    echo json_encode([
        'success' => true,
        'message' => 'Counter incremented successfully',
        'new_counter' => $new_counter_value
    ]);


    // ============================================================
    // ERROR HANDLER
    // ============================================================

} catch (Exception $e) {

    // Log detailed error server-side only.
    error_log(
        '[EVO 3D Viewer] Increment counter error: ' .
        $e->getMessage()
    );


    // Generic response to client.
    http_response_code(500);

    echo json_encode([
        'success' => false,
        'error' => 'Server error'
    ]);
}