import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, boolean, json, date } from "drizzle-orm/mysql-core";

/**
 * Schéma de base de données pour le Système de Contrôle à l'Importation (SCI)
 */

// ============================================================================
// UTILISATEURS ET AUTHENTIFICATION
// ============================================================================

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin", "agent_cellule", "controleur", "importateur"]).default("user").notNull(),
  organismeId: int("organismeId"), // Pour les contrôleurs
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ============================================================================
// IMPORTATEURS (AUTHENTIFICATION SÉPARÉE)
// ============================================================================

export const importateurs = mysqlTable("importateurs", {
  id: int("id").autoincrement().primaryKey(),
  ice: varchar("ice", { length: 50 }).notNull().unique(),
  raisonSociale: varchar("raisonSociale", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }),
  telephone: varchar("telephone", { length: 50 }),
  adresse: text("adresse"),
  passwordHash: varchar("passwordHash", { length: 255 }).notNull(),
  actif: boolean("actif").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastLogin: timestamp("lastLogin"),
});

export type Importateur = typeof importateurs.$inferSelect;
export type InsertImportateur = typeof importateurs.$inferInsert;

// ============================================================================
// ORGANISMES DE CONTRÔLE
// ============================================================================

export const organismes = mysqlTable("organismes", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  nom: varchar("nom", { length: 255 }).notNull(),
  type: mysqlEnum("type", ["sanitaire", "phytosanitaire", "veterinaire", "qualite", "autre"]).notNull(),
  adresse: text("adresse"),
  telephone: varchar("telephone", { length: 50 }),
  email: varchar("email", { length: 320 }),
  actif: boolean("actif").default(true).notNull(),
  chargeActuelle: int("chargeActuelle").default(0).notNull(), // Nombre de DUM en cours
  specialisations: json("specialisations"), // Liste des codes SH spécialisés
  zonesGeographiques: json("zonesGeographiques"), // Liste des zones
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Organisme = typeof organismes.$inferSelect;
export type InsertOrganisme = typeof organismes.$inferInsert;

// ============================================================================
// DÉCLARATIONS UNIQUES DE MARCHANDISES (DUM)
// ============================================================================

export const dums = mysqlTable("dums", {
  id: int("id").autoincrement().primaryKey(),
  numeroDUM: varchar("numeroDUM", { length: 100 }).notNull().unique(),
  dateReception: timestamp("dateReception").defaultNow().notNull(),
  prioritaire: boolean("prioritaire").default(false).notNull(),
  
  // Informations importateur
  importateurNom: varchar("importateurNom", { length: 255 }).notNull(),
  importateurICE: varchar("importateurICE", { length: 50 }),
  importateurEmail: varchar("importateurEmail", { length: 320 }),
  
  // Informations marchandise
  descriptionMarchandise: text("descriptionMarchandise").notNull(),
  codeSH: varchar("codeSH", { length: 20 }).notNull(), // Code du système harmonisé
  paysOrigine: varchar("paysOrigine", { length: 100 }).notNull(),
  valeurDouaniere: decimal("valeurDouaniere", { precision: 15, scale: 2 }),
  poids: decimal("poids", { precision: 10, scale: 2 }),
  unite: varchar("unite", { length: 20 }),
  
  // Localisation
  bureauDouane: varchar("bureauDouane", { length: 100 }),
  lieuStockage: varchar("lieuStockage", { length: 255 }),
  
  // Statut et workflow
  statut: mysqlEnum("statut", [
    "en_attente",
    "affectee",
    "controle_documentaire",
    "controle_physique",
    "controle_analyse",
    "mise_en_conformite",
    "conforme",
    "non_conforme",
    "enlevement_conditionne"
  ]).default("en_attente").notNull(),
  
  // Affectation
  organismeId: int("organismeId"),
  dateAffectation: timestamp("dateAffectation"),
  modeAffectation: mysqlEnum("modeAffectation", [
    "rotation",
    "charge",
    "specialisation",
    "risque",
    "geographique"
  ]),
  
  // Contrôleur assigné
  controleurId: int("controleurId"),
  dateAssignation: timestamp("dateAssignation"),
  
  // Évaluation de risque
  scoreRisque: int("scoreRisque").default(0),
  niveauRisque: mysqlEnum("niveauRisque", ["faible", "moyen", "eleve"]).default("faible"),
  
  // Documents
  documentsJoints: json("documentsJoints"),
  
  // Décision finale
  decisionFinale: mysqlEnum("decisionFinale", ["conforme", "non_conforme", "mise_en_conformite"]),
  dateDecision: timestamp("dateDecision"),
  motifDecision: text("motifDecision"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type DUM = typeof dums.$inferSelect;
export type InsertDUM = typeof dums.$inferInsert;

// ============================================================================
// CONTRÔLES DOCUMENTAIRES
// ============================================================================

export const controlesDocumentaires = mysqlTable("controles_documentaires", {
  id: int("id").autoincrement().primaryKey(),
  dumId: int("dumId").notNull(),
  controleurId: int("controleurId").notNull(),
  dateDebut: timestamp("dateDebut").defaultNow().notNull(),
  dateFin: timestamp("dateFin"),
  
  statut: mysqlEnum("statut", ["en_cours", "termine", "suspendu"]).default("en_cours").notNull(),
  
  // Vérifications
  certificatOrigine: boolean("certificatOrigine").default(false),
  factureCommerciale: boolean("factureCommerciale").default(false),
  listeColisage: boolean("listeColisage").default(false),
  certificatConformite: boolean("certificatConformite").default(false),
  autresDocuments: json("autresDocuments"),
  
  // Résultat
  resultat: mysqlEnum("resultat", ["conforme", "non_conforme", "controle_physique_requis"]),
  observations: text("observations"),
  anomaliesDetectees: json("anomaliesDetectees"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ControleDocumentaire = typeof controlesDocumentaires.$inferSelect;
export type InsertControleDocumentaire = typeof controlesDocumentaires.$inferInsert;

// ============================================================================
// CONTRÔLES PHYSIQUES
// ============================================================================

export const controlesPhysiques = mysqlTable("controles_physiques", {
  id: int("id").autoincrement().primaryKey(),
  dumId: int("dumId").notNull(),
  controleurId: int("controleurId").notNull(),
  
  // Planification
  datePlanifiee: timestamp("datePlanifiee").notNull(),
  lieuVisite: varchar("lieuVisite", { length: 255 }).notNull(),
  statut: mysqlEnum("statut", ["planifie", "en_cours", "termine", "annule"]).default("planifie").notNull(),
  
  // Exécution
  dateRealisation: timestamp("dateRealisation"),
  heureDebut: varchar("heureDebut", { length: 10 }),
  heureFin: varchar("heureFin", { length: 10 }),
  
  // Inspection
  echantillonsPrelevement: boolean("echantillonsPrelevement").default(false),
  nombreEchantillons: int("nombreEchantillons"),
  typeEchantillons: text("typeEchantillons"),
  
  // Résultat
  resultat: mysqlEnum("resultat", ["conforme", "non_conforme", "analyse_requise"]),
  observations: text("observations"),
  anomaliesDetectees: json("anomaliesDetectees"),
  photosInspection: json("photosInspection"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ControlePhysique = typeof controlesPhysiques.$inferSelect;
export type InsertControlePhysique = typeof controlesPhysiques.$inferInsert;

// ============================================================================
// CONTRÔLES D'ANALYSE EN LABORATOIRE
// ============================================================================

export const controlesAnalyse = mysqlTable("controles_analyse", {
  id: int("id").autoincrement().primaryKey(),
  dumId: int("dumId").notNull(),
  controlePhysiqueId: int("controlePhysiqueId"),
  laboratoireNom: varchar("laboratoireNom", { length: 255 }).notNull(),
  
  // Échantillons
  numeroEchantillon: varchar("numeroEchantillon", { length: 100 }).notNull().unique(),
  typeAnalyse: varchar("typeAnalyse", { length: 255 }).notNull(),
  dateEnvoi: timestamp("dateEnvoi").defaultNow().notNull(),
  dateReceptionPrevue: timestamp("dateReceptionPrevue"),
  
  // Statut
  statut: mysqlEnum("statut", ["en_attente", "en_cours", "termine"]).default("en_attente").notNull(),
  
  // Résultats
  dateResultat: timestamp("dateResultat"),
  resultat: mysqlEnum("resultat", ["conforme", "non_conforme"]),
  valeursAnalysees: json("valeursAnalysees"),
  rapportAnalyse: text("rapportAnalyse"),
  documentResultat: varchar("documentResultat", { length: 500 }),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ControleAnalyse = typeof controlesAnalyse.$inferSelect;
export type InsertControleAnalyse = typeof controlesAnalyse.$inferInsert;

// ============================================================================
// MISE EN CONFORMITÉ
// ============================================================================

export const misesEnConformite = mysqlTable("mises_en_conformite", {
  id: int("id").autoincrement().primaryKey(),
  dumId: int("dumId").notNull(),
  
  // Non-conformités
  typeNonConformite: varchar("typeNonConformite", { length: 255 }).notNull(),
  descriptionNonConformite: text("descriptionNonConformite").notNull(),
  gravite: mysqlEnum("gravite", ["mineure", "majeure", "critique"]).notNull(),
  
  // Actions correctives
  actionsCorrectives: text("actionsCorrectives").notNull(),
  delaiConformite: timestamp("delaiConformite").notNull(),
  
  // Statut
  statut: mysqlEnum("statut", ["en_cours", "conforme", "non_conforme", "enlevement_conditionne"]).default("en_cours").notNull(),
  
  // Suivi
  dateVerification: timestamp("dateVerification"),
  resultatVerification: mysqlEnum("resultatVerification", ["conforme", "non_conforme"]),
  observationsVerification: text("observationsVerification"),
  
  // Enlèvement conditionné
  enlevementConditionne: boolean("enlevementConditionne").default(false),
  conditionsEnlevement: text("conditionsEnlevement"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type MiseEnConformite = typeof misesEnConformite.$inferSelect;
export type InsertMiseEnConformite = typeof misesEnConformite.$inferInsert;

// ============================================================================
// HISTORIQUE DES ACTIONS
// ============================================================================

export const historiqueActions = mysqlTable("historique_actions", {
  id: int("id").autoincrement().primaryKey(),
  dumId: int("dumId").notNull(),
  userId: int("userId").notNull(),
  action: varchar("action", { length: 255 }).notNull(),
  description: text("description"),
  ancienneValeur: text("ancienneValeur"),
  nouvelleValeur: text("nouvelleValeur"),
  metadata: json("metadata"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type HistoriqueAction = typeof historiqueActions.$inferSelect;
export type InsertHistoriqueAction = typeof historiqueActions.$inferInsert;

// ============================================================================
// RÈGLES MÉTIER
// ============================================================================

export const reglesMetier = mysqlTable("regles_metier", {
  id: int("id").autoincrement().primaryKey(),
  nom: varchar("nom", { length: 255 }).notNull(),
  description: text("description"),
  type: mysqlEnum("type", ["affectation", "risque", "controle"]).notNull(),
  actif: boolean("actif").default(true).notNull(),
  priorite: int("priorite").default(0).notNull(),
  
  // Environnement (TDR Section 4.6)
  environnement: mysqlEnum("environnement", ["production", "preproduction"]).default("preproduction").notNull(),
  
  // Versioning
  version: int("version").default(1).notNull(),
  
  // Dates de validité
  dateDebutValidite: date("dateDebutValidite"),
  dateFinValidite: date("dateFinValidite"),
  
  // Conditions (JSON pour flexibilité)
  conditions: json("conditions").notNull(),
  
  // Actions
  actions: json("actions").notNull(),
  
  // Créateur
  createdBy: int("createdBy"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type RegleMetier = typeof reglesMetier.$inferSelect;
export type InsertRegleMetier = typeof reglesMetier.$inferInsert;

// ============================================================================
// NOTIFICATIONS
// ============================================================================

export const notifications = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  type: mysqlEnum("type", ["info", "warning", "error", "success"]).default("info").notNull(),
  titre: varchar("titre", { length: 255 }).notNull(),
  message: text("message").notNull(),
  lue: boolean("lue").default(false).notNull(),
  dumId: int("dumId"), // Référence optionnelle à une DUM
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = typeof notifications.$inferInsert;

// ============================================================================
// MESSAGES ET COMMUNICATION
// ============================================================================

export const messages = mysqlTable("messages", {
  id: int("id").autoincrement().primaryKey(),
  dumId: int("dumId").notNull(), // Référence à la DUM concernée
  expediteurId: int("expediteurId").notNull(), // Utilisateur qui envoie
  expediteurType: mysqlEnum("expediteurType", ["agent_cellule", "controleur", "importateur"]).notNull(),
  destinataireType: mysqlEnum("destinataireType", ["agent_cellule", "controleur", "importateur", "organisme"]).notNull(),
  destinataireId: int("destinataireId"), // ID de l'utilisateur ou organisme destinataire
  organismeId: int("organismeId"), // Organisme concerné (si applicable)
  
  sujet: varchar("sujet", { length: 255 }).notNull(),
  contenu: text("contenu").notNull(),
  typeMessage: mysqlEnum("typeMessage", [
    "information",
    "demande_document",
    "reponse",
    "notification",
    "urgent"
  ]).default("information").notNull(),
  
  // Pièces jointes (URLs stockées en JSON)
  piecesJointes: json("piecesJointes"),
  
  // Statut du message
  lu: boolean("lu").default(false).notNull(),
  dateEnvoi: timestamp("dateEnvoi").defaultNow().notNull(),
  dateLecture: timestamp("dateLecture"),
  
  // Pour les demandes de documents
  demandeDocumentId: int("demandeDocumentId"), // Référence à une demande si c'est une réponse
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Message = typeof messages.$inferSelect;
export type InsertMessage = typeof messages.$inferInsert;

// ============================================================================
// DEMANDES DE DOCUMENTS COMPLÉMENTAIRES
// ============================================================================

export const demandesDocuments = mysqlTable("demandes_documents", {
  id: int("id").autoincrement().primaryKey(),
  dumId: int("dumId").notNull(),
  organismeId: int("organismeId").notNull(),
  controleurId: int("controleurId").notNull(),
  
  // Type de document demandé
  typeDocument: mysqlEnum("typeDocument", [
    "certificat_origine",
    "certificat_sanitaire",
    "certificat_phytosanitaire",
    "facture_commerciale",
    "liste_colisage",
    "certificat_analyse",
    "autorisation_importation",
    "autre"
  ]).notNull(),
  
  description: text("description").notNull(),
  motif: text("motif"), // Pourquoi ce document est demandé
  
  // Délai de réponse
  dateEcheance: timestamp("dateEcheance"),
  
  // Statut de la demande
  statut: mysqlEnum("statut", [
    "en_attente",
    "recu",
    "valide",
    "rejete",
    "expire"
  ]).default("en_attente").notNull(),
  
  // Document fourni
  documentUrl: text("documentUrl"),
  dateReception: timestamp("dateReception"),
  commentaireValidation: text("commentaireValidation"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type DemandeDocument = typeof demandesDocuments.$inferSelect;
export type InsertDemandeDocument = typeof demandesDocuments.$inferInsert;

// ============================================================================
// HISTORIQUE DES VALIDATIONS ÉCHOUÉES
// ============================================================================

export const validationHistory = mysqlTable("validation_history", {
  id: int("id").autoincrement().primaryKey(),
  
  // Source de la tentative
  source: mysqlEnum("source", ["manuel", "portnet", "csv_import"]).notNull(),
  
  // Données soumises (stockées en JSON pour analyse)
  donneesSubmises: json("donneesSubmises").notNull(),
  
  // Erreurs de validation
  erreurs: json("erreurs").notNull(), // Liste des erreurs avec code, champ, message
  nombreErreurs: int("nombreErreurs").notNull(),
  
  // Catégories d'erreurs (pour statistiques)
  erreursICE: boolean("erreursICE").default(false),
  erreursCodeSH: boolean("erreursCodeSH").default(false),
  erreursPays: boolean("erreursPays").default(false),
  erreursValeur: boolean("erreursValeur").default(false),
  erreursPoids: boolean("erreursPoids").default(false),
  erreursDate: boolean("erreursDate").default(false),
  erreursIncoterm: boolean("erreursIncoterm").default(false),
  erreursAutre: boolean("erreursAutre").default(false),
  
  // Informations utilisateur (si connecté)
  userId: int("userId"),
  userType: mysqlEnum("userType", ["agent", "importateur", "anonyme"]).default("anonyme"),
  
  // Informations de contexte
  ipAddress: varchar("ipAddress", { length: 50 }),
  userAgent: text("userAgent"),
  
  // Horodatage
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ValidationHistory = typeof validationHistory.$inferSelect;
export type InsertValidationHistory = typeof validationHistory.$inferInsert;

// ============================================================================
// HISTORIQUE DES SAISIES UTILISATEUR (APPRENTISSAGE AUTO-COMPLÉTION)
// ============================================================================

export const userInputHistory = mysqlTable("user_input_history", {
  id: int("id").autoincrement().primaryKey(),
  
  // Utilisateur
  userId: int("userId").notNull(),
  userType: mysqlEnum("userType", ["agent", "importateur"]).notNull(),
  
  // Type de champ et valeur saisie
  fieldType: mysqlEnum("fieldType", ["code_sh", "pays_origine", "pays_provenance", "pays_fournisseur", "bureau_douane", "incoterm"]).notNull(),
  fieldValue: varchar("fieldValue", { length: 50 }).notNull(),
  
  // Contexte de la saisie (pour améliorer les suggestions)
  contextCodeSH: varchar("contextCodeSH", { length: 20 }), // Code SH associé (pour suggestions pays)
  contextPays: varchar("contextPays", { length: 5 }), // Pays associé (pour suggestions code SH)
  
  // Compteur d'utilisation
  usageCount: int("usageCount").default(1).notNull(),
  
  // Dernière utilisation
  lastUsedAt: timestamp("lastUsedAt").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type UserInputHistory = typeof userInputHistory.$inferSelect;
export type InsertUserInputHistory = typeof userInputHistory.$inferInsert;

// ============================================================================
// RÈGLES DE VALIDATION CROISÉE CODE SH / PAYS
// ============================================================================

export const crossValidationRules = mysqlTable("cross_validation_rules", {
  id: int("id").autoincrement().primaryKey(),
  
  // Type de règle
  ruleType: mysqlEnum("ruleType", ["interdit", "restriction", "surveillance", "alerte"]).notNull(),
  
  // Critères de la règle
  codeSHPattern: varchar("codeSHPattern", { length: 20 }), // Pattern de code SH (ex: "02*" pour toutes les viandes)
  paysCode: varchar("paysCode", { length: 5 }), // Code pays ISO
  paysGroupe: varchar("paysGroupe", { length: 50 }), // Groupe de pays (ex: "UE", "MAGHREB", "SANCTIONS")
  
  // Description et motif
  description: text("description").notNull(),
  motifReglementaire: text("motifReglementaire"), // Référence réglementaire
  
  // Dates de validité
  dateDebut: date("dateDebut"),
  dateFin: date("dateFin"),
  
  // Statut
  actif: boolean("actif").default(true).notNull(),
  
  // Métadonnées
  createdBy: int("createdBy"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type CrossValidationRule = typeof crossValidationRules.$inferSelect;
export type InsertCrossValidationRule = typeof crossValidationRules.$inferInsert;

// ============================================================================
// NOMENCLATURE DOUANIÈRE MAROCAINE (CODES SH COMPLETS)
// ============================================================================

export const nomenclatureDouaniere = mysqlTable("nomenclature_douaniere", {
  id: int("id").autoincrement().primaryKey(),
  
  // Code SH complet (jusqu'à 10 chiffres)
  codeSH: varchar("codeSH", { length: 20 }).notNull().unique(),
  
  // Hiérarchie
  chapitre: varchar("chapitre", { length: 2 }).notNull(), // 2 premiers chiffres
  position: varchar("position", { length: 4 }), // 4 premiers chiffres
  sousPosition: varchar("sousPosition", { length: 6 }), // 6 premiers chiffres
  ligneNationale: varchar("ligneNationale", { length: 10 }), // Code complet marocain
  
  // Descriptions
  descriptionFr: text("descriptionFr").notNull(),
  descriptionAr: text("descriptionAr"),
  descriptionEn: text("descriptionEn"),
  
  // Informations tarifaires
  droitImport: decimal("droitImport", { precision: 5, scale: 2 }), // Pourcentage
  tva: decimal("tva", { precision: 5, scale: 2 }),
  taxeParafiscale: decimal("taxeParafiscale", { precision: 5, scale: 2 }),
  
  // Contrôles requis
  controlesSanitaires: boolean("controlesSanitaires").default(false),
  controlesPhytosanitaires: boolean("controlesPhytosanitaires").default(false),
  controlesQualite: boolean("controlesQualite").default(false),
  controlesVeterinaires: boolean("controlesVeterinaires").default(false),
  licenceRequise: boolean("licenceRequise").default(false),
  
  // Organisme de contrôle principal
  organismeControleId: int("organismeControleId"),
  
  // Mots-clés pour la recherche
  keywords: text("keywords"),
  
  // Statut
  actif: boolean("actif").default(true).notNull(),
  
  // Métadonnées
  sourceReference: varchar("sourceReference", { length: 100 }), // Référence officielle
  dateEntreeVigueur: date("dateEntreeVigueur"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type NomenclatureDouaniere = typeof nomenclatureDouaniere.$inferSelect;
export type InsertNomenclatureDouaniere = typeof nomenclatureDouaniere.$inferInsert;

// ============================================================================
// IMPORTS PORTNET
// ============================================================================

export const portnetImports = mysqlTable("portnet_imports", {
  id: int("id").autoincrement().primaryKey(),
  referencePortnet: varchar("referencePortnet", { length: 100 }).notNull(),
  numeroDUM: varchar("numeroDUM", { length: 100 }),
  statut: mysqlEnum("statut", ["en_attente", "importe", "rejete", "erreur"]).default("en_attente").notNull(),
  
  // Données brutes reçues de PortNet
  donneesPortnet: json("donneesPortnet").notNull(),
  
  // Informations de traitement
  importePar: int("importePar"), // userId
  dateImport: timestamp("dateImport"),
  motifRejet: text("motifRejet"),
  erreurDetails: text("erreurDetails"),
  
  // DUM créée si import réussi
  dumId: int("dumId"),
  
  // Métadonnées
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PortnetImport = typeof portnetImports.$inferSelect;
export type InsertPortnetImport = typeof portnetImports.$inferInsert;

// ============================================================================
// HISTORIQUE DES RÈGLES MÉTIER (VERSIONING)
// ============================================================================

export const reglesMetierHistorique = mysqlTable("regles_metier_historique", {
  id: int("id").autoincrement().primaryKey(),
  regleId: int("regleId").notNull(),
  
  // Copie des données de la règle au moment de la modification
  nom: varchar("nom", { length: 255 }).notNull(),
  description: text("description"),
  type: mysqlEnum("type", ["affectation", "risque", "controle"]).notNull(),
  actif: boolean("actif").notNull(),
  priorite: int("priorite").notNull(),
  environnement: mysqlEnum("environnement", ["production", "preproduction"]).notNull(),
  version: int("version").notNull(),
  dateDebutValidite: date("dateDebutValidite"),
  dateFinValidite: date("dateFinValidite"),
  conditions: json("conditions").notNull(),
  actions: json("actions").notNull(),
  
  // Métadonnées de modification
  modifiePar: int("modifiePar"),
  typeModification: mysqlEnum("typeModification", ["creation", "modification", "suppression", "basculement"]).notNull(),
  commentaire: text("commentaire"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type RegleMetierHistorique = typeof reglesMetierHistorique.$inferSelect;
export type InsertRegleMetierHistorique = typeof reglesMetierHistorique.$inferInsert;

// ============================================================================
// HISTORIQUE DES BASCULEMENTS D'ENVIRONNEMENT
// ============================================================================

export const basculementsEnvironnement = mysqlTable("basculements_environnement", {
  id: int("id").autoincrement().primaryKey(),
  
  // Type de basculement
  environnementSource: mysqlEnum("environnementSource", ["production", "preproduction"]).notNull(),
  environnementCible: mysqlEnum("environnementCible", ["production", "preproduction"]).notNull(),
  
  // Règles concernées
  reglesBasculees: json("reglesBasculees").notNull(), // Liste des IDs de règles
  
  // État avant basculement (snapshot)
  etatAvantBasculement: json("etatAvantBasculement").notNull(),
  
  // Métadonnées
  effectuePar: int("effectuePar").notNull(),
  commentaire: text("commentaire"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type BasculementEnvironnement = typeof basculementsEnvironnement.$inferSelect;
export type InsertBasculementEnvironnement = typeof basculementsEnvironnement.$inferInsert;

// ============================================================================
// SIMULATIONS DE RÈGLES
// ============================================================================

export const simulationsRegles = mysqlTable("simulations_regles", {
  id: int("id").autoincrement().primaryKey(),
  
  // Paramètres de simulation
  environnement: mysqlEnum("environnement", ["production", "preproduction"]).notNull(),
  dateDebut: date("dateDebut").notNull(),
  dateFin: date("dateFin").notNull(),
  
  // Résultats synthétiques
  nombreDumSimulees: int("nombreDumSimulees").default(0).notNull(),
  resultats: json("resultats").notNull(), // Synthèse par action
  
  // Détails par DUM
  detailsParDum: json("detailsParDum"), // Liste des résultats par DUM
  
  // Statut
  statut: mysqlEnum("statut", ["en_cours", "termine", "erreur"]).default("en_cours").notNull(),
  
  // Métadonnées
  lancePar: int("lancePar").notNull(),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  termineeAt: timestamp("termineeAt"),
});

export type SimulationRegles = typeof simulationsRegles.$inferSelect;
export type InsertSimulationRegles = typeof simulationsRegles.$inferInsert;

// ============================================================================
// ÉCHANTILLONNAGE ALÉATOIRE PAR BUREAU
// ============================================================================

export const parametresEchantillonnage = mysqlTable("parametres_echantillonnage", {
  id: int("id").autoincrement().primaryKey(),
  
  // Bureau de contrôle concerné
  bureauControle: varchar("bureauControle", { length: 100 }).notNull().unique(),
  
  // Pourcentage d'échantillonnage (0-100)
  pourcentage: decimal("pourcentage", { precision: 5, scale: 2 }).notNull(),
  
  // Statut
  actif: boolean("actif").default(true).notNull(),
  
  // Métadonnées
  modifiePar: int("modifiePar"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ParametreEchantillonnage = typeof parametresEchantillonnage.$inferSelect;
export type InsertParametreEchantillonnage = typeof parametresEchantillonnage.$inferInsert;

// ============================================================================
// DUM SÉLECTIONNÉES PAR ÉCHANTILLONNAGE ALÉATOIRE
// ============================================================================

export const echantillonnageAleatoire = mysqlTable("echantillonnage_aleatoire", {
  id: int("id").autoincrement().primaryKey(),
  dumId: int("dumId").notNull(),
  bureauControle: varchar("bureauControle", { length: 100 }).notNull(),
  
  // Raison de la sélection
  pourcentageApplique: decimal("pourcentageApplique", { precision: 5, scale: 2 }).notNull(),
  
  // Statut du prélèvement
  prelevementEffectue: boolean("prelevementEffectue").default(false).notNull(),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type EchantillonnageAleatoire = typeof echantillonnageAleatoire.$inferSelect;
export type InsertEchantillonnageAleatoire = typeof echantillonnageAleatoire.$inferInsert;

// ============================================================================
// DOCUMENTS OCR
// ============================================================================

export const documentsOcr = mysqlTable("documents_ocr", {
  id: int("id").autoincrement().primaryKey(),
  
  // Référence au document original
  dumId: int("dumId"),
  fichierOriginal: varchar("fichierOriginal", { length: 500 }).notNull(),
  nomFichier: varchar("nomFichier", { length: 255 }).notNull(),
  typeFichier: varchar("typeFichier", { length: 50 }).notNull(), // pdf, jpg, png, tiff
  tailleFichier: int("tailleFichier"), // en bytes
  
  // Type de document détecté
  typeDocument: mysqlEnum("typeDocument", [
    "certificat_origine",
    "facture_commerciale", 
    "connaissement",
    "liste_colisage",
    "certificat_conformite",
    "certificat_sanitaire",
    "certificat_phytosanitaire",
    "autre"
  ]),
  
  // Résultats OCR
  texteExtrait: text("texteExtrait"),
  langueDetectee: varchar("langueDetectee", { length: 10 }), // fr, ar, en
  confidenceOcr: decimal("confidenceOcr", { precision: 5, scale: 2 }), // 0-100%
  
  // Informations extraites (KIE)
  informationsExtraites: json("informationsExtraites"), // Champs clés extraits
  
  // Prétraitement appliqué
  pretraitementApplique: json("pretraitementApplique"), // deskew, denoise, etc.
  
  // Statut
  statut: mysqlEnum("statut", ["en_attente", "en_cours", "termine", "erreur"]).default("en_attente").notNull(),
  erreurMessage: text("erreurMessage"),
  
  // Métadonnées
  traitePar: int("traitePar"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  traiteAt: timestamp("traiteAt"),
});

export type DocumentOcr = typeof documentsOcr.$inferSelect;
export type InsertDocumentOcr = typeof documentsOcr.$inferInsert;

// ============================================================================
// CLASSEMENT ET CATÉGORISATION DES IMPORTATEURS
// ============================================================================

export const classementImportateurs = mysqlTable("classement_importateurs", {
  id: int("id").autoincrement().primaryKey(),
  
  // Importateur concerné
  importateurIce: varchar("importateurIce", { length: 50 }).notNull(),
  
  // Position SH concernée
  positionSH: varchar("positionSH", { length: 10 }).notNull(),
  
  // Type: classement ou catégorisation
  type: mysqlEnum("type", ["classement", "categorisation"]).notNull(),
  
  // Valeur (true = classé/catégorisé)
  valeur: boolean("valeur").default(false).notNull(),
  
  // Métadonnées
  modifiePar: int("modifiePar"),
  commentaire: text("commentaire"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ClassementImportateur = typeof classementImportateurs.$inferSelect;
export type InsertClassementImportateur = typeof classementImportateurs.$inferInsert;

// ============================================================================
// HISTORIQUE DES CLASSEMENTS/CATÉGORISATIONS
// ============================================================================

export const historiqueClassements = mysqlTable("historique_classements", {
  id: int("id").autoincrement().primaryKey(),
  
  classementId: int("classementId").notNull(),
  importateurIce: varchar("importateurIce", { length: 50 }).notNull(),
  positionSH: varchar("positionSH", { length: 10 }).notNull(),
  type: mysqlEnum("type", ["classement", "categorisation"]).notNull(),
  
  // Valeur avant/après
  ancienneValeur: boolean("ancienneValeur").notNull(),
  nouvelleValeur: boolean("nouvelleValeur").notNull(),
  
  // Métadonnées
  modifiePar: int("modifiePar"),
  commentaire: text("commentaire"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type HistoriqueClassement = typeof historiqueClassements.$inferSelect;
export type InsertHistoriqueClassement = typeof historiqueClassements.$inferInsert;

// ============================================================================
// CELLULE DE SUIVI - ÉCARTS DE TRAITEMENT
// ============================================================================

export const ecartsSuivi = mysqlTable("ecarts_suivi", {
  id: int("id").autoincrement().primaryKey(),
  dumId: int("dumId").notNull(),
  
  // Action proposée par le système
  actionProposee: mysqlEnum("actionProposee", [
    "controle_documentaire",
    "controle_physique", 
    "prelevement",
    "controle_physique_et_prelevement"
  ]).notNull(),
  
  // Action réellement effectuée
  actionEffectuee: mysqlEnum("actionEffectuee", [
    "controle_documentaire",
    "controle_physique",
    "prelevement",
    "controle_physique_et_prelevement",
    "aucune"
  ]).notNull(),
  
  // Règles qui ont proposé l'action
  reglesAppliquees: json("reglesAppliquees").notNull(),
  
  // Justification de l'écart (si fournie)
  justification: text("justification"),
  
  // Statut de revue
  revue: boolean("revue").default(false).notNull(),
  revuePar: int("revuePar"),
  revueAt: timestamp("revueAt"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type EcartSuivi = typeof ecartsSuivi.$inferSelect;
export type InsertEcartSuivi = typeof ecartsSuivi.$inferInsert;

// ============================================================================
// LABORATOIRES AGRÉÉS
// ============================================================================

export const laboratoiresAgrees = mysqlTable("laboratoires_agrees", {
  id: int("id").autoincrement().primaryKey(),
  
  // Informations générales
  code: varchar("code", { length: 50 }).notNull().unique(),
  nom: varchar("nom", { length: 255 }).notNull(),
  adresse: text("adresse"),
  ville: varchar("ville", { length: 100 }),
  region: varchar("region", { length: 100 }),
  telephone: varchar("telephone", { length: 50 }),
  email: varchar("email", { length: 320 }),
  siteWeb: varchar("siteWeb", { length: 255 }),
  
  // Agrément
  numeroAgrement: varchar("numeroAgrement", { length: 100 }).notNull(),
  dateAgrement: date("dateAgrement").notNull(),
  dateExpirationAgrement: date("dateExpirationAgrement"),
  organismeAgrement: varchar("organismeAgrement", { length: 255 }), // Ex: SEMAC, ONSSA
  
  // Spécialités (types d'analyses)
  specialites: json("specialites").notNull(), // ["microbiologie", "chimie", "toxicologie", etc.]
  typesAnalyses: json("typesAnalyses"), // Liste détaillée des analyses proposées
  
  // Capacité et délais
  capaciteJournaliere: int("capaciteJournaliere").default(50), // Nombre d'échantillons/jour
  delaiMoyenJours: int("delaiMoyenJours").default(5), // Délai moyen en jours
  delaiUrgenceJours: int("delaiUrgenceJours").default(2), // Délai en urgence
  
  // Tarification
  tarifBase: decimal("tarifBase", { precision: 10, scale: 2 }), // Tarif de base en MAD
  tarifUrgence: decimal("tarifUrgence", { precision: 10, scale: 2 }), // Supplément urgence
  grilleTarifaire: json("grilleTarifaire"), // Tarifs par type d'analyse
  
  // Performance
  tauxConformite: decimal("tauxConformite", { precision: 5, scale: 2 }).default("95.00"), // %
  nombreAnalysesMois: int("nombreAnalysesMois").default(0),
  noteQualite: decimal("noteQualite", { precision: 3, scale: 1 }).default("4.0"), // Note sur 5
  
  // Charge actuelle
  chargeActuelle: int("chargeActuelle").default(0), // Échantillons en cours
  disponible: boolean("disponible").default(true).notNull(),
  
  // Statut
  actif: boolean("actif").default(true).notNull(),
  
  // Métadonnées
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type LaboratoireAgree = typeof laboratoiresAgrees.$inferSelect;
export type InsertLaboratoireAgree = typeof laboratoiresAgrees.$inferInsert;

// ============================================================================
// AFFECTATIONS LABORATOIRES
// ============================================================================

export const affectationsLaboratoires = mysqlTable("affectations_laboratoires", {
  id: int("id").autoincrement().primaryKey(),
  
  // Références
  dumId: int("dumId").notNull(),
  controleAnalyseId: int("controleAnalyseId"),
  laboratoireId: int("laboratoireId").notNull(),
  
  // Mode d'affectation
  modeAffectation: mysqlEnum("modeAffectation", [
    "automatique",
    "manuel",
    "urgence",
    "specialisation"
  ]).default("automatique").notNull(),
  
  // Critères d'affectation (pour traçabilité)
  criteresAffectation: json("criteresAffectation"), // Pourquoi ce labo a été choisi
  
  // Échantillon
  numeroEchantillon: varchar("numeroEchantillon", { length: 100 }),
  typeAnalyse: varchar("typeAnalyse", { length: 255 }),
  urgence: boolean("urgence").default(false).notNull(),
  
  // Dates
  dateAffectation: timestamp("dateAffectation").defaultNow().notNull(),
  dateEnvoiEchantillon: timestamp("dateEnvoiEchantillon"),
  dateReceptionLabo: timestamp("dateReceptionLabo"),
  dateDebutAnalyse: timestamp("dateDebutAnalyse"),
  dateFinPrevue: timestamp("dateFinPrevue"),
  dateResultat: timestamp("dateResultat"),
  
  // Statut
  statut: mysqlEnum("statut", [
    "affecte",
    "echantillon_envoye",
    "recu_labo",
    "analyse_en_cours",
    "resultat_disponible",
    "termine",
    "annule"
  ]).default("affecte").notNull(),
  
  // Résultat
  resultat: mysqlEnum("resultat", ["conforme", "non_conforme"]),
  rapportUrl: varchar("rapportUrl", { length: 500 }),
  observations: text("observations"),
  
  // Coût
  coutAnalyse: decimal("coutAnalyse", { precision: 10, scale: 2 }),
  
  // Métadonnées
  affectePar: int("affectePar"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type AffectationLaboratoire = typeof affectationsLaboratoires.$inferSelect;
export type InsertAffectationLaboratoire = typeof affectationsLaboratoires.$inferInsert;

// ============================================================================
// CONTRÔLEURS (DÉTAILS ÉTENDUS)
// ============================================================================

export const controleurs = mysqlTable("controleurs", {
  id: int("id").autoincrement().primaryKey(),
  
  // Lien avec utilisateur
  userId: int("userId").notNull().unique(),
  
  // Informations professionnelles
  matricule: varchar("matricule", { length: 50 }).notNull().unique(),
  grade: varchar("grade", { length: 100 }),
  dateRecrutement: date("dateRecrutement"),
  
  // Affectation
  organismeId: int("organismeId").notNull(),
  bureauDouane: varchar("bureauDouane", { length: 100 }),
  zone: varchar("zone", { length: 100 }),
  
  // Compétences
  specialisations: json("specialisations"), // Codes SH ou types de produits
  certifications: json("certifications"), // Certifications obtenues
  
  // Charge de travail
  chargeActuelle: int("chargeActuelle").default(0).notNull(), // DUM en cours
  chargeMaximale: int("chargeMaximale").default(20).notNull(), // Capacité max
  
  // Statistiques de performance
  nombreControlesTotal: int("nombreControlesTotal").default(0).notNull(),
  nombreControlesMois: int("nombreControlesMois").default(0).notNull(),
  tauxConformite: decimal("tauxConformite", { precision: 5, scale: 2 }).default("0.00"),
  delaiMoyenTraitement: int("delaiMoyenTraitement").default(0), // En heures
  notePerformance: decimal("notePerformance", { precision: 3, scale: 1 }).default("0.0"), // Sur 5
  
  // Disponibilité
  disponible: boolean("disponible").default(true).notNull(),
  motifIndisponibilite: varchar("motifIndisponibilite", { length: 255 }),
  dateRetour: date("dateRetour"),
  
  // Statut
  actif: boolean("actif").default(true).notNull(),
  
  // Métadonnées
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Controleur = typeof controleurs.$inferSelect;
export type InsertControleur = typeof controleurs.$inferInsert;

// ============================================================================
// STATISTIQUES CONTRÔLEURS (HISTORIQUE MENSUEL)
// ============================================================================

export const statistiquesControleurs = mysqlTable("statistiques_controleurs", {
  id: int("id").autoincrement().primaryKey(),
  
  controleurId: int("controleurId").notNull(),
  mois: int("mois").notNull(), // 1-12
  annee: int("annee").notNull(),
  
  // Volumes
  nombreControlesDocumentaires: int("nombreControlesDocumentaires").default(0).notNull(),
  nombreControlesPhysiques: int("nombreControlesPhysiques").default(0).notNull(),
  nombrePrelevements: int("nombrePrelevements").default(0).notNull(),
  nombreMisesEnConformite: int("nombreMisesEnConformite").default(0).notNull(),
  
  // Résultats
  nombreConformes: int("nombreConformes").default(0).notNull(),
  nombreNonConformes: int("nombreNonConformes").default(0).notNull(),
  
  // Performance
  delaiMoyenTraitement: int("delaiMoyenTraitement").default(0), // En heures
  tauxConformite: decimal("tauxConformite", { precision: 5, scale: 2 }).default("0.00"),
  
  // Métadonnées
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type StatistiquesControleur = typeof statistiquesControleurs.$inferSelect;
export type InsertStatistiquesControleur = typeof statistiquesControleurs.$inferInsert;

// ============================================================================
// COMMUNICATIONS PORTNET
// ============================================================================

export const communicationsPortnet = mysqlTable("communications_portnet", {
  id: int("id").autoincrement().primaryKey(),
  
  // Référence DUM
  dumId: int("dumId").notNull(),
  numeroDUM: varchar("numeroDUM", { length: 100 }).notNull(),
  
  // Type de communication
  type: mysqlEnum("type", [
    "reception_dum",
    "demande_documents",
    "resultat_controle",
    "mainlevee",
    "blocage",
    "notification"
  ]).notNull(),
  
  // Direction
  direction: mysqlEnum("direction", ["entrant", "sortant"]).notNull(),
  
  // Contenu
  contenu: json("contenu").notNull(), // Données échangées
  
  // Statut
  statut: mysqlEnum("statut", [
    "en_attente",
    "envoye",
    "recu",
    "confirme",
    "erreur"
  ]).default("en_attente").notNull(),
  
  // Réponse PortNet
  referencePortnet: varchar("referencePortnet", { length: 100 }),
  reponsePortnet: json("reponsePortnet"),
  codeRetour: varchar("codeRetour", { length: 20 }),
  messageRetour: text("messageRetour"),
  
  // Dates
  dateEnvoi: timestamp("dateEnvoi"),
  dateReponse: timestamp("dateReponse"),
  
  // Métadonnées
  envoyePar: int("envoyePar"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type CommunicationPortnet = typeof communicationsPortnet.$inferSelect;
export type InsertCommunicationPortnet = typeof communicationsPortnet.$inferInsert;
