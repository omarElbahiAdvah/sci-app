CREATE TABLE `controles_analyse` (
	`id` int AUTO_INCREMENT NOT NULL,
	`dumId` int NOT NULL,
	`controlePhysiqueId` int,
	`laboratoireNom` varchar(255) NOT NULL,
	`numeroEchantillon` varchar(100) NOT NULL,
	`typeAnalyse` varchar(255) NOT NULL,
	`dateEnvoi` timestamp NOT NULL DEFAULT (now()),
	`dateReceptionPrevue` timestamp,
	`statut` enum('en_attente','en_cours','termine') NOT NULL DEFAULT 'en_attente',
	`dateResultat` timestamp,
	`resultat` enum('conforme','non_conforme'),
	`valeursAnalysees` json,
	`rapportAnalyse` text,
	`documentResultat` varchar(500),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `controles_analyse_id` PRIMARY KEY(`id`),
	CONSTRAINT `controles_analyse_numeroEchantillon_unique` UNIQUE(`numeroEchantillon`)
);
--> statement-breakpoint
CREATE TABLE `controles_documentaires` (
	`id` int AUTO_INCREMENT NOT NULL,
	`dumId` int NOT NULL,
	`controleurId` int NOT NULL,
	`dateDebut` timestamp NOT NULL DEFAULT (now()),
	`dateFin` timestamp,
	`statut` enum('en_cours','termine','suspendu') NOT NULL DEFAULT 'en_cours',
	`certificatOrigine` boolean DEFAULT false,
	`factureCommerciale` boolean DEFAULT false,
	`listeColisage` boolean DEFAULT false,
	`certificatConformite` boolean DEFAULT false,
	`autresDocuments` json,
	`resultat` enum('conforme','non_conforme','controle_physique_requis'),
	`observations` text,
	`anomaliesDetectees` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `controles_documentaires_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `controles_physiques` (
	`id` int AUTO_INCREMENT NOT NULL,
	`dumId` int NOT NULL,
	`controleurId` int NOT NULL,
	`datePlanifiee` timestamp NOT NULL,
	`lieuVisite` varchar(255) NOT NULL,
	`statut` enum('planifie','en_cours','termine','annule') NOT NULL DEFAULT 'planifie',
	`dateRealisation` timestamp,
	`heureDebut` varchar(10),
	`heureFin` varchar(10),
	`echantillonsPrelevement` boolean DEFAULT false,
	`nombreEchantillons` int,
	`typeEchantillons` text,
	`resultat` enum('conforme','non_conforme','analyse_requise'),
	`observations` text,
	`anomaliesDetectees` json,
	`photosInspection` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `controles_physiques_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `dums` (
	`id` int AUTO_INCREMENT NOT NULL,
	`numeroDUM` varchar(100) NOT NULL,
	`dateReception` timestamp NOT NULL DEFAULT (now()),
	`prioritaire` boolean NOT NULL DEFAULT false,
	`importateurNom` varchar(255) NOT NULL,
	`importateurICE` varchar(50),
	`importateurEmail` varchar(320),
	`descriptionMarchandise` text NOT NULL,
	`codeSH` varchar(20) NOT NULL,
	`paysOrigine` varchar(100) NOT NULL,
	`valeurDouaniere` decimal(15,2),
	`poids` decimal(10,2),
	`unite` varchar(20),
	`bureauDouane` varchar(100),
	`lieuStockage` varchar(255),
	`statut` enum('en_attente','affectee','controle_documentaire','controle_physique','controle_analyse','mise_en_conformite','conforme','non_conforme','enlevement_conditionne') NOT NULL DEFAULT 'en_attente',
	`organismeId` int,
	`dateAffectation` timestamp,
	`modeAffectation` enum('rotation','charge','specialisation','risque','geographique'),
	`controleurId` int,
	`dateAssignation` timestamp,
	`scoreRisque` int DEFAULT 0,
	`niveauRisque` enum('faible','moyen','eleve') DEFAULT 'faible',
	`documentsJoints` json,
	`decisionFinale` enum('conforme','non_conforme','mise_en_conformite'),
	`dateDecision` timestamp,
	`motifDecision` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `dums_id` PRIMARY KEY(`id`),
	CONSTRAINT `dums_numeroDUM_unique` UNIQUE(`numeroDUM`)
);
--> statement-breakpoint
CREATE TABLE `historique_actions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`dumId` int NOT NULL,
	`userId` int NOT NULL,
	`action` varchar(255) NOT NULL,
	`description` text,
	`ancienneValeur` text,
	`nouvelleValeur` text,
	`metadata` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `historique_actions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `mises_en_conformite` (
	`id` int AUTO_INCREMENT NOT NULL,
	`dumId` int NOT NULL,
	`typeNonConformite` varchar(255) NOT NULL,
	`descriptionNonConformite` text NOT NULL,
	`gravite` enum('mineure','majeure','critique') NOT NULL,
	`actionsCorrectives` text NOT NULL,
	`delaiConformite` timestamp NOT NULL,
	`statut` enum('en_cours','conforme','non_conforme','enlevement_conditionne') NOT NULL DEFAULT 'en_cours',
	`dateVerification` timestamp,
	`resultatVerification` enum('conforme','non_conforme'),
	`observationsVerification` text,
	`enlevementConditionne` boolean DEFAULT false,
	`conditionsEnlevement` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `mises_en_conformite_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`type` enum('info','warning','error','success') NOT NULL DEFAULT 'info',
	`titre` varchar(255) NOT NULL,
	`message` text NOT NULL,
	`lue` boolean NOT NULL DEFAULT false,
	`dumId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `notifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `organismes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(50) NOT NULL,
	`nom` varchar(255) NOT NULL,
	`type` enum('sanitaire','phytosanitaire','veterinaire','qualite','autre') NOT NULL,
	`adresse` text,
	`telephone` varchar(50),
	`email` varchar(320),
	`actif` boolean NOT NULL DEFAULT true,
	`chargeActuelle` int NOT NULL DEFAULT 0,
	`specialisations` json,
	`zonesGeographiques` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `organismes_id` PRIMARY KEY(`id`),
	CONSTRAINT `organismes_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `regles_metier` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nom` varchar(255) NOT NULL,
	`description` text,
	`type` enum('affectation','risque','controle') NOT NULL,
	`actif` boolean NOT NULL DEFAULT true,
	`priorite` int NOT NULL DEFAULT 0,
	`conditions` json NOT NULL,
	`actions` json NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `regles_metier_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` enum('user','admin','agent_cellule','controleur','importateur') NOT NULL DEFAULT 'user';--> statement-breakpoint
ALTER TABLE `users` ADD `organismeId` int;