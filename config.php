<?php
// Configuration de la base de données
define('DB_HOST', 'sql105.infinityfree.com');
define('DB_NAME', 'if0_36513508_laverie');
define('DB_USER', 'if0_36513508');
define('DB_PASS', 'ig75CvoN4N8XtSl');

// Fuseau horaire
date_default_timezone_set('Europe/Paris');

// Headers CORS
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json; charset=utf-8');

// Connexion à la base de données
function getDB() {
    try {
        $pdo = new PDO(
            "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=utf8mb4",
            DB_USER,
            DB_PASS,
            [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false
            ]
        );
        return $pdo;
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Erreur de connexion à la base de données: ' . $e->getMessage()]);
        exit;
    }
}

// Fonction pour envoyer une réponse JSON
function sendJSON($data, $code = 200) {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    exit;
}

// Fonction pour envoyer une erreur JSON
function sendError($message, $code = 400) {
    sendJSON(['error' => $message], $code);
}
?>
