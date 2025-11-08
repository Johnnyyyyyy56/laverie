<?php
require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];
$pdo = getDB();

// POST - Ajouter un commentaire
if ($method === 'POST') {
    try {
        $data = json_decode(file_get_contents('php://input'), true);
        
        if (!isset($data['tache_id']) || !isset($data['contenu'])) {
            sendError('L\'ID de la tâche et le contenu sont requis');
        }
        
        $stmt = $pdo->prepare("
            INSERT INTO commentaires (tache_id, utilisateur_id, contenu)
            VALUES (?, ?, ?)
        ");
        
        $stmt->execute([
            $data['tache_id'],
            $data['utilisateur_id'] ?? null,
            $data['contenu']
        ]);
        
        $commentaireId = $pdo->lastInsertId();
        
        // Récupérer le commentaire avec les infos utilisateur
        $stmt = $pdo->prepare("
            SELECT c.*, u.nom as utilisateur_nom, u.couleur as utilisateur_couleur
            FROM commentaires c
            LEFT JOIN utilisateurs u ON c.utilisateur_id = u.id
            WHERE c.id = ?
        ");
        $stmt->execute([$commentaireId]);
        $commentaire = $stmt->fetch();
        
        sendJSON(['success' => true, 'commentaire' => $commentaire], 201);
        
    } catch (Exception $e) {
        sendError($e->getMessage(), 500);
    }
}

// PUT - Mettre à jour un commentaire
else if ($method === 'PUT') {
    try {
        $data = json_decode(file_get_contents('php://input'), true);
        
        if (!isset($data['id']) || !isset($data['contenu'])) {
            sendError('L\'ID et le contenu sont requis');
        }
        
        $stmt = $pdo->prepare("UPDATE commentaires SET contenu = ? WHERE id = ?");
        $stmt->execute([$data['contenu'], $data['id']]);
        
        sendJSON(['success' => true, 'message' => 'Commentaire mis à jour']);
        
    } catch (Exception $e) {
        sendError($e->getMessage(), 500);
    }
}

// DELETE - Supprimer un commentaire
else if ($method === 'DELETE') {
    try {
        $id = $_GET['id'] ?? null;
        
        if (!$id) {
            sendError('L\'ID du commentaire est requis');
        }
        
        $stmt = $pdo->prepare("DELETE FROM commentaires WHERE id = ?");
        $stmt->execute([$id]);
        
        sendJSON(['success' => true, 'message' => 'Commentaire supprimé']);
        
    } catch (Exception $e) {
        sendError($e->getMessage(), 500);
    }
}

else {
    sendError('Méthode non supportée', 405);
}
?>
