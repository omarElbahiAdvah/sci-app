CREATE TABLE `portnet_imports` (
	`id` int AUTO_INCREMENT NOT NULL,
	`referencePortnet` varchar(100) NOT NULL,
	`numeroDUM` varchar(100),
	`statut` enum('en_attente','importe','rejete','erreur') NOT NULL DEFAULT 'en_attente',
	`donneesPortnet` json NOT NULL,
	`importePar` int,
	`dateImport` timestamp,
	`motifRejet` text,
	`erreurDetails` text,
	`dumId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `portnet_imports_id` PRIMARY KEY(`id`)
);
