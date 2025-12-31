CREATE TABLE `importateurs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`ice` varchar(50) NOT NULL,
	`raisonSociale` varchar(255) NOT NULL,
	`email` varchar(320),
	`telephone` varchar(50),
	`adresse` text,
	`passwordHash` varchar(255) NOT NULL,
	`actif` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`lastLogin` timestamp,
	CONSTRAINT `importateurs_id` PRIMARY KEY(`id`),
	CONSTRAINT `importateurs_ice_unique` UNIQUE(`ice`)
);
