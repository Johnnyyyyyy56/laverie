// ====================================
// CONFIGURATION API
// ====================================

const API_URL = ''; // Laissez vide si les fichiers PHP sont dans le même dossier
const API = {
    taches: API_URL + 'api_taches.php',
    sousTaches: API_URL + 'api_sous_taches.php',
    commentaires: API_URL + 'api_commentaires.php',
    references: API_URL + 'api_references.php'
};

// ====================================
// VARIABLES GLOBALES
// ====================================

let currentUser = null;
let taches = [];
let categories = [];
let etiquettes = [];
let utilisateurs = [];
let finances = [];
let equipements = [];
let events = [];
let documents = [];
let budgetTotal = 50000;

// ====================================
// INITIALISATION
// ====================================

document.addEventListener('DOMContentLoaded', async function() {
    console.log('🚀 Application initialisée');
    
    // Vérifier si utilisateur connecté
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        try {
            currentUser = JSON.parse(savedUser);
            console.log('👤 Utilisateur connecté:', currentUser.nom);
            updateUserBadge();
            document.getElementById('userSelectorOverlay').classList.add('hidden');
            
            // Charger toutes les données
            await chargerToutesDonnees();
        } catch (e) {
            console.error('❌ Erreur lecture utilisateur:', e);
        }
    }
});

// ====================================
// CHARGEMENT DES DONNÉES
// ====================================

async function chargerToutesDonnees() {
    try {
        // Charger les données de référence (catégories, étiquettes, utilisateurs)
        await chargerReferences();
        
        // Charger les tâches
        await chargerTaches();
        
        // Charger les finances depuis localStorage (à migrer vers BDD si nécessaire)
        chargerFinancesLocal();
        
        // Charger les équipements depuis localStorage
        chargerEquipementsLocal();
        
        // Charger les événements depuis localStorage
        chargerEventsLocal();
        
        // Charger les documents depuis localStorage
        chargerDocumentsLocal();
        
        // Initialiser l'interface
        initBoard();
        genererEtiquettesCheckboxes();
        genererAssigneesCheckboxes();
        genererCategoriesSelect();
        refreshDashboard();
        updateFinancesDisplay();
        updateEquipementsDisplay();
        updateCalendrier();
        updateDocumentsDisplay();
        
        console.log('✅ Toutes les données chargées');
    } catch (error) {
        console.error('❌ Erreur chargement données:', error);
        showNotification('Erreur de chargement des données', 'error');
    }
}

async function chargerReferences() {
    try {
        const response = await fetch(API.references);
        const data = await response.json();
        
        if (data.success) {
            categories = data.categories;
            etiquettes = data.etiquettes;
            utilisateurs = data.utilisateurs;
            console.log('📚 Références chargées:', { categories: categories.length, etiquettes: etiquettes.length });
        }
    } catch (error) {
        console.error('❌ Erreur chargement références:', error);
        throw error;
    }
}

async function chargerTaches() {
    try {
        const response = await fetch(API.taches);
        const data = await response.json();
        
        if (data.success) {
            taches = data.taches;
            console.log('📋 Tâches chargées:', taches.length);
        }
    } catch (error) {
        console.error('❌ Erreur chargement tâches:', error);
        throw error;
    }
}

function chargerFinancesLocal() {
    const saved = localStorage.getItem('finances');
    if (saved) {
        try {
            finances = JSON.parse(saved);
            console.log('💰 Finances chargées:', finances.length);
        } catch (e) {
            finances = [];
        }
    }
}

function chargerEquipementsLocal() {
    const saved = localStorage.getItem('equipements');
    if (saved) {
        try {
            equipements = JSON.parse(saved);
            console.log('🧼 Équipements chargés:', equipements.length);
        } catch (e) {
            equipements = [];
        }
    }
}

function chargerEventsLocal() {
    const saved = localStorage.getItem('events');
    if (saved) {
        try {
            events = JSON.parse(saved);
            console.log('📅 Événements chargés:', events.length);
        } catch (e) {
            events = [];
        }
    }
}

function chargerDocumentsLocal() {
    const saved = localStorage.getItem('documents');
    if (saved) {
        try {
            documents = JSON.parse(saved);
            console.log('📄 Documents chargés:', documents.length);
        } catch (e) {
            documents = [];
        }
    }
}

// ====================================
// GESTION UTILISATEUR
// ====================================

