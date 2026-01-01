CREATE TABLE `basculements_environnement` (
	`id` int AUTO_INCREMENT NOT NULL,
	`environnementSource` enum('production','preproduction') NOT NULL,
	`environnementCible` enum('production','preproduction') NOT NULL,
	`reglesBasculees` json NOT NULL,
	`etatAvantBasculement` json NOT NULL,
	`effectuePar` int NOT NULL,
	`commentaire` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `basculements_environnement_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `classement_importateurs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`importateurIce` varchar(50) NOT NULL,
	`positionSH` varchar(10) NOT NULL,
	`type` enum('classement','categorisation') NOT NULL,
	`valeur` boolean NOT NULL DEFAULT false,
	`modifiePar` int,
	`commentaire` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `classement_importateurs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `documents_ocr` (
	`id` int AUTO_INCREMENT NOT NULL,
	`dumId` int,
	`fichierOriginal` varchar(500) NOT NULL,
	`nomFichier` varchar(255) NOT NULL,
	`typeFichier` varchar(50) NOT NULL,
	`tailleFichier` int,
	`typeDocument` enum('certificat_origine','facture_commerciale','connaissement','liste_colisage','certificat_conformite','certificat_sanitaire','certificat_phytosanitaire','autre'),
	`texteExtrait` text,
	`langueDetectee` varchar(10),
	`confidenceOcr` decimal(5,2),
	`informationsExtraites` json,
	`pretraitementApplique` json,
	`statut` enum('en_attente','en_cours','termine','erreur') NOT NULL DEFAULT 'en_attente',
	`erreurMessage` text,
	`traitePar` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`traiteAt` timestamp,
	CONSTRAINT `documents_ocr_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ecarts_suivi` (
	`id` int AUTO_INCREMENT NOT NULL,
	`dumId` int NOT NULL,
	`actionProposee` enum('controle_documentaire','controle_physique','prelevement','controle_physique_et_prelevement') NOT NULL,
	`actionEffectuee` enum('controle_documentaire','controle_physique','prelevement','controle_physique_et_prelevement','aucune') NOT NULL,
	`reglesAppliquees` json NOT NULL,
	`justification` text,
	`revue` boolean NOT NULL DEFAULT false,
	`revuePar` int,
	`revueAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `ecarts_suivi_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `echantillonnage_aleatoire` (
	`id` int AUTO_INCREMENT NOT NULL,
	`dumId` int NOT NULL,
	`bureauControle` varchar(100) NOT NULL,
	`pourcentageApplique` decimal(5,2) NOT NULL,
	`prelevementEffectue` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `echantillonnage_aleatoire_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `historique_classements` (
	`id` int AUTO_INCREMENT NOT NULL,
	`classementId` int NOT NULL,
	`importateurIce` varchar(50) NOT NULL,
	`positionSH` varchar(10) NOT NULL,
	`type` enum('classement','categorisation') NOT NULL,
	`ancienneValeur` boolean NOT NULL,
	`nouvelleValeur` boolean NOT NULL,
	`modifiePar` int,
	`commentaire` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `historique_classements_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `parametres_echantillonnage` (
	`id` int AUTO_INCREMENT NOT NULL,
	`bureauControle` varchar(100) NOT NULL,
	`pourcentage` decimal(5,2) NOT NULL,
	`actif` boolean NOT NULL DEFAULT true,
	`modifiePar` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `parametres_echantillonnage_id` PRIMARY KEY(`id`),
	CONSTRAINT `parametres_echantillonnage_bureauControle_unique` UNIQUE(`bureauControle`)
);
--> statement-breakpoint
CREATE TABLE `regles_metier_historique` (
	`id` int AUTO_INCREMENT NOT NULL,
	`regleId` int NOT NULL,
	`nom` varchar(255) NOT NULL,
	`description` text,
	`type` enum('affectation','risque','controle') NOT NULL,
	`actif` boolean NOT NULL,
	`priorite` int NOT NULL,
	`environnement` enum('production','preproduction') NOT NULL,
	`version` int NOT NULL,
	`dateDebutValidite` date,
	`dateFinValidite` date,
	`conditions` json NOT NULL,
	`actions` json NOT NULL,
	`modifiePar` int,
	`typeModification` enum('creation','modification','suppression','basculement') NOT NULL,
	`commentaire` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `regles_metier_historique_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `simulations_regles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`environnement` enum('production','preproduction') NOT NULL,
	`dateDebut` date NOT NULL,
	`dateFin` date NOT NULL,
	`nombreDumSimulees` int NOT NULL DEFAULT 0,
	`resultats` json NOT NULL,
	`detailsParDum` json,
	`statut` enum('en_cours','termine','erreur') NOT NULL DEFAULT 'en_cours',
	`lancePar` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`termineeAt` timestamp,
	CONSTRAINT `simulations_regles_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `regles_metier` ADD `environnement` enum('production','preproduction') DEFAULT 'preproduction' NOT NULL;--> statement-breakpoint
ALTER TABLE `regles_metier` ADD `version` int DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE `regles_metier` ADD `dateDebutValidite` date;--> statement-breakpoint
ALTER TABLE `regles_metier` ADD `dateFinValidite` date;--> statement-breakpoint
ALTER TABLE `regles_metier` ADD `createdBy` int;