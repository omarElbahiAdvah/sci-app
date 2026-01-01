CREATE TABLE `cross_validation_rules` (
	`id` int AUTO_INCREMENT NOT NULL,
	`ruleType` enum('interdit','restriction','surveillance','alerte') NOT NULL,
	`codeSHPattern` varchar(20),
	`paysCode` varchar(5),
	`paysGroupe` varchar(50),
	`description` text NOT NULL,
	`motifReglementaire` text,
	`dateDebut` date,
	`dateFin` date,
	`actif` boolean NOT NULL DEFAULT true,
	`createdBy` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `cross_validation_rules_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `nomenclature_douaniere` (
	`id` int AUTO_INCREMENT NOT NULL,
	`codeSH` varchar(20) NOT NULL,
	`chapitre` varchar(2) NOT NULL,
	`position` varchar(4),
	`sousPosition` varchar(6),
	`ligneNationale` varchar(10),
	`descriptionFr` text NOT NULL,
	`descriptionAr` text,
	`descriptionEn` text,
	`droitImport` decimal(5,2),
	`tva` decimal(5,2),
	`taxeParafiscale` decimal(5,2),
	`controlesSanitaires` boolean DEFAULT false,
	`controlesPhytosanitaires` boolean DEFAULT false,
	`controlesQualite` boolean DEFAULT false,
	`controlesVeterinaires` boolean DEFAULT false,
	`licenceRequise` boolean DEFAULT false,
	`organismeControleId` int,
	`keywords` text,
	`actif` boolean NOT NULL DEFAULT true,
	`sourceReference` varchar(100),
	`dateEntreeVigueur` date,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `nomenclature_douaniere_id` PRIMARY KEY(`id`),
	CONSTRAINT `nomenclature_douaniere_codeSH_unique` UNIQUE(`codeSH`)
);
--> statement-breakpoint
CREATE TABLE `user_input_history` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`userType` enum('agent','importateur') NOT NULL,
	`fieldType` enum('code_sh','pays_origine','pays_provenance','pays_fournisseur','bureau_douane','incoterm') NOT NULL,
	`fieldValue` varchar(50) NOT NULL,
	`contextCodeSH` varchar(20),
	`contextPays` varchar(5),
	`usageCount` int NOT NULL DEFAULT 1,
	`lastUsedAt` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `user_input_history_id` PRIMARY KEY(`id`)
);