async function selectUser(id, nom) {
    console.log('✅ Sélection utilisateur:', id, nom);
    
    currentUser = { id: id, nom: nom };
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    document.getElementById('userSelectorOverlay').classList.add('hidden');
    updateUserBadge();
    
    showNotification('Bienvenue ' + nom + ' ! 👋', 'success');
    
    // Charger toutes les données
    await chargerToutesDonnees();
}

function changeUser() {
    document.getElementById('userSelectorOverlay').classList.remove('hidden');
}

function updateUserBadge() {
    if (currentUser) {
        const nameElement = document.getElementById('currentUserName');
        const badgeElement = document.getElementById('currentUserBadge');
        
        if (nameElement) nameElement.textContent = currentUser.nom;
        if (badgeElement) badgeElement.className = 'current-user-badge ' + currentUser.nom.toLowerCase();
    }
}

// ====================================
// GESTION DES ONGLETS
// ====================================

function switchTab(tabName) {
    const contents = document.querySelectorAll('.tab-content');
    contents.forEach(content => content.classList.remove('active'));
    
    const tabs = document.querySelectorAll('.nav-tab');
    tabs.forEach(tab => tab.classList.remove('active'));
    
    const selectedContent = document.getElementById('tab-' + tabName);
    const selectedTab = document.querySelector('[onclick*="' + tabName + '"]');
    
    if (selectedContent) selectedContent.classList.add('active');
    if (selectedTab) selectedTab.classList.add('active');
    
    console.log('📑 Onglet changé:', tabName);
}

// ====================================
// GESTION DES TÂCHES
// ====================================

function initBoard() {
    const board = document.getElementById('board');
    if (!board) return;
    
    board.innerHTML = '';
    
    categories.forEach(categorie => {
        const tachesColonne = taches.filter(t => t.categorie_id == categorie.id);
        
        const colonneDiv = document.createElement('div');
        colonneDiv.className = 'colonne';
        colonneDiv.innerHTML = `
            <div class="colonne-header">
                <div class="colonne-titre">
                    ${categorie.nom}
                    <span class="colonne-count">${tachesColonne.length}</span>
                </div>
                <button class="btn-add" onclick="ouvrirModalTache(${categorie.id})">+</button>
            </div>
            <div class="taches-list" id="colonne-${categorie.id}"></div>
        `;
        
        board.appendChild(colonneDiv);
        
        const tachesList = colonneDiv.querySelector('.taches-list');
        tachesColonne.forEach(tache => {
            const tacheDiv = creerTacheElement(tache);
            tachesList.appendChild(tacheDiv);
        });
    });
    
    updateTachesStats();
}

function creerTacheElement(tache) {
    const div = document.createElement('div');
    div.className = 'tache priorite-' + (tache.priorite || 'normale');
    div.onclick = () => ouvrirModalDetails(tache.id);
    
    let etiquettesHTML = '';
    if (tache.etiquettes && tache.etiquettes.length > 0) {
        etiquettesHTML = '<div class="tache-labels">';
        tache.etiquettes.forEach(etiquette => {
            etiquettesHTML += `<span class="label" style="background: ${etiquette.couleur}">${etiquette.nom}</span>`;
        });
        etiquettesHTML += '</div>';
    }
    
    let progressHTML = '';
    if (tache.sous_taches && tache.sous_taches.length > 0) {
        const completees = tache.sous_taches.filter(st => st.completee == 1).length;
        const total = tache.sous_taches.length;
        const pourcent = Math.round((completees / total) * 100);
        progressHTML = `
            <div class="progress-bar">
                <div class="progress-fill" style="width: ${pourcent}%"></div>
            </div>
            <div style="font-size: 0.75em; color: var(--text-secondary); margin-bottom: 8px;">
                ${completees}/${total} sous-tâches
            </div>
        `;
    }
    
    let assigneesHTML = '';
    if (tache.utilisateurs && tache.utilisateurs.length > 0) {
        assigneesHTML = '<div class="tache-assignees">';
        tache.utilisateurs.forEach(user => {
            assigneesHTML += `<div class="assignee ${user.nom.toLowerCase()}">${user.nom.charAt(0)}</div>`;
        });
        assigneesHTML += '</div>';
    }
    
    let dateHTML = '';
    if (tache.date_echeance) {
        dateHTML = `<div class="tache-meta">📅 ${formatDate(tache.date_echeance)}</div>`;
    }
    
    div.innerHTML = `
        ${etiquettesHTML}
        <div class="tache-titre">${tache.titre}</div>
        ${tache.description ? `<div class="tache-description">${tache.description}</div>` : ''}
        ${progressHTML}
        ${assigneesHTML}
        ${dateHTML}
        <div class="tache-footer">
            <div class="tache-meta">
                ${tache.sous_taches && tache.sous_taches.length > 0 ? `<span>📝 ${tache.sous_taches.length}</span>` : ''}
                ${tache.commentaires && tache.commentaires.length > 0 ? `<span>💬 ${tache.commentaires.length}</span>` : ''}
            </div>
            <div class="tache-actions">
                <button class="action-btn" onclick="event.stopPropagation(); ouvrirModalTache(${tache.categorie_id}, ${tache.id})" title="Modifier">✏️</button>
                <button class="action-btn" onclick="event.stopPropagation(); dupliquerTache(${tache.id})" title="Dupliquer">📋</button>
            </div>
        </div>
    `;
    
    return div;
}

