<?php
require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];
$pdo = getDB();

// GET - Récupérer toutes les tâches avec leurs relations
if ($method === 'GET') {
    try {
        $stmt = $pdo->query("
            SELECT 
                t.*,
                c.nom as categorie_nom,
                c.couleur as categorie_couleur,
                GROUP_CONCAT(DISTINCT u.id) as utilisateur_ids,
                GROUP_CONCAT(DISTINCT u.nom) as utilisateur_noms,
                GROUP_CONCAT(DISTINCT e.id) as etiquette_ids,
                GROUP_CONCAT(DISTINCT e.nom) as etiquette_noms,
                GROUP_CONCAT(DISTINCT e.couleur) as etiquette_couleurs
            FROM taches t
            LEFT JOIN categories c ON t.categorie_id = c.id
            LEFT JOIN taches_utilisateurs tu ON t.id = tu.tache_id
            LEFT JOIN utilisateurs u ON tu.utilisateur_id = u.id
            LEFT JOIN taches_etiquettes te ON t.id = te.tache_id
            LEFT JOIN etiquettes e ON te.etiquette_id = e.id
            GROUP BY t.id
            ORDER BY c.position, t.position
        ");
        
        $taches = $stmt->fetchAll();
        
        // Formater les données
        foreach ($taches as &$tache) {
            // Sous-tâches
            $stmt = $pdo->prepare("SELECT * FROM sous_taches WHERE tache_id = ? ORDER BY position");
            $stmt->execute([$tache['id']]);
            $tache['sous_taches'] = $stmt->fetchAll();
            
            // Commentaires
            $stmt = $pdo->prepare("
                SELECT c.*, u.nom as utilisateur_nom, u.couleur as utilisateur_couleur
                FROM commentaires c
                LEFT JOIN utilisateurs u ON c.utilisateur_id = u.id
                WHERE c.tache_id = ?
                ORDER BY c.date_creation DESC
            ");
            $stmt->execute([$tache['id']]);
            $tache['commentaires'] = $stmt->fetchAll();
            
            // Formater les utilisateurs
            if ($tache['utilisateur_ids']) {
                $ids = explode(',', $tache['utilisateur_ids']);
                $noms = explode(',', $tache['utilisateur_noms']);
                $tache['utilisateurs'] = [];
                foreach ($ids as $i => $id) {
                    $tache['utilisateurs'][] = [
                        'id' => $id,
                        'nom' => $noms[$i]
                    ];
                }
            } else {
                $tache['utilisateurs'] = [];
            }
            
            // Formater les étiquettes
            if ($tache['etiquette_ids']) {
                $ids = explode(',', $tache['etiquette_ids']);
                $noms = explode(',', $tache['etiquette_noms']);
                $couleurs = explode(',', $tache['etiquette_couleurs']);
                $tache['etiquettes'] = [];
                foreach ($ids as $i => $id) {
                    $tache['etiquettes'][] = [
                        'id' => $id,
                        'nom' => $noms[$i],
                        'couleur' => $couleurs[$i]
                    ];
                }
            } else {
                $tache['etiquettes'] = [];
            }
            
            // Nettoyer les champs temporaires
            unset($tache['utilisateur_ids']);
            unset($tache['utilisateur_noms']);
            unset($tache['etiquette_ids']);
            unset($tache['etiquette_noms']);
            unset($tache['etiquette_couleurs']);
        }
        
        sendJSON(['success' => true, 'taches' => $taches]);
        
    } catch (Exception $e) {
        sendError($e->getMessage(), 500);
    }
}

// POST - Créer une nouvelle tâche
else if ($method === 'POST') {
    try {
        $data = json_decode(file_get_contents('php://input'), true);
        
        if (!isset($data['titre']) || empty(trim($data['titre']))) {
            sendError('Le titre est requis');
        }
        
        if (!isset($data['categorie_id'])) {
            sendError('La catégorie est requise');
        }
        
        // Insérer la tâche
        $stmt = $pdo->prepare("
            INSERT INTO taches (titre, description, categorie_id, priorite, date_debut, date_echeance, heure_echeance, estimation_temps, position)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ");
        
        $stmt->execute([
            $data['titre'],
            $data['description'] ?? null,
            $data['categorie_id'],
            $data['priorite'] ?? 'normale',
            $data['date_debut'] ?? null,
            $data['date_echeance'] ?? null,
            $data['heure_echeance'] ?? null,
            $data['estimation_temps'] ?? null,
            $data['position'] ?? 0
        ]);
        
        $tacheId = $pdo->lastInsertId();
        
        // Ajouter les utilisateurs assignés
        if (isset($data['utilisateurs']) && is_array($data['utilisateurs'])) {
            $stmt = $pdo->prepare("INSERT INTO taches_utilisateurs (tache_id, utilisateur_id) VALUES (?, ?)");
            foreach ($data['utilisateurs'] as $userId) {
                $stmt->execute([$tacheId, $userId]);
            }
        }
        
        // Ajouter les étiquettes
        if (isset($data['etiquettes']) && is_array($data['etiquettes'])) {
            $stmt = $pdo->prepare("INSERT INTO taches_etiquettes (tache_id, etiquette_id) VALUES (?, ?)");
            foreach ($data['etiquettes'] as $etiquetteId) {
                $stmt->execute([$tacheId, $etiquetteId]);
            }
        }
        
        sendJSON(['success' => true, 'id' => $tacheId, 'message' => 'Tâche créée avec succès'], 201);
        
    } catch (Exception $e) {
        sendError($e->getMessage(), 500);
    }
}

// PUT - Mettre à jour une tâche
else if ($method === 'PUT') {
    try {
        $data = json_decode(file_get_contents('php://input'), true);
        
        if (!isset($data['id'])) {
            sendError('L\'ID de la tâche est requis');
        }
        
        // Mettre à jour la tâche
        $stmt = $pdo->prepare("
            UPDATE taches 
            SET titre = ?, description = ?, categorie_id = ?, priorite = ?, 
                date_debut = ?, date_echeance = ?, heure_echeance = ?, 
                estimation_temps = ?, progression = ?, position = ?
            WHERE id = ?
        ");
        
        $stmt->execute([
            $data['titre'] ?? '',
            $data['description'] ?? null,
            $data['categorie_id'] ?? 1,
            $data['priorite'] ?? 'normale',
            $data['date_debut'] ?? null,
            $data['date_echeance'] ?? null,
            $data['heure_echeance'] ?? null,
            $data['estimation_temps'] ?? null,
            $data['progression'] ?? 0,
            $data['position'] ?? 0,
            $data['id']
        ]);
        
        // Mettre à jour les utilisateurs
        if (isset($data['utilisateurs'])) {
            $pdo->prepare("DELETE FROM taches_utilisateurs WHERE tache_id = ?")->execute([$data['id']]);
            if (is_array($data['utilisateurs'])) {
                $stmt = $pdo->prepare("INSERT INTO taches_utilisateurs (tache_id, utilisateur_id) VALUES (?, ?)");
                foreach ($data['utilisateurs'] as $userId) {
                    $stmt->execute([$data['id'], $userId]);
                }
            }
        }
        
        // Mettre à jour les étiquettes
        if (isset($data['etiquettes'])) {
            $pdo->prepare("DELETE FROM taches_etiquettes WHERE tache_id = ?")->execute([$data['id']]);
            if (is_array($data['etiquettes'])) {
                $stmt = $pdo->prepare("INSERT INTO taches_etiquettes (tache_id, etiquette_id) VALUES (?, ?)");
                foreach ($data['etiquettes'] as $etiquetteId) {
                    $stmt->execute([$data['id'], $etiquetteId]);
                }
            }
        }
        
        sendJSON(['success' => true, 'message' => 'Tâche mise à jour avec succès']);
        
    } catch (Exception $e) {
        sendError($e->getMessage(), 500);
    }
}

// DELETE - Supprimer une tâche
else if ($method === 'DELETE') {
    try {
        $id = $_GET['id'] ?? null;
        
        if (!$id) {
            sendError('L\'ID de la tâche est requis');
        }
        
        $stmt = $pdo->prepare("DELETE FROM taches WHERE id = ?");
        $stmt->execute([$id]);
        
        sendJSON(['success' => true, 'message' => 'Tâche supprimée avec succès']);
        
    } catch (Exception $e) {
        sendError($e->getMessage(), 500);
    }
}

else {
    sendError('Méthode non supportée', 405);
}
?>
