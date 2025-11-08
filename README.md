# 🧺 Laverie Pro Enterprise - Guide d'installation

## 📦 Fichiers inclus

### Fichiers PHP (Backend - Base de données)
- `config.php` - Configuration de la base de données
- `api_taches.php` - API pour les tâches
- `api_sous_taches.php` - API pour les sous-tâches
- `api_commentaires.php` - API pour les commentaires
- `api_references.php` - API pour catégories, étiquettes, utilisateurs

### Fichiers Frontend
- `index.html` - Interface utilisateur complète (ORIGINAL avec TOUTES les fonctionnalités)
- `app_complet.js` - JavaScript avec connexion base de données

### Base de données
- La structure SQL est déjà importée dans votre base `if0_36513508_laverie`

## 🚀 Installation

### Étape 1 : Configuration de la base de données

1. Ouvrez le fichier `config.php`
2. Modifiez les informations de connexion si nécessaire :

```php
define('DB_HOST', 'sql105.infinityfree.com');
define('DB_NAME', 'if0_36513508_laverie');
define('DB_USER', 'if0_36513508'); // Votre nom d'utilisateur
define('DB_PASS', 'VOTRE_MOT_DE_PASSE'); // ⚠️ IMPORTANT: Ajoutez votre mot de passe ici
```

### Étape 2 : Upload des fichiers

Uploadez TOUS les fichiers dans le même répertoire sur votre serveur web :
- config.php
- api_taches.php
- api_sous_taches.php
- api_commentaires.php
- api_references.php
- index.html
- app_complet.js

### Étape 3 : Mise à jour du HTML

Dans le fichier `index.html`, vérifiez que la ligne suivante est présente à la fin avant `</body>` :

```html
<script src="app_complet.js"></script>
```

### Étape 4 : Test

1. Ouvrez `index.html` dans votre navigateur
2. Sélectionnez un utilisateur (Fab ou Johnny)
3. L'application devrait charger les données depuis la base de données

## ✨ Fonctionnalités complètes

### 🎯 Gestion des tâches (avec BDD)
- ✅ Création, modification, suppression de tâches
- ✅ Tableau Kanban avec catégories (À faire, En cours, Terminé)
- ✅ Priorités (urgente, haute, normale, basse)
- ✅ Étiquettes colorées (10 étiquettes prédéfinies)
- ✅ Assignment à Fab ou Johnny
- ✅ Sous-tâches avec progression
- ✅ Commentaires sur les tâches
- ✅ Dates de début et d'échéance
- ✅ Duplication de tâches

### 💰 Gestion des finances (localStorage)
- Budget total configurable
- Dépenses par catégorie
- Suivi du budget restant
- Historique des transactions
- Export des données

### 🧼 Gestion des équipements (localStorage)
- Liste des équipements
- Statuts (opérationnel, maintenance, panne)
- Planning de maintenance
- Alertes maintenance

### 📅 Calendrier & Événements (localStorage)
- Calendrier mensuel
- Création d'événements
- Types: réunion, maintenance, formation, etc.
- Notifications et rappels

### 📄 Gestion des documents (localStorage)
- Upload de fichiers
- Catégorisation
- Tags et recherche
- Dates d'expiration

### 📊 Analytics & Dashboard
- Statistiques en temps réel
- Graphiques de progression
- KPIs personnalisés
- Activité récente

## ⚙️ Configuration avancée

### Pour utiliser la base de données pour TOUTES les fonctionnalités

Par défaut, seules les TÂCHES sont dans la base de données. Les finances, équipements, événements et documents utilisent le localStorage.

Si vous voulez TOUT mettre en base de données :

1. Créez des tables supplémentaires :
```sql
CREATE TABLE finances (...);
CREATE TABLE equipements (...);
CREATE TABLE events (...);
CREATE TABLE documents (...);
```

2. Créez les fichiers API correspondants :
- api_finances.php
- api_equipements.php
- api_events.php
- api_documents.php

3. Modifiez `app_complet.js` pour utiliser ces APIs au lieu du localStorage

## 🔧 Dépannage

### Erreur "Erreur de connexion à la base de données"
- Vérifiez les identifiants dans `config.php`
- Vérifiez que la base de données existe
- Vérifiez les droits d'accès

### Les tâches ne s'affichent pas
- Ouvrez la console JavaScript (F12)
- Vérifiez les erreurs
- Vérifiez que les fichiers API sont accessibles

### Erreur CORS
- Vérifiez que tous les fichiers sont sur le même domaine
- Les headers CORS sont déjà configurés dans `config.php`

## 📝 Notes importantes

1. **Sécurité** : Ajoutez un système d'authentification pour la production
2. **Mot de passe BDD** : Ne commitez JAMAIS config.php avec votre mot de passe
3. **Backup** : Sauvegardez régulièrement votre base de données
4. **Performance** : Ajoutez des index sur les tables pour de meilleures performances

## 🆘 Support

En cas de problème :
1. Vérifiez la console JavaScript (F12)
2. Vérifiez les logs d'erreur PHP
3. Testez chaque API individuellement dans le navigateur

## 📜 Structure de la base de données

Tables principales :
- `categories` - Colonnes du Kanban
- `etiquettes` - Tags pour les tâches  
- `utilisateurs` - Fab et Johnny
- `taches` - Tâches principales
- `sous_taches` - Sous-tâches
- `commentaires` - Commentaires sur tâches
- `taches_etiquettes` - Relation tâches-étiquettes
- `taches_utilisateurs` - Assignment des tâches

## 🎉 C'est prêt !

Votre application de gestion de laverie est maintenant fonctionnelle avec :
- ✅ Interface complète avec TOUTES les fonctionnalités originales
- ✅ Connexion à la base de données MySQL pour les tâches
- ✅ Sauvegarde locale pour finances, équipements, etc.
- ✅ Système multi-utilisateurs (Fab & Johnny)

Bon travail ! 🚀