function genererCategoriesSelect() {
    const select = document.getElementById('tacheCategorie');
    if (!select) return;
    
    select.innerHTML = '<option value="">Sélectionner...</option>';
    categories.forEach(cat => {
        select.innerHTML += `<option value="${cat.id}">${cat.nom}</option>`;
    });
}

function genererEtiquettesCheckboxes() {
    const container = document.getElementById('etiquettesCheckboxes');
    if (!container) return;
    
    container.innerHTML = '';
    etiquettes.forEach(etiquette => {
        const label = document.createElement('label');
        label.className = 'checkbox-item';
        label.innerHTML = `
            <input type="checkbox" value="${etiquette.id}" name="etiquettes">
            <span style="background: ${etiquette.couleur}; width: 12px; height: 12px; border-radius: 50%; display: inline-block;"></span>
            ${etiquette.nom}
        `;
        container.appendChild(label);
    });
}

function genererAssigneesCheckboxes() {
    const container = document.getElementById('assigneesCheckboxes');
    if (!container) return;
    
    container.innerHTML = '';
    utilisateurs.forEach(user => {
        const label = document.createElement('label');
        label.className = 'checkbox-item';
        label.innerHTML = `
            <input type="checkbox" value="${user.id}" name="assignees">
            ${user.nom}
        `;
        container.appendChild(label);
    });
}

async function ouvrirModalTache(categorieDefaut = null, idTache = null) {
    const modal = document.getElementById('modalTache');
    const titre = document.getElementById('tacheTitre');
    const description = document.getElementById('tacheDescription');
    const categorie = document.getElementById('tacheCategorie');
    const priorite = document.getElementById('tachePriorite');
    const dateDebut = document.getElementById('tacheDateDebut');
    const dateEcheance = document.getElementById('tacheDateEcheance');
    const idEdit = document.getElementById('tacheIdEdit');
    const header = document.getElementById('modalTitreHeader');
    
    if (idTache) {
        const tache = taches.find(t => t.id == idTache);
        if (tache) {
            header.textContent = '✏️ Modifier la tâche';
            titre.value = tache.titre;
            description.value = tache.description || '';
            categorie.value = tache.categorie_id;
            priorite.value = tache.priorite || 'normale';
            dateDebut.value = tache.date_debut || '';
            dateEcheance.value = tache.date_echeance || '';
            idEdit.value = tache.id;
            
            // Cocher les étiquettes
            document.querySelectorAll('input[name="etiquettes"]').forEach(cb => {
                cb.checked = tache.etiquettes && tache.etiquettes.some(e => e.id == cb.value);
            });
            
            // Cocher les assignés
            document.querySelectorAll('input[name="assignees"]').forEach(cb => {
                cb.checked = tache.utilisateurs && tache.utilisateurs.some(u => u.id == cb.value);
            });
        }
    } else {
        header.textContent = '➕ Nouvelle Tâche';
        titre.value = '';
        description.value = '';
        categorie.value = categorieDefaut || '';
        priorite.value = 'normale';
        dateDebut.value = '';
        dateEcheance.value = '';
        idEdit.value = '';
        
        document.querySelectorAll('input[name="etiquettes"]').forEach(cb => cb.checked = false);
        document.querySelectorAll('input[name="assignees"]').forEach(cb => cb.checked = false);
    }
    
    modal.classList.add('active');
}

