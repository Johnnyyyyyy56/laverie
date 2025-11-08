-- phpMyAdmin SQL Dump
-- version 4.9.0.1
-- https://www.phpmyadmin.net/
--
-- Hôte : sql105.infinityfree.com
-- Généré le :  sam. 08 nov. 2025 à 04:30
-- Version du serveur :  11.4.7-MariaDB
-- Version de PHP :  7.2.22

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET AUTOCOMMIT = 0;
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de données :  `if0_36513508_laverie`
--

-- --------------------------------------------------------

--
-- Structure de la table `categories`
--

CREATE TABLE `categories` (
  `id` int(11) NOT NULL,
  `nom` varchar(100) NOT NULL,
  `couleur` varchar(7) DEFAULT '#3498db',
  `position` int(11) DEFAULT 0,
  `date_creation` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Déchargement des données de la table `categories`
--

INSERT INTO `categories` (`id`, `nom`, `couleur`, `position`, `date_creation`) VALUES
(1, 'À faire', '#e74c3c', 1, '2025-11-08 09:00:51'),
(2, 'En cours', '#f39c12', 2, '2025-11-08 09:00:51'),
(3, 'Terminé', '#27ae60', 3, '2025-11-08 09:00:51');

-- --------------------------------------------------------

--
-- Structure de la table `commentaires`
--

CREATE TABLE `commentaires` (
  `id` int(11) NOT NULL,
  `tache_id` int(11) NOT NULL,
  `utilisateur_id` int(11) DEFAULT NULL,
  `contenu` text NOT NULL,
  `date_creation` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- --------------------------------------------------------

--
-- Structure de la table `etiquettes`
--

CREATE TABLE `etiquettes` (
  `id` int(11) NOT NULL,
  `nom` varchar(50) NOT NULL,
  `couleur` varchar(7) NOT NULL,
  `date_creation` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Déchargement des données de la table `etiquettes`
--

INSERT INTO `etiquettes` (`id`, `nom`, `couleur`, `date_creation`) VALUES
(1, 'Équipement', '#e74c3c', '2025-11-08 09:17:55'),
(2, 'Administratif', '#3498db', '2025-11-08 09:17:55'),
(3, 'Travaux', '#f39c12', '2025-11-08 09:17:55'),
(4, 'Fournisseurs', '#9b59b6', '2025-11-08 09:17:55'),
(5, 'Finance', '#27ae60', '2025-11-08 09:17:55'),
(6, 'Marketing', '#e67e22', '2025-11-08 09:17:55'),
(7, 'Maintenance', '#95a5a6', '2025-11-08 09:17:55'),
(8, 'Réglementation', '#c0392b', '2025-11-08 09:17:55'),
(9, 'Local', '#16a085', '2025-11-08 09:17:55'),
(10, 'Personnel', '#2980b9', '2025-11-08 09:17:55');

-- --------------------------------------------------------

--
-- Structure de la table `sous_taches`
--

CREATE TABLE `sous_taches` (
  `id` int(11) NOT NULL,
  `tache_id` int(11) NOT NULL,
  `titre` varchar(255) NOT NULL,
  `completee` tinyint(1) DEFAULT 0,
  `position` int(11) DEFAULT 0,
  `date_creation` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Déchargement des données de la table `sous_taches`
--

INSERT INTO `sous_taches` (`id`, `tache_id`, `titre`, `completee`, `position`, `date_creation`) VALUES
(1, 1, 'Définir zone géographique prioritaire', 0, 1, '2025-11-08 09:19:19'),
(2, 1, 'Contacter 5 agences immobilières', 0, 2, '2025-11-08 09:19:19'),
(3, 1, 'Visiter minimum 10 locaux', 0, 3, '2025-11-08 09:19:19'),
(4, 1, 'Analyser le flux piéton de chaque local', 0, 4, '2025-11-08 09:19:19'),
(5, 1, 'Négocier le loyer', 0, 5, '2025-11-08 09:19:19');

-- --------------------------------------------------------

--
-- Structure de la table `taches`
--

CREATE TABLE `taches` (
  `id` int(11) NOT NULL,
  `titre` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `categorie_id` int(11) NOT NULL,
  `position` int(11) DEFAULT 0,
  `priorite` enum('basse','normale','haute') DEFAULT 'normale',
  `date_echeance` date DEFAULT NULL,
  `date_creation` timestamp NULL DEFAULT current_timestamp(),
  `date_modification` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `date_debut` date DEFAULT NULL,
  `heure_echeance` time DEFAULT NULL,
  `estimation_temps` int(11) DEFAULT NULL COMMENT 'Temps estimé en minutes',
  `progression` int(11) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Déchargement des données de la table `taches`
--

INSERT INTO `taches` (`id`, `titre`, `description`, `categorie_id`, `position`, `priorite`, `date_echeance`, `date_creation`, `date_modification`, `date_debut`, `heure_echeance`, `estimation_temps`, `progression`) VALUES
(1, 'dsd', 'dsqd', 2, 1, 'normale', NULL, '2025-11-08 09:13:23', '2025-11-08 09:25:08', NULL, NULL, NULL, 0),
(2, 'test', 'hdfhgudfiugfdsgdf', 1, 1, '', NULL, '2025-11-08 09:24:36', '2025-11-08 09:26:14', NULL, NULL, NULL, 0),
(3, 'dsd (copie)', 'dsqd', 2, 2, 'normale', NULL, '2025-11-08 09:25:44', '2025-11-08 09:25:44', NULL, NULL, NULL, 0);

-- --------------------------------------------------------

--
-- Structure de la table `taches_etiquettes`
--

CREATE TABLE `taches_etiquettes` (
  `tache_id` int(11) NOT NULL,
  `etiquette_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Déchargement des données de la table `taches_etiquettes`
--

INSERT INTO `taches_etiquettes` (`tache_id`, `etiquette_id`) VALUES
(2, 4);

-- --------------------------------------------------------

--
-- Structure de la table `taches_utilisateurs`
--

CREATE TABLE `taches_utilisateurs` (
  `tache_id` int(11) NOT NULL,
  `utilisateur_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Déchargement des données de la table `taches_utilisateurs`
--

INSERT INTO `taches_utilisateurs` (`tache_id`, `utilisateur_id`) VALUES
(2, 2);

-- --------------------------------------------------------

--
-- Structure de la table `utilisateurs`
--

CREATE TABLE `utilisateurs` (
  `id` int(11) NOT NULL,
  `nom` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `couleur` varchar(7) DEFAULT '#3498db',
  `date_creation` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Déchargement des données de la table `utilisateurs`
--

INSERT INTO `utilisateurs` (`id`, `nom`, `email`, `couleur`, `date_creation`) VALUES
(1, 'Fab', 'fab@laverie.com', '#00d4ff', '2025-11-08 09:17:55'),
(2, 'Johnny', 'johnny@laverie.com', '#ff6b6b', '2025-11-08 09:17:55');

--
-- Index pour les tables déchargées
--

--
-- Index pour la table `categories`
--
ALTER TABLE `categories`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `commentaires`
--
ALTER TABLE `commentaires`
  ADD PRIMARY KEY (`id`),
  ADD KEY `tache_id` (`tache_id`),
  ADD KEY `utilisateur_id` (`utilisateur_id`);

--
-- Index pour la table `etiquettes`
--
ALTER TABLE `etiquettes`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `sous_taches`
--
ALTER TABLE `sous_taches`
  ADD PRIMARY KEY (`id`),
  ADD KEY `tache_id` (`tache_id`);

--
-- Index pour la table `taches`
--
ALTER TABLE `taches`
  ADD PRIMARY KEY (`id`),
  ADD KEY `categorie_id` (`categorie_id`);

--
-- Index pour la table `taches_etiquettes`
--
ALTER TABLE `taches_etiquettes`
  ADD PRIMARY KEY (`tache_id`,`etiquette_id`),
  ADD KEY `etiquette_id` (`etiquette_id`);

--
-- Index pour la table `taches_utilisateurs`
--
ALTER TABLE `taches_utilisateurs`
  ADD PRIMARY KEY (`tache_id`,`utilisateur_id`),
  ADD KEY `utilisateur_id` (`utilisateur_id`);

--
-- Index pour la table `utilisateurs`
--
ALTER TABLE `utilisateurs`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT pour les tables déchargées
--

--
-- AUTO_INCREMENT pour la table `categories`
--
ALTER TABLE `categories`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- AUTO_INCREMENT pour la table `commentaires`
--
ALTER TABLE `commentaires`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `etiquettes`
--
ALTER TABLE `etiquettes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=31;

--
-- AUTO_INCREMENT pour la table `sous_taches`
--
ALTER TABLE `sous_taches`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- AUTO_INCREMENT pour la table `taches`
--
ALTER TABLE `taches`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT pour la table `utilisateurs`
--
ALTER TABLE `utilisateurs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- Contraintes pour les tables déchargées
--

--
-- Contraintes pour la table `commentaires`
--
ALTER TABLE `commentaires`
  ADD CONSTRAINT `commentaires_ibfk_1` FOREIGN KEY (`tache_id`) REFERENCES `taches` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `commentaires_ibfk_2` FOREIGN KEY (`utilisateur_id`) REFERENCES `utilisateurs` (`id`) ON DELETE SET NULL;

--
-- Contraintes pour la table `sous_taches`
--
ALTER TABLE `sous_taches`
  ADD CONSTRAINT `sous_taches_ibfk_1` FOREIGN KEY (`tache_id`) REFERENCES `taches` (`id`) ON DELETE CASCADE;

--
-- Contraintes pour la table `taches`
--
ALTER TABLE `taches`
  ADD CONSTRAINT `taches_ibfk_1` FOREIGN KEY (`categorie_id`) REFERENCES `categories` (`id`) ON DELETE CASCADE;

--
-- Contraintes pour la table `taches_etiquettes`
--
ALTER TABLE `taches_etiquettes`
  ADD CONSTRAINT `taches_etiquettes_ibfk_1` FOREIGN KEY (`tache_id`) REFERENCES `taches` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `taches_etiquettes_ibfk_2` FOREIGN KEY (`etiquette_id`) REFERENCES `etiquettes` (`id`) ON DELETE CASCADE;

--
-- Contraintes pour la table `taches_utilisateurs`
--
ALTER TABLE `taches_utilisateurs`
  ADD CONSTRAINT `taches_utilisateurs_ibfk_1` FOREIGN KEY (`tache_id`) REFERENCES `taches` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `taches_utilisateurs_ibfk_2` FOREIGN KEY (`utilisateur_id`) REFERENCES `utilisateurs` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
