<?php
require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];
$pdo = getDB();

// POST - Ajouter une sous-tâche
if ($method === 'POST') {
    try {
        $data = json_decode(file_get_contents('php://input'), true);
        
        if (!isset($data['tache_id']) || !isset($data['titre'])) {
            sendError('L\'ID de la tâche et le titre sont requis');
        }
        
        $stmt = $pdo->prepare("
            INSERT INTO sous_taches (tache_id, titre, completee, position)
            VALUES (?, ?, ?, ?)
        ");
        
        $stmt->execute([
            $data['tache_id'],
            $data['titre'],
            $data['completee'] ?? 0,
            $data['position'] ?? 0
        ]);
        
        sendJSON(['success' => true, 'id' => $pdo->lastInsertId()], 201);
        
    } catch (Exception $e) {
        sendError($e->getMessage(), 500);
    }
}

// PUT - Mettre à jour une sous-tâche
else if ($method === 'PUT') {
    try {
        $data = json_decode(file_get_contents('php://input'), true);
        
        if (!isset($data['id'])) {
            sendError('L\'ID de la sous-tâche est requis');
        }
        
        $stmt = $pdo->prepare("
            UPDATE sous_taches 
            SET titre = ?, completee = ?, position = ?
            WHERE id = ?
        ");
        
        $stmt->execute([
            $data['titre'] ?? '',
            $data['completee'] ?? 0,
            $data['position'] ?? 0,
            $data['id']
        ]);
        
        sendJSON(['success' => true, 'message' => 'Sous-tâche mise à jour']);
        
    } catch (Exception $e) {
        sendError($e->getMessage(), 500);
    }
}

// DELETE - Supprimer une sous-tâche
else if ($method === 'DELETE') {
    try {
        $id = $_GET['id'] ?? null;
        
        if (!$id) {
            sendError('L\'ID de la sous-tâche est requis');
        }
        
        $stmt = $pdo->prepare("DELETE FROM sous_taches WHERE id = ?");
        $stmt->execute([$id]);
        
        sendJSON(['success' => true, 'message' => 'Sous-tâche supprimée']);
        
    } catch (Exception $e) {
        sendError($e->getMessage(), 500);
    }
}

else {
    sendError('Méthode non supportée', 405);
}
?>