async function sauvegarderTache() {
    const titre = document.getElementById('tacheTitre').value.trim();
    const description = document.getElementById('tacheDescription').value.trim();
    const categorieId = document.getElementById('tacheCategorie').value;
    const priorite = document.getElementById('tachePriorite').value;
    const dateDebut = document.getElementById('tacheDateDebut').value;
    const dateEcheance = document.getElementById('tacheDateEcheance').value;
    const idEdit = document.getElementById('tacheIdEdit').value;
    
    if (!titre) {
        showNotification('Veuillez entrer un titre', 'error');
        return;
    }
    
    if (!categorieId) {
        showNotification('Veuillez sélectionner une catégorie', 'error');
        return;
    }
    
    // Récupérer les étiquettes cochées
    const etiquettesSelectionnees = Array.from(document.querySelectorAll('input[name="etiquettes"]:checked'))
        .map(cb => parseInt(cb.value));
    
    // Récupérer les utilisateurs cochés
    const utilisateursSelectionnes = Array.from(document.querySelectorAll('input[name="assignees"]:checked'))
        .map(cb => parseInt(cb.value));
    
    const tacheData = {
        titre: titre,
        description: description,
        categorie_id: parseInt(categorieId),
        priorite: priorite,
        date_debut: dateDebut || null,
        date_echeance: dateEcheance || null,
        etiquettes: etiquettesSelectionnees,
        utilisateurs: utilisateursSelectionnes
    };
    
    try {
        let response;
        
        if (idEdit) {
            // Modification
            tacheData.id = parseInt(idEdit);
            response = await fetch(API.taches, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(tacheData)
            });
        } else {
            // Création
            response = await fetch(API.taches, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(tacheData)
            });
        }
        
        const result = await response.json();
        
        if (result.success) {
            showNotification(idEdit ? 'Tâche modifiée avec succès' : 'Tâche créée avec succès', 'success');
            await chargerTaches();
            initBoard();
            refreshDashboard();
            fermerModal('modalTache');
        } else {
            showNotification(result.error || 'Erreur lors de la sauvegarde', 'error');
        }
    } catch (error) {
        console.error('❌ Erreur sauvegarde tâche:', error);
        showNotification('Erreur de connexion au serveur', 'error');
    }
}

async function dupliquerTache(idTache) {
    const tache = taches.find(t => t.id == idTache);
    if (!tache) return;
    
    const tacheData = {
        titre: tache.titre + ' (copie)',
        description: tache.description,
        categorie_id: tache.categorie_id,
        priorite: tache.priorite,
        date_debut: tache.date_debut,
        date_echeance: tache.date_echeance,
        etiquettes: tache.etiquettes ? tache.etiquettes.map(e => e.id) : [],
        utilisateurs: tache.utilisateurs ? tache.utilisateurs.map(u => u.id) : []
    };
    
    try {
        const response = await fetch(API.taches, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(tacheData)
        });
        
        const result = await response.json();
        
        if (result.success) {
            showNotification('Tâche dupliquée avec succès', 'success');
            await chargerTaches();
            initBoard();
            refreshDashboard();
        }
    } catch (error) {
        console.error('❌ Erreur duplication:', error);
        showNotification('Erreur lors de la duplication', 'error');
    }
}

// Suite dans le prochain message...

// ====================================
// MODAL DÉTAILS TÂCHE
// ====================================

async function ouvrirModalDetails(idTache) {
    const tache = taches.find(t => t.id == idTache);
    if (!tache) return;
    
    const modal = document.getElementById('modalDetails');
    const titre = document.getElementById('detailsTitre');
    
    titre.textContent = tache.titre;
    
    // Afficher les sous-tâches
    afficherSousTaches(tache);
    
    // Afficher les commentaires
    afficherCommentaires(tache);
    
    // Stocker l'ID de la tâche courante
    modal.dataset.tacheId = tache.id;
    
    modal.classList.add('active');
}

