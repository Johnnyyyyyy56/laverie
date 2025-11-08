<?php
require_once 'config.php';

$pdo = getDB();

// Récupérer toutes les données de référence
try {
    // Catégories
    $stmt = $pdo->query("SELECT * FROM categories ORDER BY position");
    $categories = $stmt->fetchAll();
    
    // Étiquettes
    $stmt = $pdo->query("SELECT * FROM etiquettes ORDER BY nom");
    $etiquettes = $stmt->fetchAll();
    
    // Utilisateurs
    $stmt = $pdo->query("SELECT id, nom, email, couleur FROM utilisateurs ORDER BY nom");
    $utilisateurs = $stmt->fetchAll();
    
    sendJSON([
        'success' => true,
        'categories' => $categories,
        'etiquettes' => $etiquettes,
        'utilisateurs' => $utilisateurs
    ]);
    
} catch (Exception $e) {
    sendError($e->getMessage(), 500);
}
?>
