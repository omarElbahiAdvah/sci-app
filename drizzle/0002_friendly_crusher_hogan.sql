CREATE TABLE `demandes_documents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`dumId` int NOT NULL,
	`organismeId` int NOT NULL,
	`controleurId` int NOT NULL,
	`typeDocument` enum('certificat_origine','certificat_sanitaire','certificat_phytosanitaire','facture_commerciale','liste_colisage','certificat_analyse','autorisation_importation','autre') NOT NULL,
	`description` text NOT NULL,
	`motif` text,
	`dateEcheance` timestamp,
	`statut` enum('en_attente','recu','valide','rejete','expire') NOT NULL DEFAULT 'en_attente',
	`documentUrl` text,
	`dateReception` timestamp,
	`commentaireValidation` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `demandes_documents_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `messages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`dumId` int NOT NULL,
	`expediteurId` int NOT NULL,
	`expediteurType` enum('agent_cellule','controleur','importateur') NOT NULL,
	`destinataireType` enum('agent_cellule','controleur','importateur','organisme') NOT NULL,
	`destinataireId` int,
	`organismeId` int,
	`sujet` varchar(255) NOT NULL,
	`contenu` text NOT NULL,
	`typeMessage` enum('information','demande_document','reponse','notification','urgent') NOT NULL DEFAULT 'information',
	`piecesJointes` json,
	`lu` boolean NOT NULL DEFAULT false,
	`dateEnvoi` timestamp NOT NULL DEFAULT (now()),
	`dateLecture` timestamp,
	`demandeDocumentId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `messages_id` PRIMARY KEY(`id`)
);