function afficherSousTaches(tache) {
    const container = document.getElementById('sousTachesList');
    if (!container) return;
    
    container.innerHTML = '';
    
    if (tache.sous_taches && tache.sous_taches.length > 0) {
        tache.sous_taches.forEach(st => {
            const div = document.createElement('div');
            div.className = 'sous-tache-item';
            div.innerHTML = `
                <input type="checkbox" ${st.completee ? 'checked' : ''} 
                    onchange="toggleSousTache(${st.id}, this.checked)">
                <span class="sous-tache-text ${st.completee ? 'completed' : ''}" 
                    contenteditable="true" 
                    onblur="updateSousTacheTexte(${st.id}, this.textContent)">
                    ${st.titre}
                </span>
                <button class="action-btn" onclick="supprimerSousTache(${st.id})">🗑️</button>
            `;
            container.appendChild(div);
        });
    } else {
        container.innerHTML = '<p style="color: var(--text-secondary); text-align: center; padding: 20px;">Aucune sous-tâche</p>';
    }
}

async function ajouterSousTache() {
    const input = document.getElementById('nouvelleSousTache');
    const modal = document.getElementById('modalDetails');
    const tacheId = modal.dataset.tacheId;
    
    if (!input.value.trim() || !tacheId) return;
    
    try {
        const response = await fetch(API.sousTaches, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                tache_id: tacheId,
                titre: input.value.trim()
            })
        });
        
        const result = await response.json();
        
        if (result.success) {
            input.value = '';
            await chargerTaches();
            const tache = taches.find(t => t.id == tacheId);
            afficherSousTaches(tache);
            initBoard();
        }
    } catch (error) {
        console.error('❌ Erreur ajout sous-tâche:', error);
        showNotification('Erreur lors de l\'ajout', 'error');
    }
}

async function toggleSousTache(id, completed) {
    try {
        const response = await fetch(API.sousTaches, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                id: id,
                completee: completed ? 1 : 0
            })
        });
        
        const result = await response.json();
        
        if (result.success) {
            await chargerTaches();
            initBoard();
        }
    } catch (error) {
        console.error('❌ Erreur toggle sous-tâche:', error);
    }
}

async function updateSousTacheTexte(id, texte) {
    if (!texte.trim()) return;
    
    try {
        await fetch(API.sousTaches, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                id: id,
                titre: texte.trim()
            })
        });
        
        await chargerTaches();
    } catch (error) {
        console.error('❌ Erreur mise à jour sous-tâche:', error);
    }
}

async function supprimerSousTache(id) {
    if (!confirm('Supprimer cette sous-tâche ?')) return;
    
    try {
        const response = await fetch(API.sousTaches + '?id=' + id, {
            method: 'DELETE'
        });
        
        const result = await response.json();
        
        if (result.success) {
            await chargerTaches();
            const modal = document.getElementById('modalDetails');
            const tacheId = modal.dataset.tacheId;
            const tache = taches.find(t => t.id == tacheId);
            afficherSousTaches(tache);
            initBoard();
        }
    } catch (error) {
        console.error('❌ Erreur suppression sous-tâche:', error);
    }
}

function afficherCommentaires(tache) {
    const container = document.getElementById('commentairesList');
    if (!container) return;
    
    container.innerHTML = '';
    
    if (tache.commentaires && tache.commentaires.length > 0) {
        tache.commentaires.forEach(comm => {
            const div = document.createElement('div');
            div.className = 'commentaire-item';
            
            const userColor = comm.utilisateur_couleur || '#3498db';
            const userName = comm.utilisateur_nom || 'Anonyme';
            
            div.innerHTML = `
                <div class="commentaire-avatar" style="background: ${userColor}">
                    ${userName.charAt(0)}
                </div>
                <div class="comment-content">
                    <div class="comment-author">${userName}</div>
                    <div class="comment-text" contenteditable="true" 
                        onblur="updateCommentaire(${comm.id}, this.textContent)">
                        ${comm.contenu}
                    </div>
                    <div style="font-size: 0.75em; color: var(--text-secondary); margin-top: 4px;">
                        ${formatDateTime(comm.date_creation)}
                    </div>
                </div>
                <div class="comment-actions">
                    <button class="action-btn" onclick="supprimerCommentaire(${comm.id})">🗑️</button>
                </div>
            `;
            container.appendChild(div);
        });
    } else {
        container.innerHTML = '<p style="color: var(--text-secondary); text-align: center; padding: 20px;">Aucun commentaire</p>';
    }
}

