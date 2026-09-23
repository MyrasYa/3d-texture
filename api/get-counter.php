<?php
/**
 * API Endpoint: Get Global Counter
 * Returns the current global upload counter value
 */

header('Content-Type: application/json');
require_once __DIR__ . '/cors-helper.php';
evo_apply_secure_cors();

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once __DIR__ . '/db-config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

try {
    global $db_connection;
    $counter_value = 0;
    $last_updated = null;
    
    // For WordPress wpdb
    if (isset($db_connection) && method_exists($db_connection, 'get_row')) {
        $table_name = $db_connection->prefix . 'evo_global_counter';
        $result = $db_connection->get_row("SELECT total_uploads, last_updated FROM $table_name WHERE id = 1");
        
        if ($result) {
            $counter_value = intval($result->total_uploads);
            $last_updated = $result->last_updated;
        }
    } else {
        // For standalone PDO
        $stmt = $db_connection->query("SELECT total_uploads, last_updated FROM global_counter WHERE id = 1");
        $result = $stmt->fetch();
        
        if ($result) {
            $counter_value = intval($result['total_uploads']);
            $last_updated = $result['last_updated'];
        }
    }
    
    // Fallback to default if no data found
    if ($counter_value === 0) {
        $counter_value = 52400; // Default base count
    }
    
    echo json_encode([
        'success' => true,
        'counter' => $counter_value,
        'last_updated' => $last_updated
    ]);
    
} catch (Exception $e) {
    error_log('[EVO 3D Viewer] Get counter error: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['error' => 'Server error']);
}
?>