<?php

/**
 * Database Configuration for EVO Web 3D Viewer v1.6
 *
 * Supports:
 * - Standalone PHP + MySQL using PDO
 * - WordPress using $wpdb
 */

// Blokir akses langsung dari browser.
if (
    isset($_SERVER['SCRIPT_FILENAME']) &&
    realpath($_SERVER['SCRIPT_FILENAME']) === realpath(__FILE__)
) {
    http_response_code(403);
    exit;
}


// ================================================================
// DATABASE CONFIGURATION
// ================================================================

define('DB_HOST', 'localhost');
define('DB_NAME', 'evo_web_3d');
define('DB_USER', 'root');
define('DB_PASSWORD', '');
define('DB_CHARSET', 'utf8mb4');


// ================================================================
// DATABASE CONNECTION
// ================================================================

/**
 * WordPress Environment
 *
 * WordPress defines ABSPATH and provides the global $wpdb object.
 */
if (defined('ABSPATH')) {

    global $wpdb;

    $db_connection = $wpdb;
}


/**
 * Standalone PHP Environment
 *
 * Used during local development with:
 *
 * PHP + MySQL
 *
 * Example:
 * http://localhost:8080
 */
else {

    try {

        // Menggunakan SQLite untuk kemudahan tanpa perlu install MySQL server
        $db_file = __DIR__ . '/database.sqlite';
        $db_connection = new PDO(
            "sqlite:" . $db_file,
            null,
            null,
            [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES   => false
            ]
        );
    } catch (PDOException $e) {

        error_log(
            "Database connection failed: " .
                $e->getMessage()
        );

        http_response_code(500);

        header(
            'Content-Type: application/json; charset=UTF-8'
        );

        echo json_encode([
            'success' => false,
            'error'   => 'Database connection failed'
        ]);

        exit;
    }
}


// ================================================================
// INITIALIZE DATABASE TABLES
// ================================================================

function initializeDatabaseTables()
{
    global $db_connection;

    try {

        // ========================================================
        // WORDPRESS DATABASE
        // ========================================================

        if (
            defined('ABSPATH') &&
            isset($db_connection) &&
            is_object($db_connection) &&
            get_class($db_connection) === 'wpdb'
        ) {

            $charset_collate =
                $db_connection->get_charset_collate();


            // ----------------------------------------------------
            // Upload History
            // ----------------------------------------------------

            $table_name =
                $db_connection->prefix .
                'evo_upload_history';

            $sql = "CREATE TABLE IF NOT EXISTS $table_name (

                id bigint(20) NOT NULL AUTO_INCREMENT,

                upload_timestamp
                    datetime DEFAULT CURRENT_TIMESTAMP NOT NULL,

                file_name
                    varchar(255) NOT NULL,

                file_type
                    varchar(10) NOT NULL,

                file_size_mb
                    decimal(10,2) NOT NULL,

                user_ip
                    varchar(45) NOT NULL,

                dimensions_x_mm
                    decimal(10,2) DEFAULT NULL,

                dimensions_y_mm
                    decimal(10,2) DEFAULT NULL,

                dimensions_z_mm
                    decimal(10,2) DEFAULT NULL,

                volume_cm3
                    decimal(10,2) DEFAULT NULL,

                material_used
                    varchar(50) DEFAULT NULL,

                estimated_weight_gram
                    decimal(10,2) DEFAULT NULL,

                support_complexity
                    varchar(20) DEFAULT NULL,

                PRIMARY KEY (id),

                KEY upload_timestamp
                    (upload_timestamp),

                KEY file_type
                    (file_type)

            ) $charset_collate;";


            require_once(
                ABSPATH .
                'wp-admin/includes/upgrade.php'
            );

            dbDelta($sql);


            // ----------------------------------------------------
            // Global Counter
            // ----------------------------------------------------

            $counter_table =
                $db_connection->prefix .
                'evo_global_counter';

            $sql2 = "CREATE TABLE IF NOT EXISTS $counter_table (

                id int(11) NOT NULL DEFAULT 1,

                total_uploads
                    int(11) DEFAULT 52400 NOT NULL,

                last_updated
                    datetime DEFAULT CURRENT_TIMESTAMP NOT NULL,

                PRIMARY KEY (id)

            ) $charset_collate;";


            dbDelta($sql2);


            // ----------------------------------------------------
            // Initialize Counter
            // ----------------------------------------------------

            $existing =
                $db_connection->get_var(
                    "SELECT COUNT(*) FROM $counter_table"
                );


            if ((int) $existing === 0) {

                $db_connection->insert(
                    $counter_table,
                    [
                        'id' => 1,
                        'total_uploads' => 52400
                    ]
                );
            }
        }


        // ========================================================
        // STANDALONE PDO DATABASE
        // ========================================================

        else {

            // ----------------------------------------------------
            // Upload History Table
            // ----------------------------------------------------

            $sql = "

                CREATE TABLE IF NOT EXISTS upload_history (

                    id INTEGER PRIMARY KEY AUTOINCREMENT,

                    upload_timestamp
                        DATETIME DEFAULT CURRENT_TIMESTAMP,

                    file_name
                        VARCHAR(255) NOT NULL,

                    file_type
                        VARCHAR(10) NOT NULL,

                    file_size_mb
                        DECIMAL(10,2) NOT NULL,

                    user_ip
                        VARCHAR(45) NOT NULL,

                    dimensions_x_mm
                        DECIMAL(10,2),

                    dimensions_y_mm
                        DECIMAL(10,2),

                    dimensions_z_mm
                        DECIMAL(10,2),

                    volume_cm3
                        DECIMAL(10,2),

                    material_used
                        VARCHAR(50),

                    estimated_weight_gram
                        DECIMAL(10,2),

                    support_complexity
                        VARCHAR(20)
                )

            ";


            $db_connection->exec($sql);
            $db_connection->exec("CREATE INDEX IF NOT EXISTS idx_upload_timestamp ON upload_history (upload_timestamp)");
            $db_connection->exec("CREATE INDEX IF NOT EXISTS idx_file_type ON upload_history (file_type)");


            $db_connection->exec($sql);


            // ----------------------------------------------------
            // Global Counter Table
            // ----------------------------------------------------

            $sql2 = "

                CREATE TABLE IF NOT EXISTS global_counter (

                    id INTEGER PRIMARY KEY DEFAULT 1,

                    total_uploads
                        INT DEFAULT 52400,

                    last_updated
                        DATETIME DEFAULT CURRENT_TIMESTAMP

                )

            ";


            $db_connection->exec($sql2);


            // ----------------------------------------------------
            // Initialize Counter
            // ----------------------------------------------------

            $stmt =
                $db_connection->query(
                    "SELECT COUNT(*) FROM global_counter"
                );


            $count =
                (int) $stmt->fetchColumn();


            if ($count === 0) {

                $db_connection->exec(
                    "INSERT INTO global_counter
                    (id, total_uploads)
                    VALUES
                    (1, 52400)"
                );
            }
        }


        return true;
    } catch (Exception $e) {

        error_log(
            "Database initialization failed: " .
                $e->getMessage()
        );

        return false;
    }
}


// ================================================================
// INITIALIZE TABLES
// ================================================================

initializeDatabaseTables();