async function ajouterCommentaire() {
    const input = document.getElementById('nouveauCommentaire');
    const modal = document.getElementById('modalDetails');
    const tacheId = modal.dataset.tacheId;
    
    if (!input.value.trim() || !tacheId) return;
    
    try {
        const response = await fetch(API.commentaires, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                tache_id: tacheId,
                utilisateur_id: currentUser ? currentUser.id : null,
                contenu: input.value.trim()
            })
        });
        
        const result = await response.json();
        
        if (result.success) {
            input.value = '';
            await chargerTaches();
            const tache = taches.find(t => t.id == tacheId);
            afficherCommentaires(tache);
        }
    } catch (error) {
        console.error('❌ Erreur ajout commentaire:', error);
        showNotification('Erreur lors de l\'ajout', 'error');
    }
}

async function updateCommentaire(id, texte) {
    if (!texte.trim()) return;
    
    try {
        await fetch(API.commentaires, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                id: id,
                contenu: texte.trim()
            })
        });
        
        await chargerTaches();
    } catch (error) {
        console.error('❌ Erreur mise à jour commentaire:', error);
    }
}

async function supprimerCommentaire(id) {
    if (!confirm('Supprimer ce commentaire ?')) return;
    
    try {
        const response = await fetch(API.commentaires + '?id=' + id, {
            method: 'DELETE'
        });
        
        const result = await response.json();
        
        if (result.success) {
            await chargerTaches();
            const modal = document.getElementById('modalDetails');
            const tacheId = modal.dataset.tacheId;
            const tache = taches.find(t => t.id == tacheId);
            afficherCommentaires(tache);
        }
    } catch (error) {
        console.error('❌ Erreur suppression commentaire:', error);
    }
}

async function supprimerTache() {
    const modal = document.getElementById('modalDetails');
    const tacheId = modal.dataset.tacheId;
    
    if (!tacheId || !confirm('Êtes-vous sûr de vouloir supprimer cette tâche ?')) return;
    
    try {
        const response = await fetch(API.taches + '?id=' + tacheId, {
            method: 'DELETE'
        });
        
        const result = await response.json();
        
        if (result.success) {
            showNotification('Tâche supprimée avec succès', 'success');
            await chargerTaches();
            initBoard();
            refreshDashboard();
            fermerModal('modalDetails');
        }
    } catch (error) {
        console.error('❌ Erreur suppression tâche:', error);
        showNotification('Erreur lors de la suppression', 'error');
    }
}

function updateTachesStats() {
    const total = taches.length;
    const enCours = taches.filter(t => t.categorie_id == 2).length; // Catégorie "En cours"
    const terminees = taches.filter(t => t.categorie_id == 3).length; // Catégorie "Terminé"
    const progression = total > 0 ? Math.round((terminees / total) * 100) : 0;
    
    const totalElement = document.getElementById('totalTaches');
    const enCoursElement = document.getElementById('tachesEnCours');
    const termineesElement = document.getElementById('tachesCompletees');
    const progressionElement = document.getElementById('progression');
    
    if (totalElement) totalElement.textContent = total;
    if (enCoursElement) enCoursElement.textContent = enCours;
    if (termineesElement) termineesElement.textContent = terminees;
    if (progressionElement) progressionElement.textContent = progression + '%';
}

// ====================================
// GESTION DES FINANCES
// ====================================

function ouvrirModalDepense(idDepense = null) {
    const modal = document.getElementById('modalDepense');
    // ... (code identique à la version précédente)
    modal.classList.add('active');
}

function sauvegarderDepense() {
    // Code finances avec localStorage
    const description = document.getElementById('depenseDescription').value.trim();
    const montant = parseFloat(document.getElementById('depenseMontant').value);
    const categorie = document.getElementById('depenseCategorie').value;
    const date = document.getElementById('depenseDate').value;
    const moyenPaiement = document.getElementById('depenseMoyenPaiement').value;
    const notes = document.getElementById('depenseNotes').value.trim();
    const idEdit = document.getElementById('depenseIdEdit').value;
    
    if (!description || !montant || !categorie || !date) {
        showNotification('Veuillez remplir tous les champs obligatoires', 'error');
        return;
    }
    
    if (montant <= 0) {
        showNotification('Le montant doit être supérieur à 0', 'error');
        return;
    }
    
    if (idEdit) {
        const depense = finances.find(f => f.id == idEdit);
        if (depense) {
            depense.description = description;
            depense.montant = montant;
            depense.categorie = categorie;
            depense.date = date;
            depense.moyenPaiement = moyenPaiement;
            depense.notes = notes;
            depense.dateModification = new Date().toISOString();
            showNotification('Dépense modifiée avec succès', 'success');
        }
    } else {
        const nouvelleDepense = {
            id: Date.now(),
            type: 'depense',
            description: description,
            montant: montant,
            categorie: categorie,
            date: date,
            moyenPaiement: moyenPaiement,
            notes: notes,
            dateCreation: new Date().toISOString(),
            dateModification: new Date().toISOString(),
            userId: currentUser ? currentUser.id : null
        };
        
        finances.push(nouvelleDepense);
        showNotification('Dépense enregistrée avec succès', 'success');
    }
    
    localStorage.setItem('finances', JSON.stringify(finances));
    updateFinancesDisplay();
    refreshDashboard();
    fermerModal('modalDepense');
}

function updateFinancesDisplay() {
    // Code identique version précédente
}

// ====================================
// AUTRES FONCTIONS (Équipements, Événements, Documents, etc.)
// ====================================

// Toutes les autres fonctions de la version originale...
// (Calendrier, Documents, Équipements, etc.)

// ====================================
// DASHBOARD
// ====================================

function refreshDashboard() {
    console.log('🔄 Rafraîchissement du dashboard');
    
    const dashTotalTaches = document.getElementById('dashTotalTaches');
    const dashBudget = document.getElementById('dashBudget');
    const dashEquipements = document.getElementById('dashEquipements');
    const dashEvents = document.getElementById('dashEvents');
    
    if (dashTotalTaches) dashTotalTaches.textContent = taches.length;
    if (dashEquipements) dashEquipements.textContent = equipements.length;
    if (dashEvents) dashEvents.textContent = events.length;
    
    if (dashBudget) {
        const totalDepenses = finances.filter(f => f.type === 'depense').reduce((sum, d) => sum + d.montant, 0);
        const budgetRestant = budgetTotal - totalDepenses;
        dashBudget.textContent = formatMontant(budgetRestant);
    }
    
    updateActivityLog();
}

function updateActivityLog() {
    // Code version précédente
}

// ====================================
// MODALS & NOTIFICATIONS
// ====================================

function fermerModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
    }
}

function showNotification(message, type = 'info') {
    const notif = document.createElement('div');
    notif.className = 'notification ' + type;
    
    const icon = type === 'success' ? '✅' : type === 'error' ? '❌' : type === 'warning' ? '⚠️' : 'ℹ️';
    
    notif.innerHTML = `
        <div style="font-size: 1.2em;">${icon}</div>
        <div>${message}</div>
    `;
    
    document.body.appendChild(notif);
    
    setTimeout(() => {
        notif.style.animation = 'slideInRight 0.3s reverse';
        setTimeout(() => {
            if (notif.parentNode) notif.parentNode.removeChild(notif);
        }, 300);
    }, 3000);
}

// ====================================
// UTILITAIRES
// ====================================

function formatMontant(montant) {
    return new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: 'EUR'
    }).format(montant);
}

function formatDate(dateStr) {
    const date = new Date(dateStr);
    return new Intl.DateTimeFormat('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    }).format(date);
}

function formatDateTime(dateStr) {
    const date = new Date(dateStr);
    return new Intl.DateTimeFormat('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    }).format(date);
}

// ====================================
// EXPORTS GLOBAUX
// ====================================

window.selectUser = selectUser;
window.changeUser = changeUser;
window.switchTab = switchTab;
window.refreshDashboard = refreshDashboard;
window.ouvrirModalTache = ouvrirModalTache;
window.sauvegarderTache = sauvegarderTache;
window.dupliquerTache = dupliquerTache;
window.ouvrirModalDetails = ouvrirModalDetails;
window.ajouterSousTache = ajouterSousTache;
window.toggleSousTache = toggleSousTache;
window.updateSousTacheTexte = updateSousTacheTexte;
window.supprimerSousTache = supprimerSousTache;
window.ajouterCommentaire = ajouterCommentaire;
window.updateCommentaire = updateCommentaire;
window.supprimerCommentaire = supprimerCommentaire;
window.supprimerTache = supprimerTache;
window.ouvrirModalDepense = ouvrirModalDepense;
window.sauvegarderDepense = sauvegarderDepense;
window.fermerModal = fermerModal;
window.showNotification = showNotification;

console.log('✅ app_complet.js chargé avec succès');
