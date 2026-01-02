import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import { eq, desc, and, or, sql, count, asc } from "drizzle-orm";
import * as schema from "../drizzle/schema";

const connection = mysql.createPool(process.env.DATABASE_URL!);
export const db = drizzle(connection, { schema, mode: "default" });

// ============================================================================
// HELPERS ORGANISMES
// ============================================================================

export async function getOrganismes() {
  return db.select().from(schema.organismes).orderBy(schema.organismes.nom);
}

export async function getOrganismeById(id: number) {
  const results = await db.select().from(schema.organismes).where(eq(schema.organismes.id, id));
  return results[0];
}

export async function getOrganismesActifs() {
  return db.select().from(schema.organismes)
    .where(eq(schema.organismes.actif, true))
    .orderBy(schema.organismes.nom);
}

export async function createOrganisme(data: schema.InsertOrganisme) {
  const result = await db.insert(schema.organismes).values(data);
  return result[0].insertId;
}

export async function updateOrganisme(id: number, data: Partial<schema.InsertOrganisme>) {
  await db.update(schema.organismes).set(data).where(eq(schema.organismes.id, id));
}

export async function updateChargeOrganisme(id: number, increment: number) {
  await db.update(schema.organismes)
    .set({ chargeActuelle: sql`${schema.organismes.chargeActuelle} + ${increment}` })
    .where(eq(schema.organismes.id, id));
}

// ============================================================================
// HELPERS DUM
// ============================================================================

export async function getDUMs(filters?: {
  statut?: string;
  organismeId?: number;
  controleurId?: number;
  prioritaire?: boolean;
  limit?: number;
  offset?: number;
}) {
  let query = db.select().from(schema.dums);
  
  const conditions = [];
  if (filters?.statut) conditions.push(eq(schema.dums.statut, filters.statut as any));
  if (filters?.organismeId) conditions.push(eq(schema.dums.organismeId, filters.organismeId));
  if (filters?.controleurId) conditions.push(eq(schema.dums.controleurId, filters.controleurId));
  if (filters?.prioritaire !== undefined) conditions.push(eq(schema.dums.prioritaire, filters.prioritaire));
  
  if (conditions.length > 0) {
    query = query.where(and(...conditions)) as any;
  }
  
  query = query.orderBy(desc(schema.dums.prioritaire), desc(schema.dums.dateReception)) as any;
  
  if (filters?.limit) {
    query = query.limit(filters.limit) as any;
  }
  if (filters?.offset) {
    query = query.offset(filters.offset) as any;
  }
  
  return query;
}

export async function getDUMsWithCount(filters?: {
  statut?: string;
  organismeId?: number;
  controleurId?: number;
  prioritaire?: boolean;
  search?: string;
  page?: number;
  pageSize?: number;
}) {
  const page = filters?.page || 1;
  const pageSize = filters?.pageSize || 10;
  const offset = (page - 1) * pageSize;
  
  const conditions = [];
  if (filters?.statut) conditions.push(eq(schema.dums.statut, filters.statut as any));
  if (filters?.organismeId) conditions.push(eq(schema.dums.organismeId, filters.organismeId));
  if (filters?.controleurId) conditions.push(eq(schema.dums.controleurId, filters.controleurId));
  if (filters?.prioritaire !== undefined) conditions.push(eq(schema.dums.prioritaire, filters.prioritaire));
  if (filters?.search) {
    conditions.push(
      or(
        sql`${schema.dums.numeroDUM} LIKE ${`%${filters.search}%`}`,
        sql`${schema.dums.importateurNom} LIKE ${`%${filters.search}%`}`,
        sql`${schema.dums.importateurICE} LIKE ${`%${filters.search}%`}`,
        sql`${schema.dums.descriptionMarchandise} LIKE ${`%${filters.search}%`}`
      ) as any
    );
  }
  
  // Compter le total
  let countQuery = db.select({ count: count() }).from(schema.dums);
  if (conditions.length > 0) {
    countQuery = countQuery.where(and(...conditions)) as any;
  }
  const countResult = await countQuery;
  const total = countResult[0]?.count || 0;
  
  // Récupérer les données paginées
  let dataQuery = db.select().from(schema.dums);
  if (conditions.length > 0) {
    dataQuery = dataQuery.where(and(...conditions)) as any;
  }
  dataQuery = dataQuery.orderBy(desc(schema.dums.prioritaire), desc(schema.dums.dateReception)) as any;
  dataQuery = dataQuery.limit(pageSize).offset(offset) as any;
  
  const data = await dataQuery;
  
  return {
    data,
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
    }
  };
}

export async function getDUMById(id: number) {
  const results = await db.select().from(schema.dums).where(eq(schema.dums.id, id));
  return results[0];
}

export async function getDUMByNumero(numeroDUM: string) {
  const results = await db.select().from(schema.dums).where(eq(schema.dums.numeroDUM, numeroDUM));
  return results[0];
}

export async function createDUM(data: schema.InsertDUM) {
  const result = await db.insert(schema.dums).values(data);
  return result[0].insertId;
}

export async function updateDUM(id: number, data: Partial<schema.InsertDUM>) {
  await db.update(schema.dums).set(data).where(eq(schema.dums.id, id));
}

export async function affecterDUM(dumId: number, organismeId: number, modeAffectation: string) {
  await db.update(schema.dums).set({
    organismeId,
    dateAffectation: new Date(),
    modeAffectation: modeAffectation as any,
    statut: "affectee"
  }).where(eq(schema.dums.id, dumId));
  
  // Incrémenter la charge de l'organisme
  await updateChargeOrganisme(organismeId, 1);
}

export async function assignerControleur(dumId: number, controleurId: number) {
  await db.update(schema.dums).set({
    controleurId,
    dateAssignation: new Date()
  }).where(eq(schema.dums.id, dumId));
}

// ============================================================================
// HELPERS CONTRÔLES DOCUMENTAIRES
// ============================================================================

export async function getControlesDocumentaires(dumId?: number) {
  if (dumId) {
    return db.select().from(schema.controlesDocumentaires)
      .where(eq(schema.controlesDocumentaires.dumId, dumId))
      .orderBy(desc(schema.controlesDocumentaires.dateDebut));
  }
  return db.select().from(schema.controlesDocumentaires)
    .orderBy(desc(schema.controlesDocumentaires.dateDebut));
}

export async function getControleDocumentaireById(id: number) {
  const results = await db.select().from(schema.controlesDocumentaires)
    .where(eq(schema.controlesDocumentaires.id, id));
  return results[0];
}

export async function createControleDocumentaire(data: schema.InsertControleDocumentaire) {
  const result = await db.insert(schema.controlesDocumentaires).values(data);
  return result[0].insertId;
}

export async function updateControleDocumentaire(id: number, data: Partial<schema.InsertControleDocumentaire>) {
  await db.update(schema.controlesDocumentaires).set(data)
    .where(eq(schema.controlesDocumentaires.id, id));
}

// ============================================================================
// HELPERS CONTRÔLES PHYSIQUES
// ============================================================================

export async function getControlesPhysiques(dumId?: number) {
  if (dumId) {
    return db.select().from(schema.controlesPhysiques)
      .where(eq(schema.controlesPhysiques.dumId, dumId))
      .orderBy(desc(schema.controlesPhysiques.datePlanifiee));
  }
  return db.select().from(schema.controlesPhysiques)
    .orderBy(desc(schema.controlesPhysiques.datePlanifiee));
}

export async function getControlePhysiqueById(id: number) {
  const results = await db.select().from(schema.controlesPhysiques)
    .where(eq(schema.controlesPhysiques.id, id));
  return results[0];
}

export async function createControlePhysique(data: schema.InsertControlePhysique) {
  const result = await db.insert(schema.controlesPhysiques).values(data);
  return result[0].insertId;
}

export async function updateControlePhysique(id: number, data: Partial<schema.InsertControlePhysique>) {
  await db.update(schema.controlesPhysiques).set(data)
    .where(eq(schema.controlesPhysiques.id, id));
}

// ============================================================================
// HELPERS CONTRÔLES D'ANALYSE
// ============================================================================

export async function getControlesAnalyse(dumId?: number) {
  if (dumId) {
    return db.select().from(schema.controlesAnalyse)
      .where(eq(schema.controlesAnalyse.dumId, dumId))
      .orderBy(desc(schema.controlesAnalyse.dateEnvoi));
  }
  return db.select().from(schema.controlesAnalyse)
    .orderBy(desc(schema.controlesAnalyse.dateEnvoi));
}

export async function getControleAnalyseById(id: number) {
  const results = await db.select().from(schema.controlesAnalyse)
    .where(eq(schema.controlesAnalyse.id, id));
  return results[0];
}

export async function createControleAnalyse(data: schema.InsertControleAnalyse) {
  const result = await db.insert(schema.controlesAnalyse).values(data);
  return result[0].insertId;
}

export async function updateControleAnalyse(id: number, data: Partial<schema.InsertControleAnalyse>) {
  await db.update(schema.controlesAnalyse).set(data)
    .where(eq(schema.controlesAnalyse.id, id));
}

// ============================================================================
// HELPERS MISE EN CONFORMITÉ
// ============================================================================

export async function getMisesEnConformite(dumId?: number) {
  if (dumId) {
    return db.select().from(schema.misesEnConformite)
      .where(eq(schema.misesEnConformite.dumId, dumId))
      .orderBy(desc(schema.misesEnConformite.createdAt));
  }
  return db.select().from(schema.misesEnConformite)
    .orderBy(desc(schema.misesEnConformite.createdAt));
}

export async function getMiseEnConformiteById(id: number) {
  const results = await db.select().from(schema.misesEnConformite)
    .where(eq(schema.misesEnConformite.id, id));
  return results[0];
}

export async function createMiseEnConformite(data: schema.InsertMiseEnConformite) {
  const result = await db.insert(schema.misesEnConformite).values(data);
  return result[0].insertId;
}

export async function updateMiseEnConformite(id: number, data: Partial<schema.InsertMiseEnConformite>) {
  await db.update(schema.misesEnConformite).set(data)
    .where(eq(schema.misesEnConformite.id, id));
}

// ============================================================================
// HELPERS HISTORIQUE
// ============================================================================

export async function createHistoriqueAction(data: schema.InsertHistoriqueAction) {
  await db.insert(schema.historiqueActions).values(data);
}

export async function getHistoriqueDUM(dumId: number) {
  return db.select().from(schema.historiqueActions)
    .where(eq(schema.historiqueActions.dumId, dumId))
    .orderBy(desc(schema.historiqueActions.createdAt));
}

// ============================================================================
// HELPERS RÈGLES MÉTIER
// ============================================================================

// Fonctions de règles métier déplacées vers la section dédiée avec support des environnements (voir plus bas)

// ============================================================================
// HELPERS NOTIFICATIONS
// ============================================================================

export async function createNotification(data: schema.InsertNotification) {
  await db.insert(schema.notifications).values(data);
}

export async function getNotifications(userId: number, nonLuesOnly = false) {
  let query = db.select().from(schema.notifications)
    .where(eq(schema.notifications.userId, userId));
  
  if (nonLuesOnly) {
    return db.select().from(schema.notifications)
      .where(and(
        eq(schema.notifications.userId, userId),
        eq(schema.notifications.lue, false)
      ))
      .orderBy(desc(schema.notifications.createdAt));
  }
  
  return query.orderBy(desc(schema.notifications.createdAt));
}

export async function marquerNotificationLue(id: number) {
  await db.update(schema.notifications).set({ lue: true })
    .where(eq(schema.notifications.id, id));
}

export async function marquerToutesNotificationsLues(userId: number) {
  await db.update(schema.notifications).set({ lue: true })
    .where(eq(schema.notifications.userId, userId));
}

export async function supprimerNotification(id: number) {
  await db.delete(schema.notifications)
    .where(eq(schema.notifications.id, id));
}

export async function countNotificationsNonLues(userId: number): Promise<number> {
  const result = await db.select({ count: count() })
    .from(schema.notifications)
    .where(and(
      eq(schema.notifications.userId, userId),
      eq(schema.notifications.lue, false)
    ));
  return result[0]?.count || 0;
}

// ============================================================================
// STATISTIQUES ET TABLEAUX DE BORD
// ============================================================================

export async function getStatistiquesDUM() {
  const total = await db.select({ count: count() }).from(schema.dums);
  const enAttente = await db.select({ count: count() }).from(schema.dums)
    .where(eq(schema.dums.statut, "en_attente"));
  const affectees = await db.select({ count: count() }).from(schema.dums)
    .where(eq(schema.dums.statut, "affectee"));
  const conformes = await db.select({ count: count() }).from(schema.dums)
    .where(eq(schema.dums.statut, "conforme"));
  const nonConformes = await db.select({ count: count() }).from(schema.dums)
    .where(eq(schema.dums.statut, "non_conforme"));
  
  return {
    total: total[0].count,
    enAttente: enAttente[0].count,
    affectees: affectees[0].count,
    conformes: conformes[0].count,
    nonConformes: nonConformes[0].count
  };
}

export async function getStatistiquesOrganismes() {
  return db.select({
    id: schema.organismes.id,
    nom: schema.organismes.nom,
    type: schema.organismes.type,
    chargeActuelle: schema.organismes.chargeActuelle
  }).from(schema.organismes)
    .where(eq(schema.organismes.actif, true))
    .orderBy(desc(schema.organismes.chargeActuelle));
}

export async function getDUMsRecentes(limit = 10) {
  return db.select().from(schema.dums)
    .orderBy(desc(schema.dums.dateReception))
    .limit(limit);
}

// ============================================================================
// HELPERS UTILISATEURS (pour l'authentification)
// ============================================================================

export async function getUserByOpenId(openId: string) {
  const results = await db.select().from(schema.users).where(eq(schema.users.openId, openId));
  return results[0];
}

export async function upsertUser(data: {
  openId: string;
  name?: string | null;
  email?: string | null;
  loginMethod?: string | null;
  lastSignedIn?: Date;
}) {
  const existing = await getUserByOpenId(data.openId);
  
  if (existing) {
    await db.update(schema.users)
      .set({
        ...data,
        updatedAt: new Date()
      })
      .where(eq(schema.users.openId, data.openId));
    return existing.id;
  } else {
    const result = await db.insert(schema.users).values({
      ...data,
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: data.lastSignedIn || new Date()
    } as any);
    return result[0].insertId;
  }
}

// ============================================================================
// HELPERS MESSAGES
// ============================================================================

export async function getMessages(filters?: {
  dumId?: number;
  expediteurId?: number;
  destinataireId?: number;
  organismeId?: number;
  lu?: boolean;
}) {
  const conditions = [];
  if (filters?.dumId) conditions.push(eq(schema.messages.dumId, filters.dumId));
  if (filters?.expediteurId) conditions.push(eq(schema.messages.expediteurId, filters.expediteurId));
  if (filters?.destinataireId) conditions.push(eq(schema.messages.destinataireId, filters.destinataireId));
  if (filters?.organismeId) conditions.push(eq(schema.messages.organismeId, filters.organismeId));
  if (filters?.lu !== undefined) conditions.push(eq(schema.messages.lu, filters.lu));
  
  let query = db.select().from(schema.messages);
  if (conditions.length > 0) {
    query = query.where(and(...conditions)) as any;
  }
  
  return query.orderBy(desc(schema.messages.dateEnvoi));
}

export async function getMessageById(id: number) {
  const results = await db.select().from(schema.messages).where(eq(schema.messages.id, id));
  return results[0];
}

export async function getMessagesByDUM(dumId: number) {
  return db.select().from(schema.messages)
    .where(eq(schema.messages.dumId, dumId))
    .orderBy(desc(schema.messages.dateEnvoi));
}

export async function getMessagesNonLus(userId: number) {
  return db.select().from(schema.messages)
    .where(and(
      eq(schema.messages.destinataireId, userId),
      eq(schema.messages.lu, false)
    ))
    .orderBy(desc(schema.messages.dateEnvoi));
}

export async function countMessagesNonLus(userId: number): Promise<number> {
  const result = await db.select({ count: count() }).from(schema.messages)
    .where(and(
      eq(schema.messages.destinataireId, userId),
      eq(schema.messages.lu, false)
    ));
  return result[0]?.count || 0;
}

export async function createMessage(data: schema.InsertMessage) {
  const result = await db.insert(schema.messages).values(data);
  return result[0].insertId;
}

export async function marquerMessageLu(id: number) {
  await db.update(schema.messages)
    .set({ lu: true, dateLecture: new Date() })
    .where(eq(schema.messages.id, id));
}

export async function marquerMessagesLus(messageIds: number[]) {
  for (const id of messageIds) {
    await marquerMessageLu(id);
  }
}

// ============================================================================
// HELPERS DEMANDES DE DOCUMENTS
// ============================================================================

export async function getDemandesDocuments(filters?: {
  dumId?: number;
  organismeId?: number;
  controleurId?: number;
  statut?: string;
}) {
  const conditions = [];
  if (filters?.dumId) conditions.push(eq(schema.demandesDocuments.dumId, filters.dumId));
  if (filters?.organismeId) conditions.push(eq(schema.demandesDocuments.organismeId, filters.organismeId));
  if (filters?.controleurId) conditions.push(eq(schema.demandesDocuments.controleurId, filters.controleurId));
  if (filters?.statut) conditions.push(eq(schema.demandesDocuments.statut, filters.statut as any));
  
  let query = db.select().from(schema.demandesDocuments);
  if (conditions.length > 0) {
    query = query.where(and(...conditions)) as any;
  }
  
  return query.orderBy(desc(schema.demandesDocuments.createdAt));
}

export async function getDemandeDocumentById(id: number) {
  const results = await db.select().from(schema.demandesDocuments).where(eq(schema.demandesDocuments.id, id));
  return results[0];
}

export async function getDemandesDocumentsByDUM(dumId: number) {
  return db.select().from(schema.demandesDocuments)
    .where(eq(schema.demandesDocuments.dumId, dumId))
    .orderBy(desc(schema.demandesDocuments.createdAt));
}

export async function getDemandesDocumentsEnAttente(dumId?: number) {
  const conditions = [eq(schema.demandesDocuments.statut, "en_attente")];
  if (dumId) conditions.push(eq(schema.demandesDocuments.dumId, dumId));
  
  return db.select().from(schema.demandesDocuments)
    .where(and(...conditions))
    .orderBy(desc(schema.demandesDocuments.createdAt));
}

export async function createDemandeDocument(data: schema.InsertDemandeDocument) {
  const result = await db.insert(schema.demandesDocuments).values(data);
  return result[0].insertId;
}

export async function updateDemandeDocument(id: number, data: Partial<schema.InsertDemandeDocument>) {
  await db.update(schema.demandesDocuments).set(data).where(eq(schema.demandesDocuments.id, id));
}

export async function repondreDemandeDocument(id: number, documentUrl: string) {
  await db.update(schema.demandesDocuments)
    .set({
      documentUrl,
      dateReception: new Date(),
      statut: "recu"
    })
    .where(eq(schema.demandesDocuments.id, id));
}

export async function validerDemandeDocument(id: number, commentaire?: string) {
  await db.update(schema.demandesDocuments)
    .set({
      statut: "valide",
      commentaireValidation: commentaire
    })
    .where(eq(schema.demandesDocuments.id, id));
}

export async function rejeterDemandeDocument(id: number, motif: string) {
  await db.update(schema.demandesDocuments)
    .set({
      statut: "rejete",
      commentaireValidation: motif
    })
    .where(eq(schema.demandesDocuments.id, id));
}

// ============================================================================
// HELPERS IMPORTATEURS
// ============================================================================

export async function getImportateurByICE(ice: string) {
  const results = await db.select().from(schema.importateurs).where(eq(schema.importateurs.ice, ice));
  return results[0];
}

export async function getImportateurById(id: number) {
  const results = await db.select().from(schema.importateurs).where(eq(schema.importateurs.id, id));
  return results[0];
}

export async function createImportateur(data: schema.InsertImportateur) {
  const result = await db.insert(schema.importateurs).values(data);
  return result[0].insertId;
}

export async function updateImportateur(id: number, data: Partial<schema.InsertImportateur>) {
  await db.update(schema.importateurs).set(data).where(eq(schema.importateurs.id, id));
}

export async function updateImportateurLastLogin(id: number) {
  await db.update(schema.importateurs)
    .set({ lastLogin: new Date() })
    .where(eq(schema.importateurs.id, id));
}

export async function getDUMsByImportateurICE(ice: string) {
  return db.select().from(schema.dums)
    .where(eq(schema.dums.importateurICE, ice))
    .orderBy(desc(schema.dums.dateReception));
}

export async function getImportateurs() {
  return db.select().from(schema.importateurs).orderBy(schema.importateurs.raisonSociale);
}

// ============================================================================
// HELPERS HISTORIQUE DES VALIDATIONS
// ============================================================================

export interface ValidationErrorData {
  code: string;
  field: string;
  message: string;
  suggestion?: string;
}

export interface ValidationHistoryData {
  source: "manuel" | "portnet" | "csv_import";
  donneesSubmises: Record<string, any>;
  erreurs: ValidationErrorData[];
  userId?: number;
  userType?: "agent" | "importateur" | "anonyme";
  ipAddress?: string;
  userAgent?: string;
}

export async function createValidationHistory(data: ValidationHistoryData) {
  // Analyser les catégories d'erreurs
  const erreursICE = data.erreurs.some(e => e.code?.startsWith("ICE_") || e.field === "ice");
  const erreursCodeSH = data.erreurs.some(e => e.code?.startsWith("SH_") || e.field === "codeSh");
  const erreursPays = data.erreurs.some(e => e.code?.startsWith("PAYS_") || e.field?.includes("pays"));
  const erreursValeur = data.erreurs.some(e => e.code?.startsWith("VALEUR_") || e.field?.includes("valeur"));
  const erreursPoids = data.erreurs.some(e => e.code?.startsWith("POIDS_") || e.field === "poids");
  const erreursDate = data.erreurs.some(e => e.code?.startsWith("DATE_") || e.field?.includes("date"));
  const erreursIncoterm = data.erreurs.some(e => e.code?.startsWith("INCOTERM_") || e.field === "incoterm");
  const erreursAutre = data.erreurs.some(e => 
    !erreursICE && !erreursCodeSH && !erreursPays && !erreursValeur && 
    !erreursPoids && !erreursDate && !erreursIncoterm
  );

  const result = await db.insert(schema.validationHistory).values({
    source: data.source,
    donneesSubmises: data.donneesSubmises,
    erreurs: data.erreurs,
    nombreErreurs: data.erreurs.length,
    erreursICE,
    erreursCodeSH,
    erreursPays,
    erreursValeur,
    erreursPoids,
    erreursDate,
    erreursIncoterm,
    erreursAutre,
    userId: data.userId,
    userType: data.userType || "anonyme",
    ipAddress: data.ipAddress,
    userAgent: data.userAgent,
  });
  return result[0].insertId;
}

export async function getValidationHistory(filters?: {
  source?: string;
  userId?: number;
  dateDebut?: Date;
  dateFin?: Date;
  limit?: number;
  offset?: number;
}) {
  const conditions = [];
  if (filters?.source) conditions.push(eq(schema.validationHistory.source, filters.source as any));
  if (filters?.userId) conditions.push(eq(schema.validationHistory.userId, filters.userId));
  if (filters?.dateDebut) conditions.push(sql`${schema.validationHistory.createdAt} >= ${filters.dateDebut}`);
  if (filters?.dateFin) conditions.push(sql`${schema.validationHistory.createdAt} <= ${filters.dateFin}`);

  let query = db.select().from(schema.validationHistory);
  if (conditions.length > 0) {
    query = query.where(and(...conditions)) as any;
  }

  query = query.orderBy(desc(schema.validationHistory.createdAt)) as any;

  if (filters?.limit) {
    query = query.limit(filters.limit) as any;
  }
  if (filters?.offset) {
    query = query.offset(filters.offset) as any;
  }

  return query;
}

export async function getValidationHistoryStats(dateDebut?: Date, dateFin?: Date) {
  const conditions = [];
  if (dateDebut) conditions.push(sql`${schema.validationHistory.createdAt} >= ${dateDebut}`);
  if (dateFin) conditions.push(sql`${schema.validationHistory.createdAt} <= ${dateFin}`);

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  // Statistiques générales
  const [totalResult] = await db.select({
    total: count(),
    totalErreurs: sql<number>`SUM(${schema.validationHistory.nombreErreurs})`,
  }).from(schema.validationHistory).where(whereClause);

  // Statistiques par source
  const parSource = await db.select({
    source: schema.validationHistory.source,
    count: count(),
  }).from(schema.validationHistory)
    .where(whereClause)
    .groupBy(schema.validationHistory.source);

  // Statistiques par catégorie d'erreur
  const [categoriesResult] = await db.select({
    erreursICE: sql<number>`SUM(CASE WHEN ${schema.validationHistory.erreursICE} = 1 THEN 1 ELSE 0 END)`,
    erreursCodeSH: sql<number>`SUM(CASE WHEN ${schema.validationHistory.erreursCodeSH} = 1 THEN 1 ELSE 0 END)`,
    erreursPays: sql<number>`SUM(CASE WHEN ${schema.validationHistory.erreursPays} = 1 THEN 1 ELSE 0 END)`,
    erreursValeur: sql<number>`SUM(CASE WHEN ${schema.validationHistory.erreursValeur} = 1 THEN 1 ELSE 0 END)`,
    erreursPoids: sql<number>`SUM(CASE WHEN ${schema.validationHistory.erreursPoids} = 1 THEN 1 ELSE 0 END)`,
    erreursDate: sql<number>`SUM(CASE WHEN ${schema.validationHistory.erreursDate} = 1 THEN 1 ELSE 0 END)`,
    erreursIncoterm: sql<number>`SUM(CASE WHEN ${schema.validationHistory.erreursIncoterm} = 1 THEN 1 ELSE 0 END)`,
    erreursAutre: sql<number>`SUM(CASE WHEN ${schema.validationHistory.erreursAutre} = 1 THEN 1 ELSE 0 END)`,
  }).from(schema.validationHistory).where(whereClause);

  // Évolution par jour (7 derniers jours) - utiliser une requête SQL brute
  let evolutionParJour: { date: string; count: number }[] = [];
  try {
    const [rows] = await connection.execute(
      `SELECT DATE(createdAt) as date, COUNT(*) as count 
       FROM validation_history 
       GROUP BY DATE(createdAt) 
       ORDER BY DATE(createdAt) DESC 
       LIMIT 7`
    );
    evolutionParJour = (rows as any[]).map(row => ({
      date: row.date ? row.date.toISOString().split('T')[0] : '',
      count: Number(row.count)
    })).reverse();
  } catch (e) {
    // En cas d'erreur, retourner un tableau vide
    evolutionParJour = [];
  }

  return {
    total: totalResult?.total || 0,
    totalErreurs: Number(totalResult?.totalErreurs) || 0,
    moyenneErreursParTentative: totalResult?.total ? Math.round((totalResult?.totalErreurs || 0) / totalResult.total * 100) / 100 : 0,
    parSource: parSource.reduce((acc, item) => {
      acc[item.source] = item.count;
      return acc;
    }, {} as Record<string, number>),
    parCategorie: {
      ICE: categoriesResult?.erreursICE || 0,
      CodeSH: categoriesResult?.erreursCodeSH || 0,
      Pays: categoriesResult?.erreursPays || 0,
      Valeur: categoriesResult?.erreursValeur || 0,
      Poids: categoriesResult?.erreursPoids || 0,
      Date: categoriesResult?.erreursDate || 0,
      Incoterm: categoriesResult?.erreursIncoterm || 0,
      Autre: categoriesResult?.erreursAutre || 0,
    },
    evolutionParJour,
  };
}

export async function getErreursFrequentes(limit: number = 10) {
  // Récupérer les dernières validations pour analyser les erreurs fréquentes
  const recentValidations = await db.select({
    erreurs: schema.validationHistory.erreurs,
  }).from(schema.validationHistory)
    .orderBy(desc(schema.validationHistory.createdAt))
    .limit(100);

  // Compter les erreurs par code
  const erreurCounts: Record<string, { count: number; message: string; suggestion?: string }> = {};
  
  for (const validation of recentValidations) {
    const erreurs = validation.erreurs as ValidationErrorData[];
    if (Array.isArray(erreurs)) {
      for (const erreur of erreurs) {
        const key = erreur.code || erreur.field || "unknown";
        if (!erreurCounts[key]) {
          erreurCounts[key] = { count: 0, message: erreur.message, suggestion: erreur.suggestion };
        }
        erreurCounts[key].count++;
      }
    }
  }

  // Trier par fréquence et retourner les plus fréquentes
  return Object.entries(erreurCounts)
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, limit)
    .map(([code, data]) => ({
      code,
      count: data.count,
      message: data.message,
      suggestion: data.suggestion,
    }));
}

// ============================================================================
// HELPERS APPRENTISSAGE DES SAISIES UTILISATEUR
// ============================================================================

type FieldType = "code_sh" | "pays_origine" | "pays_provenance" | "pays_fournisseur" | "bureau_douane" | "incoterm";
type UserType = "agent" | "importateur";

export async function recordUserInput(
  userId: number,
  userType: UserType,
  fieldType: FieldType,
  fieldValue: string,
  context?: { codeSH?: string; pays?: string }
) {
  // Vérifier si une entrée existe déjà pour cet utilisateur et cette valeur
  const existing = await db.select()
    .from(schema.userInputHistory)
    .where(and(
      eq(schema.userInputHistory.userId, userId),
      eq(schema.userInputHistory.userType, userType),
      eq(schema.userInputHistory.fieldType, fieldType),
      eq(schema.userInputHistory.fieldValue, fieldValue)
    ))
    .limit(1);

  if (existing.length > 0) {
    // Mettre à jour le compteur et la date de dernière utilisation
    await db.update(schema.userInputHistory)
      .set({
        usageCount: sql`${schema.userInputHistory.usageCount} + 1`,
        lastUsedAt: new Date(),
        contextCodeSH: context?.codeSH || existing[0].contextCodeSH,
        contextPays: context?.pays || existing[0].contextPays,
      })
      .where(eq(schema.userInputHistory.id, existing[0].id));
  } else {
    // Créer une nouvelle entrée
    await db.insert(schema.userInputHistory).values({
      userId,
      userType,
      fieldType,
      fieldValue,
      contextCodeSH: context?.codeSH,
      contextPays: context?.pays,
      usageCount: 1,
      lastUsedAt: new Date(),
    });
  }
}

export async function getUserFrequentInputs(
  userId: number,
  userType: UserType,
  fieldType: FieldType,
  limit: number = 10,
  context?: { codeSH?: string; pays?: string }
) {
  // Construire les conditions de base
  const conditions = [
    eq(schema.userInputHistory.userId, userId),
    eq(schema.userInputHistory.userType, userType),
    eq(schema.userInputHistory.fieldType, fieldType),
  ];

  // Ajouter les conditions de contexte si fournies
  if (context?.codeSH) {
    conditions.push(
      or(
        eq(schema.userInputHistory.contextCodeSH, context.codeSH),
        sql`${schema.userInputHistory.contextCodeSH} IS NULL`
      )!
    );
  }
  if (context?.pays) {
    conditions.push(
      or(
        eq(schema.userInputHistory.contextPays, context.pays),
        sql`${schema.userInputHistory.contextPays} IS NULL`
      )!
    );
  }

  // Récupérer les entrées les plus fréquentes
  return db.select({
    fieldValue: schema.userInputHistory.fieldValue,
    usageCount: schema.userInputHistory.usageCount,
    lastUsedAt: schema.userInputHistory.lastUsedAt,
    contextCodeSH: schema.userInputHistory.contextCodeSH,
    contextPays: schema.userInputHistory.contextPays,
  })
    .from(schema.userInputHistory)
    .where(and(...conditions))
    .orderBy(desc(schema.userInputHistory.usageCount), desc(schema.userInputHistory.lastUsedAt))
    .limit(limit);
}

export async function getGlobalFrequentInputs(
  fieldType: FieldType,
  limit: number = 20
) {
  // Agrégation des saisies les plus fréquentes tous utilisateurs confondus
  const results = await db.select({
    fieldValue: schema.userInputHistory.fieldValue,
    totalUsage: sql<number>`SUM(${schema.userInputHistory.usageCount})`.as('totalUsage'),
    userCount: sql<number>`COUNT(DISTINCT ${schema.userInputHistory.userId})`.as('userCount'),
  })
    .from(schema.userInputHistory)
    .where(eq(schema.userInputHistory.fieldType, fieldType))
    .groupBy(schema.userInputHistory.fieldValue)
    .orderBy(desc(sql`totalUsage`))
    .limit(limit);

  return results.map(r => ({
    fieldValue: r.fieldValue,
    totalUsage: Number(r.totalUsage),
    userCount: Number(r.userCount),
  }));
}

// ============================================================================
// HELPERS VALIDATION CROISÉE CODE SH / PAYS
// ============================================================================

export async function getCrossValidationRules(filters?: {
  codeSH?: string;
  paysCode?: string;
  ruleType?: "interdit" | "restriction" | "surveillance" | "alerte";
  actif?: boolean;
}) {
  const conditions = [];

  if (filters?.actif !== undefined) {
    conditions.push(eq(schema.crossValidationRules.actif, filters.actif));
  } else {
    conditions.push(eq(schema.crossValidationRules.actif, true));
  }

  // Vérifier si le code SH correspond au pattern
  if (filters?.codeSH) {
    conditions.push(
      or(
        sql`${filters.codeSH} LIKE CONCAT(REPLACE(${schema.crossValidationRules.codeSHPattern}, '*', '%'))`,
        sql`${schema.crossValidationRules.codeSHPattern} IS NULL`
      )!
    );
  }

  // Vérifier si le pays correspond
  if (filters?.paysCode) {
    conditions.push(
      or(
        eq(schema.crossValidationRules.paysCode, filters.paysCode),
        sql`${schema.crossValidationRules.paysCode} IS NULL`
      )!
    );
  }

  if (filters?.ruleType) {
    conditions.push(eq(schema.crossValidationRules.ruleType, filters.ruleType));
  }

  // Vérifier les dates de validité
  const today = new Date().toISOString().split('T')[0];
  conditions.push(
    or(
      sql`${schema.crossValidationRules.dateDebut} IS NULL`,
      sql`${schema.crossValidationRules.dateDebut} <= ${today}`
    )!
  );
  conditions.push(
    or(
      sql`${schema.crossValidationRules.dateFin} IS NULL`,
      sql`${schema.crossValidationRules.dateFin} >= ${today}`
    )!
  );

  return db.select()
    .from(schema.crossValidationRules)
    .where(and(...conditions))
    .orderBy(
      asc(sql`FIELD(${schema.crossValidationRules.ruleType}, 'interdit', 'restriction', 'surveillance', 'alerte')`),
      desc(schema.crossValidationRules.createdAt)
    );
}

export async function checkCrossValidation(codeSH: string, paysCode: string) {
  // Récupérer toutes les règles applicables
  const rules = await getCrossValidationRules({
    codeSH,
    paysCode,
    actif: true,
  });

  // Filtrer les règles qui correspondent réellement
  const matchingRules = rules.filter(rule => {
    // Vérifier le pattern code SH
    if (rule.codeSHPattern) {
      const pattern = rule.codeSHPattern.replace(/\*/g, '');
      if (!codeSH.startsWith(pattern)) {
        return false;
      }
    }

    // Vérifier le pays
    if (rule.paysCode && rule.paysCode !== paysCode) {
      return false;
    }

    return true;
  });

  return {
    hasIssues: matchingRules.length > 0,
    rules: matchingRules.map(rule => ({
      id: rule.id,
      type: rule.ruleType,
      description: rule.description,
      motifReglementaire: rule.motifReglementaire,
    })),
    isBlocked: matchingRules.some(r => r.ruleType === 'interdit'),
    hasRestrictions: matchingRules.some(r => r.ruleType === 'restriction'),
    requiresSurveillance: matchingRules.some(r => r.ruleType === 'surveillance'),
    hasAlerts: matchingRules.some(r => r.ruleType === 'alerte'),
  };
}

export async function createCrossValidationRule(data: schema.InsertCrossValidationRule) {
  const result = await db.insert(schema.crossValidationRules).values(data);
  return result[0].insertId;
}

export async function updateCrossValidationRule(id: number, data: Partial<schema.InsertCrossValidationRule>) {
  await db.update(schema.crossValidationRules).set(data).where(eq(schema.crossValidationRules.id, id));
}

export async function deleteCrossValidationRule(id: number) {
  await db.update(schema.crossValidationRules)
    .set({ actif: false })
    .where(eq(schema.crossValidationRules.id, id));
}

// ============================================================================
// HELPERS NOMENCLATURE DOUANIÈRE
// ============================================================================

export async function searchNomenclature(query: string, limit: number = 20) {
  const normalizedQuery = query.trim();
  
  if (!normalizedQuery) {
    return [];
  }

  // Recherche par code ou par description
  const results = await db.select()
    .from(schema.nomenclatureDouaniere)
    .where(
      and(
        eq(schema.nomenclatureDouaniere.actif, true),
        or(
          sql`${schema.nomenclatureDouaniere.codeSH} LIKE ${normalizedQuery + '%'}`,
          sql`${schema.nomenclatureDouaniere.descriptionFr} LIKE ${'%' + normalizedQuery + '%'}`,
          sql`${schema.nomenclatureDouaniere.keywords} LIKE ${'%' + normalizedQuery + '%'}`
        )
      )
    )
    .orderBy(
      // Priorité aux correspondances exactes de code
      sql`CASE WHEN ${schema.nomenclatureDouaniere.codeSH} = ${normalizedQuery} THEN 0 
          WHEN ${schema.nomenclatureDouaniere.codeSH} LIKE ${normalizedQuery + '%'} THEN 1 
          ELSE 2 END`,
      asc(schema.nomenclatureDouaniere.codeSH)
    )
    .limit(limit);

  return results;
}

export async function getNomenclatureByCode(codeSH: string) {
  const results = await db.select()
    .from(schema.nomenclatureDouaniere)
    .where(eq(schema.nomenclatureDouaniere.codeSH, codeSH))
    .limit(1);
  return results[0];
}

export async function getNomenclatureHierarchy(codeSH: string) {
  // Récupérer le chapitre, la position et la sous-position
  const chapitre = codeSH.substring(0, 2);
  const position = codeSH.length >= 4 ? codeSH.substring(0, 4) : null;
  const sousPosition = codeSH.length >= 6 ? codeSH.substring(0, 6) : null;

  const hierarchy = await db.select()
    .from(schema.nomenclatureDouaniere)
    .where(
      or(
        eq(schema.nomenclatureDouaniere.codeSH, chapitre),
        position ? eq(schema.nomenclatureDouaniere.codeSH, position) : sql`1=0`,
        sousPosition ? eq(schema.nomenclatureDouaniere.codeSH, sousPosition) : sql`1=0`,
        eq(schema.nomenclatureDouaniere.codeSH, codeSH)
      )
    )
    .orderBy(asc(sql`LENGTH(${schema.nomenclatureDouaniere.codeSH})`));

  return hierarchy;
}

export async function createNomenclatureEntry(data: schema.InsertNomenclatureDouaniere) {
  const result = await db.insert(schema.nomenclatureDouaniere).values(data);
  return result[0].insertId;
}

export async function bulkInsertNomenclature(entries: schema.InsertNomenclatureDouaniere[]) {
  if (entries.length === 0) return 0;
  
  // Insérer par lots de 100
  const batchSize = 100;
  let inserted = 0;
  
  for (let i = 0; i < entries.length; i += batchSize) {
    const batch = entries.slice(i, i + batchSize);
    await db.insert(schema.nomenclatureDouaniere).values(batch);
    inserted += batch.length;
  }
  
  return inserted;
}

export async function getNomenclatureStats() {
  const [stats] = await db.select({
    total: count(),
    chapitres: sql<number>`COUNT(DISTINCT ${schema.nomenclatureDouaniere.chapitre})`,
    positions: sql<number>`COUNT(DISTINCT ${schema.nomenclatureDouaniere.position})`,
    sousPositions: sql<number>`COUNT(DISTINCT ${schema.nomenclatureDouaniere.sousPosition})`,
    avecControles: sql<number>`SUM(CASE WHEN ${schema.nomenclatureDouaniere.controlesSanitaires} = 1 
      OR ${schema.nomenclatureDouaniere.controlesPhytosanitaires} = 1 
      OR ${schema.nomenclatureDouaniere.controlesQualite} = 1 
      OR ${schema.nomenclatureDouaniere.controlesVeterinaires} = 1 THEN 1 ELSE 0 END)`,
  }).from(schema.nomenclatureDouaniere)
    .where(eq(schema.nomenclatureDouaniere.actif, true));

  return {
    total: stats.total,
    chapitres: Number(stats.chapitres),
    positions: Number(stats.positions),
    sousPositions: Number(stats.sousPositions),
    avecControles: Number(stats.avecControles),
  };
}


// ============================================================================
// HELPERS PORTNET IMPORTS
// ============================================================================

export async function getPortnetImports(filters?: {
  statut?: string;
  limit?: number;
  offset?: number;
}) {
  let query = db.select().from(schema.portnetImports);
  
  if (filters?.statut) {
    query = query.where(eq(schema.portnetImports.statut, filters.statut as any)) as any;
  }
  
  return query
    .orderBy(desc(schema.portnetImports.createdAt))
    .limit(filters?.limit || 50)
    .offset(filters?.offset || 0);
}

export async function getPortnetImportById(id: number) {
  const results = await db.select()
    .from(schema.portnetImports)
    .where(eq(schema.portnetImports.id, id));
  return results[0];
}

export async function getPortnetImportByReference(reference: string) {
  const results = await db.select()
    .from(schema.portnetImports)
    .where(eq(schema.portnetImports.referencePortnet, reference));
  return results[0];
}

export async function createPortnetImport(data: schema.InsertPortnetImport) {
  const result = await db.insert(schema.portnetImports).values(data);
  return result[0].insertId;
}

export async function updatePortnetImport(id: number, data: Partial<schema.InsertPortnetImport>) {
  await db.update(schema.portnetImports)
    .set(data)
    .where(eq(schema.portnetImports.id, id));
}

export async function getPortnetImportsStats() {
  const [stats] = await db.select({
    total: count(),
    enAttente: sql<number>`SUM(CASE WHEN ${schema.portnetImports.statut} = 'en_attente' THEN 1 ELSE 0 END)`,
    importes: sql<number>`SUM(CASE WHEN ${schema.portnetImports.statut} = 'importe' THEN 1 ELSE 0 END)`,
    rejetes: sql<number>`SUM(CASE WHEN ${schema.portnetImports.statut} = 'rejete' THEN 1 ELSE 0 END)`,
    erreurs: sql<number>`SUM(CASE WHEN ${schema.portnetImports.statut} = 'erreur' THEN 1 ELSE 0 END)`,
  }).from(schema.portnetImports);

  return {
    total: stats.total,
    enAttente: Number(stats.enAttente),
    importes: Number(stats.importes),
    rejetes: Number(stats.rejetes),
    erreurs: Number(stats.erreurs),
  };
}

// Simuler la récupération de DUM depuis PortNet
export function simulatePortnetFetch(searchQuery?: string): any[] {
  // Données simulées représentant des DUM en attente sur PortNet
  const portnetData = [
    {
      referencePortnet: "PN-2026-" + Date.now().toString().slice(-6) + "-001",
      numeroDUM: "DUM-2026-" + Math.random().toString(36).substring(2, 8).toUpperCase(),
      importateur: "MAROC IMPORT SARL",
      ice: "001234567890123",
      marchandise: "Équipements électroniques - Ordinateurs portables",
      codeSH: "8471.30.00",
      paysOrigine: "CN",
      valeurDouaniere: 125000,
      poids: 500,
      unite: "kg",
      bureauDouane: "Casablanca Port",
      dateDepot: new Date().toISOString(),
      modeTransport: "maritime",
      incoterm: "FOB",
      devise: "USD",
      fournisseur: "Shenzhen Electronics Co.",
      paysFournisseur: "CN",
    },
    {
      referencePortnet: "PN-2026-" + Date.now().toString().slice(-6) + "-002",
      numeroDUM: "DUM-2026-" + Math.random().toString(36).substring(2, 8).toUpperCase(),
      importateur: "ATLAS DISTRIBUTION",
      ice: "001234567890124",
      marchandise: "Pièces automobiles - Plaquettes de frein",
      codeSH: "8708.30.00",
      paysOrigine: "DE",
      valeurDouaniere: 85000,
      poids: 1200,
      unite: "kg",
      bureauDouane: "Tanger Med",
      dateDepot: new Date().toISOString(),
      modeTransport: "maritime",
      incoterm: "CIF",
      devise: "EUR",
      fournisseur: "Bosch GmbH",
      paysFournisseur: "DE",
    },
    {
      referencePortnet: "PN-2026-" + Date.now().toString().slice(-6) + "-003",
      numeroDUM: "DUM-2026-" + Math.random().toString(36).substring(2, 8).toUpperCase(),
      importateur: "FOOD IMPORT MAROC",
      ice: "001234567890125",
      marchandise: "Produits laitiers - Fromages affinés",
      codeSH: "0406.90.00",
      paysOrigine: "FR",
      valeurDouaniere: 250000,
      poids: 5000,
      unite: "kg",
      bureauDouane: "Casablanca Port",
      dateDepot: new Date().toISOString(),
      modeTransport: "maritime",
      incoterm: "CFR",
      devise: "EUR",
      fournisseur: "Fromageries Bel",
      paysFournisseur: "FR",
    },
    {
      referencePortnet: "PN-2026-" + Date.now().toString().slice(-6) + "-004",
      numeroDUM: "DUM-2026-" + Math.random().toString(36).substring(2, 8).toUpperCase(),
      importateur: "PHARMA DISTRIBUTION MAROC",
      ice: "001234567890126",
      marchandise: "Médicaments - Antibiotiques génériques",
      codeSH: "3004.10.00",
      paysOrigine: "IN",
      valeurDouaniere: 450000,
      poids: 800,
      unite: "kg",
      bureauDouane: "Casablanca Aéroport",
      dateDepot: new Date().toISOString(),
      modeTransport: "aerien",
      incoterm: "CIP",
      devise: "USD",
      fournisseur: "Sun Pharma Industries",
      paysFournisseur: "IN",
    },
    {
      referencePortnet: "PN-2026-" + Date.now().toString().slice(-6) + "-005",
      numeroDUM: "DUM-2026-" + Math.random().toString(36).substring(2, 8).toUpperCase(),
      importateur: "TEXTILE MAROC SARL",
      ice: "001234567890127",
      marchandise: "Tissus synthétiques - Polyester",
      codeSH: "5407.10.00",
      paysOrigine: "TR",
      valeurDouaniere: 180000,
      poids: 3500,
      unite: "kg",
      bureauDouane: "Tanger Med",
      dateDepot: new Date().toISOString(),
      modeTransport: "routier",
      incoterm: "DAP",
      devise: "EUR",
      fournisseur: "Istanbul Tekstil AS",
      paysFournisseur: "TR",
    },
  ];

  // Filtrer si une recherche est spécifiée
  if (searchQuery) {
    const query = searchQuery.toLowerCase();
    return portnetData.filter(d => 
      d.referencePortnet.toLowerCase().includes(query) ||
      d.numeroDUM.toLowerCase().includes(query) ||
      d.importateur.toLowerCase().includes(query) ||
      d.ice.includes(query) ||
      d.marchandise.toLowerCase().includes(query)
    );
  }

  return portnetData;
}


// ============================================================================
// HELPERS RÈGLES MÉTIER AVEC ENVIRONNEMENTS
// ============================================================================

export async function getReglesMetier(filters?: {
  environnement?: "production" | "preproduction";
  type?: "affectation" | "risque" | "controle";
  actif?: boolean;
}) {
  const conditions = [];
  
  if (filters?.environnement) {
    conditions.push(eq(schema.reglesMetier.environnement, filters.environnement));
  }
  if (filters?.type) {
    conditions.push(eq(schema.reglesMetier.type, filters.type));
  }
  if (filters?.actif !== undefined) {
    conditions.push(eq(schema.reglesMetier.actif, filters.actif));
  }

  let query = db.select().from(schema.reglesMetier);
  if (conditions.length > 0) {
    query = query.where(and(...conditions)) as any;
  }

  return query.orderBy(asc(schema.reglesMetier.priorite), desc(schema.reglesMetier.createdAt));
}

export async function getRegleMetierById(id: number) {
  const results = await db.select()
    .from(schema.reglesMetier)
    .where(eq(schema.reglesMetier.id, id));
  return results[0];
}

export async function createRegleMetier(data: schema.InsertRegleMetier, userId?: number) {
  const result = await db.insert(schema.reglesMetier).values({
    ...data,
    createdBy: userId,
    environnement: data.environnement || "preproduction",
    version: 1,
  });
  
  // Enregistrer dans l'historique
  const regleId = result[0].insertId;
  await db.insert(schema.reglesMetierHistorique).values({
    regleId,
    nom: data.nom,
    description: data.description,
    type: data.type,
    actif: data.actif ?? true,
    priorite: data.priorite ?? 0,
    environnement: data.environnement || "preproduction",
    version: 1,
    dateDebutValidite: data.dateDebutValidite,
    dateFinValidite: data.dateFinValidite,
    conditions: data.conditions,
    actions: data.actions,
    modifiePar: userId,
    typeModification: "creation",
  });
  
  return regleId;
}

export async function updateRegleMetier(id: number, data: Partial<schema.InsertRegleMetier>, userId?: number, commentaire?: string) {
  // Récupérer la règle actuelle
  const currentRegle = await getRegleMetierById(id);
  if (!currentRegle) throw new Error("Règle non trouvée");
  
  // Incrémenter la version
  const newVersion = currentRegle.version + 1;
  
  // Mettre à jour la règle
  await db.update(schema.reglesMetier)
    .set({
      ...data,
      version: newVersion,
    })
    .where(eq(schema.reglesMetier.id, id));
  
  // Enregistrer dans l'historique
  await db.insert(schema.reglesMetierHistorique).values({
    regleId: id,
    nom: data.nom || currentRegle.nom,
    description: data.description ?? currentRegle.description,
    type: data.type || currentRegle.type,
    actif: data.actif ?? currentRegle.actif,
    priorite: data.priorite ?? currentRegle.priorite,
    environnement: data.environnement || currentRegle.environnement,
    version: newVersion,
    dateDebutValidite: data.dateDebutValidite ?? currentRegle.dateDebutValidite,
    dateFinValidite: data.dateFinValidite ?? currentRegle.dateFinValidite,
    conditions: data.conditions || currentRegle.conditions,
    actions: data.actions || currentRegle.actions,
    modifiePar: userId,
    typeModification: "modification",
    commentaire,
  });
}

export async function basculerEnvironnement(
  regleIds: number[],
  environnementCible: "production" | "preproduction",
  userId: number,
  commentaire?: string
) {
  // Récupérer l'état actuel des règles
  const regles = await db.select()
    .from(schema.reglesMetier)
    .where(sql`${schema.reglesMetier.id} IN (${regleIds.join(',')})`);
  
  const environnementSource = regles[0]?.environnement || "preproduction";
  
  // Enregistrer le basculement
  await db.insert(schema.basculementsEnvironnement).values({
    environnementSource,
    environnementCible,
    reglesBasculees: regleIds,
    etatAvantBasculement: regles,
    effectuePar: userId,
    commentaire,
  });
  
  // Mettre à jour les règles
  for (const regleId of regleIds) {
    await db.update(schema.reglesMetier)
      .set({ environnement: environnementCible })
      .where(eq(schema.reglesMetier.id, regleId));
    
    // Enregistrer dans l'historique
    const regle = regles.find(r => r.id === regleId);
    if (regle) {
      await db.insert(schema.reglesMetierHistorique).values({
        regleId,
        nom: regle.nom,
        description: regle.description,
        type: regle.type,
        actif: regle.actif,
        priorite: regle.priorite,
        environnement: environnementCible,
        version: regle.version,
        dateDebutValidite: regle.dateDebutValidite,
        dateFinValidite: regle.dateFinValidite,
        conditions: regle.conditions,
        actions: regle.actions,
        modifiePar: userId,
        typeModification: "basculement",
        commentaire: `Basculement de ${environnementSource} vers ${environnementCible}`,
      });
    }
  }
  
  return { success: true, reglesBasculees: regleIds.length };
}

export async function getHistoriqueRegles(regleId?: number, limit: number = 50) {
  let query = db.select().from(schema.reglesMetierHistorique);
  
  if (regleId) {
    query = query.where(eq(schema.reglesMetierHistorique.regleId, regleId)) as any;
  }
  
  return query
    .orderBy(desc(schema.reglesMetierHistorique.createdAt))
    .limit(limit);
}

export async function getHistoriqueBasculements(limit: number = 20) {
  return db.select()
    .from(schema.basculementsEnvironnement)
    .orderBy(desc(schema.basculementsEnvironnement.createdAt))
    .limit(limit);
}

// ============================================================================
// HELPERS SIMULATIONS DE RÈGLES
// ============================================================================

export async function createSimulation(data: {
  environnement: "production" | "preproduction";
  dateDebut: string;
  dateFin: string;
  lancePar: number;
}) {
  const result = await db.insert(schema.simulationsRegles).values({
    environnement: data.environnement,
    dateDebut: data.dateDebut as any,
    dateFin: data.dateFin as any,
    lancePar: data.lancePar,
    resultats: {},
    statut: "en_cours",
  });
  return result[0].insertId;
}

export async function updateSimulation(id: number, data: {
  nombreDumSimulees?: number;
  resultats?: any;
  detailsParDum?: any;
  statut?: "en_cours" | "termine" | "erreur";
}) {
  await db.update(schema.simulationsRegles)
    .set({
      ...data,
      termineeAt: data.statut === "termine" || data.statut === "erreur" ? new Date() : undefined,
    })
    .where(eq(schema.simulationsRegles.id, id));
}

export async function getSimulations(limit: number = 20) {
  return db.select()
    .from(schema.simulationsRegles)
    .orderBy(desc(schema.simulationsRegles.createdAt))
    .limit(limit);
}

export async function getSimulationById(id: number) {
  const results = await db.select()
    .from(schema.simulationsRegles)
    .where(eq(schema.simulationsRegles.id, id));
  return results[0];
}

export async function executerSimulation(simulationId: number, environnement: "production" | "preproduction", dateDebut: string, dateFin: string) {
  // Récupérer les DUM dans la plage de dates
  const dums = await db.select()
    .from(schema.dums)
    .where(
      and(
        sql`DATE(${schema.dums.dateReception}) >= ${dateDebut}`,
        sql`DATE(${schema.dums.dateReception}) <= ${dateFin}`
      )
    );
  
  // Récupérer les règles de l'environnement spécifié
  const regles = await getReglesMetier({
    environnement,
    actif: true,
  });
  
  // Simuler l'application des règles sur chaque DUM
  const resultats: Record<string, number> = {
    controle_documentaire: 0,
    controle_physique: 0,
    prelevement: 0,
    controle_physique_et_prelevement: 0,
    aucune_action: 0,
  };
  
  const detailsParDum: any[] = [];
  
  for (const dum of dums) {
    const reglesApplicables: any[] = [];
    let actionFinale = "aucune_action";
    
    for (const regle of regles) {
      const conditions = regle.conditions as any;
      const actions = regle.actions as any;
      
      // Évaluer les conditions de la règle
      let conditionsRemplies = true;
      
      if (conditions.codeSH && !dum.codeSH.startsWith(conditions.codeSH.replace('*', ''))) {
        conditionsRemplies = false;
      }
      if (conditions.paysOrigine && dum.paysOrigine !== conditions.paysOrigine) {
        conditionsRemplies = false;
      }
      if (conditions.valeurMin && Number(dum.valeurDouaniere) < conditions.valeurMin) {
        conditionsRemplies = false;
      }
      if (conditions.valeurMax && Number(dum.valeurDouaniere) > conditions.valeurMax) {
        conditionsRemplies = false;
      }
      
      if (conditionsRemplies) {
        reglesApplicables.push({
          id: regle.id,
          nom: regle.nom,
          action: actions.typeControle || "controle_documentaire",
        });
        
        // Déterminer l'action avec la priorité la plus haute
        if (actions.typeControle) {
          if (actions.typeControle === "controle_physique_et_prelevement") {
            actionFinale = "controle_physique_et_prelevement";
          } else if (actions.typeControle === "prelevement" && actionFinale !== "controle_physique_et_prelevement") {
            actionFinale = "prelevement";
          } else if (actions.typeControle === "controle_physique" && !["prelevement", "controle_physique_et_prelevement"].includes(actionFinale)) {
            actionFinale = "controle_physique";
          } else if (actions.typeControle === "controle_documentaire" && actionFinale === "aucune_action") {
            actionFinale = "controle_documentaire";
          }
        }
      }
    }
    
    resultats[actionFinale]++;
    
    detailsParDum.push({
      dumId: dum.id,
      numeroDUM: dum.numeroDUM,
      importateur: dum.importateurNom,
      codeSH: dum.codeSH,
      paysOrigine: dum.paysOrigine,
      actionProposee: actionFinale,
      reglesApplicables,
    });
  }
  
  // Mettre à jour la simulation avec les résultats
  await updateSimulation(simulationId, {
    nombreDumSimulees: dums.length,
    resultats,
    detailsParDum,
    statut: "termine",
  });
  
  return {
    nombreDumSimulees: dums.length,
    resultats,
    detailsParDum,
  };
}

// ============================================================================
// HELPERS ÉCHANTILLONNAGE ALÉATOIRE
// ============================================================================

export async function getParametresEchantillonnage() {
  return db.select()
    .from(schema.parametresEchantillonnage)
    .where(eq(schema.parametresEchantillonnage.actif, true))
    .orderBy(asc(schema.parametresEchantillonnage.bureauControle));
}

export async function getParametreEchantillonnageByBureau(bureau: string) {
  const results = await db.select()
    .from(schema.parametresEchantillonnage)
    .where(eq(schema.parametresEchantillonnage.bureauControle, bureau));
  return results[0];
}

export async function upsertParametreEchantillonnage(
  params: { bureauControle: string; pourcentage: number; userId?: number }
) {
  const { bureauControle: bureau, pourcentage, userId } = params;
  const existing = await getParametreEchantillonnageByBureau(bureau);
  
  if (existing) {
    await db.update(schema.parametresEchantillonnage)
      .set({
        pourcentage: pourcentage.toString(),
        modifiePar: userId,
      })
      .where(eq(schema.parametresEchantillonnage.id, existing.id));
    return existing.id;
  } else {
    const result = await db.insert(schema.parametresEchantillonnage).values({
      bureauControle: bureau,
      pourcentage: pourcentage.toString(),
      modifiePar: userId,
    });
    return result[0].insertId;
  }
}

export async function verifierEchantillonnageAleatoire(dumId: number, bureauControle: string): Promise<boolean> {
  // Récupérer le paramètre d'échantillonnage pour ce bureau
  const parametre = await getParametreEchantillonnageByBureau(bureauControle);
  
  if (!parametre || Number(parametre.pourcentage) <= 0) {
    return false;
  }
  
  // Générer un nombre aléatoire entre 0 et 100
  const random = Math.random() * 100;
  
  // Si le nombre est inférieur au pourcentage, la DUM est sélectionnée
  const selectionne = random < Number(parametre.pourcentage);
  
  if (selectionne) {
    // Enregistrer la sélection
    await db.insert(schema.echantillonnageAleatoire).values({
      dumId,
      bureauControle,
      pourcentageApplique: parametre.pourcentage,
    });
  }
  
  return selectionne;
}

export async function getEchantillonnagesAleatoires(filters?: {
  bureauControle?: string;
  prelevementEffectue?: boolean;
  limit?: number;
}) {
  const conditions = [];
  
  if (filters?.bureauControle) {
    conditions.push(eq(schema.echantillonnageAleatoire.bureauControle, filters.bureauControle));
  }
  if (filters?.prelevementEffectue !== undefined) {
    conditions.push(eq(schema.echantillonnageAleatoire.prelevementEffectue, filters.prelevementEffectue));
  }
  
  let query = db.select().from(schema.echantillonnageAleatoire);
  if (conditions.length > 0) {
    query = query.where(and(...conditions)) as any;
  }
  
  return query
    .orderBy(desc(schema.echantillonnageAleatoire.createdAt))
    .limit(filters?.limit || 50);
}

export async function marquerPrelevementEffectue(echantillonnageId: number) {
  await db.update(schema.echantillonnageAleatoire)
    .set({ prelevementEffectue: true })
    .where(eq(schema.echantillonnageAleatoire.id, echantillonnageId));
}

// ============================================================================
// HELPERS DOCUMENTS OCR
// ============================================================================

export async function createDocumentOcr(data: schema.InsertDocumentOcr) {
  const result = await db.insert(schema.documentsOcr).values(data);
  return result[0].insertId;
}

export async function updateDocumentOcr(id: number, data: Partial<schema.InsertDocumentOcr>) {
  await db.update(schema.documentsOcr)
    .set(data)
    .where(eq(schema.documentsOcr.id, id));
}

export async function getDocumentsOcr(filters?: {
  dumId?: number;
  statut?: string;
  typeDocument?: string;
  limit?: number;
}) {
  const conditions = [];
  
  if (filters?.dumId) {
    conditions.push(eq(schema.documentsOcr.dumId, filters.dumId));
  }
  if (filters?.statut) {
    conditions.push(eq(schema.documentsOcr.statut, filters.statut as any));
  }
  if (filters?.typeDocument) {
    conditions.push(eq(schema.documentsOcr.typeDocument, filters.typeDocument as any));
  }
  
  let query = db.select().from(schema.documentsOcr);
  if (conditions.length > 0) {
    query = query.where(and(...conditions)) as any;
  }
  
  return query
    .orderBy(desc(schema.documentsOcr.createdAt))
    .limit(filters?.limit || 50);
}

export async function getDocumentOcrById(id: number) {
  const results = await db.select()
    .from(schema.documentsOcr)
    .where(eq(schema.documentsOcr.id, id));
  return results[0];
}

export async function getDocumentsOcrStats() {
  const [stats] = await db.select({
    total: count(),
    enAttente: sql<number>`SUM(CASE WHEN ${schema.documentsOcr.statut} = 'en_attente' THEN 1 ELSE 0 END)`,
    enCours: sql<number>`SUM(CASE WHEN ${schema.documentsOcr.statut} = 'en_cours' THEN 1 ELSE 0 END)`,
    termines: sql<number>`SUM(CASE WHEN ${schema.documentsOcr.statut} = 'termine' THEN 1 ELSE 0 END)`,
    erreurs: sql<number>`SUM(CASE WHEN ${schema.documentsOcr.statut} = 'erreur' THEN 1 ELSE 0 END)`,
    confidenceMoyenne: sql<number>`AVG(${schema.documentsOcr.confidenceOcr})`,
  }).from(schema.documentsOcr);
  
  return {
    total: stats.total,
    enAttente: Number(stats.enAttente) || 0,
    enCours: Number(stats.enCours) || 0,
    termines: Number(stats.termines) || 0,
    erreurs: Number(stats.erreurs) || 0,
    confidenceMoyenne: Number(stats.confidenceMoyenne) || 0,
  };
}

// ============================================================================
// HELPERS CLASSEMENT ET CATÉGORISATION IMPORTATEURS
// ============================================================================

export async function getClassementsImportateur(ice: string) {
  return db.select()
    .from(schema.classementImportateurs)
    .where(eq(schema.classementImportateurs.importateurIce, ice))
    .orderBy(asc(schema.classementImportateurs.positionSH));
}

export async function getClassementByIceAndPosition(ice: string, positionSH: string, type: "classement" | "categorisation") {
  const results = await db.select()
    .from(schema.classementImportateurs)
    .where(
      and(
        eq(schema.classementImportateurs.importateurIce, ice),
        eq(schema.classementImportateurs.positionSH, positionSH),
        eq(schema.classementImportateurs.type, type)
      )
    );
  return results[0];
}

export async function upsertClassementImportateur(
  params: {
    ice: string;
    positionSH: string;
    type: "classement" | "categorisation";
    valeur: boolean;
    userId?: number;
    commentaire?: string;
  }
) {
  const { ice, positionSH, type, valeur, userId, commentaire } = params;
  const existing = await getClassementByIceAndPosition(ice, positionSH, type);
  
  if (existing) {
    const ancienneValeur = existing.valeur;
    
    // Mettre à jour
    await db.update(schema.classementImportateurs)
      .set({
        valeur,
        modifiePar: userId,
        commentaire,
      })
      .where(eq(schema.classementImportateurs.id, existing.id));
    
    // Enregistrer dans l'historique si la valeur a changé
    if (ancienneValeur !== valeur) {
      await db.insert(schema.historiqueClassements).values({
        classementId: existing.id,
        importateurIce: ice,
        positionSH,
        type,
        ancienneValeur,
        nouvelleValeur: valeur,
        modifiePar: userId,
        commentaire,
      });
    }
    
    return existing.id;
  } else {
    // Créer
    const result = await db.insert(schema.classementImportateurs).values({
      importateurIce: ice,
      positionSH,
      type,
      valeur,
      modifiePar: userId,
      commentaire,
    });
    
    const classementId = result[0].insertId;
    
    // Enregistrer dans l'historique
    await db.insert(schema.historiqueClassements).values({
      classementId,
      importateurIce: ice,
      positionSH,
      type,
      ancienneValeur: false,
      nouvelleValeur: valeur,
      modifiePar: userId,
      commentaire: "Création initiale",
    });
    
    return classementId;
  }
}

export async function getHistoriqueClassementsImportateur(ice: string, limit: number = 50) {
  return db.select()
    .from(schema.historiqueClassements)
    .where(eq(schema.historiqueClassements.importateurIce, ice))
    .orderBy(desc(schema.historiqueClassements.createdAt))
    .limit(limit);
}

export async function getClassementsStats() {
  const [stats] = await db.select({
    totalClassements: sql<number>`SUM(CASE WHEN ${schema.classementImportateurs.type} = 'classement' AND ${schema.classementImportateurs.valeur} = 1 THEN 1 ELSE 0 END)`,
    totalCategorisations: sql<number>`SUM(CASE WHEN ${schema.classementImportateurs.type} = 'categorisation' AND ${schema.classementImportateurs.valeur} = 1 THEN 1 ELSE 0 END)`,
    importateursUniques: sql<number>`COUNT(DISTINCT ${schema.classementImportateurs.importateurIce})`,
    positionsSHUniques: sql<number>`COUNT(DISTINCT ${schema.classementImportateurs.positionSH})`,
  }).from(schema.classementImportateurs);
  
  return {
    totalClassements: Number(stats.totalClassements) || 0,
    totalCategorisations: Number(stats.totalCategorisations) || 0,
    importateursUniques: Number(stats.importateursUniques) || 0,
    positionsSHUniques: Number(stats.positionsSHUniques) || 0,
  };
}

// ============================================================================
// HELPERS CELLULE DE SUIVI - ÉCARTS
// ============================================================================

export async function createEcartSuivi(data: schema.InsertEcartSuivi) {
  const result = await db.insert(schema.ecartsSuivi).values(data);
  return result[0].insertId;
}

export async function getEcartsSuivi(filters?: {
  revue?: boolean;
  limit?: number;
}) {
  const conditions = [];
  
  if (filters?.revue !== undefined) {
    conditions.push(eq(schema.ecartsSuivi.revue, filters.revue));
  }
  
  let query = db.select().from(schema.ecartsSuivi);
  if (conditions.length > 0) {
    query = query.where(and(...conditions)) as any;
  }
  
  return query
    .orderBy(desc(schema.ecartsSuivi.createdAt))
    .limit(filters?.limit || 50);
}

export async function marquerEcartRevue(id: number, userId: number) {
  await db.update(schema.ecartsSuivi)
    .set({
      revue: true,
      revuePar: userId,
      revueAt: new Date(),
    })
    .where(eq(schema.ecartsSuivi.id, id));
}

export async function getEcartsStats() {
  const [stats] = await db.select({
    total: count(),
    nonRevues: sql<number>`SUM(CASE WHEN ${schema.ecartsSuivi.revue} = 0 THEN 1 ELSE 0 END)`,
    revues: sql<number>`SUM(CASE WHEN ${schema.ecartsSuivi.revue} = 1 THEN 1 ELSE 0 END)`,
  }).from(schema.ecartsSuivi);
  
  return {
    total: stats.total,
    nonRevues: Number(stats.nonRevues) || 0,
    revues: Number(stats.revues) || 0,
  };
}


// ============================================================================
// HELPERS LABORATOIRES AGRÉÉS
// ============================================================================

export async function getLaboratoiresAgrees() {
  return db.select().from(schema.laboratoiresAgrees)
    .where(eq(schema.laboratoiresAgrees.actif, true))
    .orderBy(schema.laboratoiresAgrees.nom);
}

export async function getLaboratoireById(id: number) {
  const results = await db.select().from(schema.laboratoiresAgrees)
    .where(eq(schema.laboratoiresAgrees.id, id));
  return results[0];
}

export async function createLaboratoire(data: {
  code: string;
  nom: string;
  adresse?: string;
  ville?: string;
  region?: string;
  telephone?: string;
  email?: string;
  numeroAgrement: string;
  dateAgrement: string;
  specialites: string[];
  capaciteJournaliere?: number;
  delaiMoyenJours?: number;
  tarifBase?: number;
}) {
  const result = await db.insert(schema.laboratoiresAgrees).values({
    code: data.code,
    nom: data.nom,
    adresse: data.adresse,
    ville: data.ville,
    region: data.region,
    telephone: data.telephone,
    email: data.email,
    numeroAgrement: data.numeroAgrement,
    dateAgrement: new Date(data.dateAgrement),
    specialites: data.specialites,
    capaciteJournaliere: data.capaciteJournaliere || 50,
    delaiMoyenJours: data.delaiMoyenJours || 5,
    tarifBase: data.tarifBase?.toString() || "500",
  });
  return result[0].insertId;
}

export async function updateLaboratoire(id: number, data: Partial<{
  nom: string;
  adresse: string;
  ville: string;
  region: string;
  telephone: string;
  email: string;
  specialites: string[];
  capaciteJournaliere: number;
  delaiMoyenJours: number;
  tarifBase: number;
  disponible: boolean;
  actif: boolean;
  chargeActuelle: number;
}>) {
  const updateData: any = { ...data };
  if (data.tarifBase !== undefined) {
    updateData.tarifBase = data.tarifBase.toString();
  }
  await db.update(schema.laboratoiresAgrees).set(updateData).where(eq(schema.laboratoiresAgrees.id, id));
}

export async function getLaboratoiresStats() {
  const labos = await db.select().from(schema.laboratoiresAgrees);
  const actifs = labos.filter(l => l.actif);
  const totalAnalyses = actifs.reduce((sum, l) => sum + (l.nombreAnalysesMois || 0), 0);
  const delaiMoyen = actifs.length > 0 
    ? Math.round(actifs.reduce((sum, l) => sum + (l.delaiMoyenJours || 5), 0) / actifs.length)
    : 5;
  const tauxConformite = actifs.length > 0
    ? Math.round(actifs.reduce((sum, l) => sum + parseFloat(l.tauxConformite || "95"), 0) / actifs.length)
    : 95;
  
  return {
    totalActifs: actifs.length,
    analysesMois: totalAnalyses,
    delaiMoyen,
    tauxConformite,
  };
}

// ============================================================================
// HELPERS AFFECTATIONS LABORATOIRES
// ============================================================================

export async function createAffectationLaboratoire(data: {
  dumId: number;
  laboratoireId: number;
  typeAnalyse: string;
  urgence?: boolean;
  modeAffectation?: string;
  affectePar: number;
}) {
  const numeroEchantillon = `ECH-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
  const labo = await getLaboratoireById(data.laboratoireId);
  const delaiJours = data.urgence ? (labo?.delaiUrgenceJours || 2) : (labo?.delaiMoyenJours || 5);
  const dateFinPrevue = new Date();
  dateFinPrevue.setDate(dateFinPrevue.getDate() + delaiJours);

  const result = await db.insert(schema.affectationsLaboratoires).values({
    dumId: data.dumId,
    laboratoireId: data.laboratoireId,
    numeroEchantillon,
    typeAnalyse: data.typeAnalyse,
    urgence: data.urgence || false,
    modeAffectation: (data.modeAffectation || "manuel") as any,
    affectePar: data.affectePar,
    dateFinPrevue,
    statut: "affecte",
  });

  // Mettre à jour la charge du laboratoire
  await db.update(schema.laboratoiresAgrees)
    .set({ chargeActuelle: sql`${schema.laboratoiresAgrees.chargeActuelle} + 1` })
    .where(eq(schema.laboratoiresAgrees.id, data.laboratoireId));

  return result[0].insertId;
}

export async function getAffectationsLaboratoires(filters?: {
  dumId?: number;
  laboratoireId?: number;
  statut?: string;
}) {
  const conditions = [];
  if (filters?.dumId) conditions.push(eq(schema.affectationsLaboratoires.dumId, filters.dumId));
  if (filters?.laboratoireId) conditions.push(eq(schema.affectationsLaboratoires.laboratoireId, filters.laboratoireId));
  if (filters?.statut) conditions.push(eq(schema.affectationsLaboratoires.statut, filters.statut as any));
  
  let query = db.select({
    id: schema.affectationsLaboratoires.id,
    dumId: schema.affectationsLaboratoires.dumId,
    laboratoireId: schema.affectationsLaboratoires.laboratoireId,
    typeAnalyse: schema.affectationsLaboratoires.typeAnalyse,
    numeroEchantillon: schema.affectationsLaboratoires.numeroEchantillon,
    statut: schema.affectationsLaboratoires.statut,
    resultat: schema.affectationsLaboratoires.resultat,
    observations: schema.affectationsLaboratoires.observations,
    rapportUrl: schema.affectationsLaboratoires.rapportUrl,
    dateAffectation: schema.affectationsLaboratoires.dateAffectation,
    dateEnvoiEchantillon: schema.affectationsLaboratoires.dateEnvoiEchantillon,
    dateReceptionLabo: schema.affectationsLaboratoires.dateReceptionLabo,
    dateResultat: schema.affectationsLaboratoires.dateResultat,
    dateFinPrevue: schema.affectationsLaboratoires.dateFinPrevue,
    modeAffectation: schema.affectationsLaboratoires.modeAffectation,
    laboratoireNom: schema.laboratoiresAgrees.nom,
    laboratoireCode: schema.laboratoiresAgrees.code,
    laboratoireTelephone: schema.laboratoiresAgrees.telephone,
    laboratoireEmail: schema.laboratoiresAgrees.email,
    laboratoireDelai: schema.laboratoiresAgrees.delaiMoyenJours,
  })
  .from(schema.affectationsLaboratoires)
  .leftJoin(schema.laboratoiresAgrees, eq(schema.affectationsLaboratoires.laboratoireId, schema.laboratoiresAgrees.id));
  
  if (conditions.length > 0) {
    query = query.where(and(...conditions)) as any;
  }
  
  return query.orderBy(desc(schema.affectationsLaboratoires.dateAffectation));
}

export async function getAffectationById(id: number) {
  const results = await db.select({
    id: schema.affectationsLaboratoires.id,
    dumId: schema.affectationsLaboratoires.dumId,
    laboratoireId: schema.affectationsLaboratoires.laboratoireId,
    typeAnalyse: schema.affectationsLaboratoires.typeAnalyse,
    numeroEchantillon: schema.affectationsLaboratoires.numeroEchantillon,
    statut: schema.affectationsLaboratoires.statut,
    resultat: schema.affectationsLaboratoires.resultat,
    observations: schema.affectationsLaboratoires.observations,
    dateAffectation: schema.affectationsLaboratoires.dateAffectation,
    laboratoireNom: schema.laboratoiresAgrees.nom,
  })
    .from(schema.affectationsLaboratoires)
    .leftJoin(schema.laboratoiresAgrees, eq(schema.affectationsLaboratoires.laboratoireId, schema.laboratoiresAgrees.id))
    .where(eq(schema.affectationsLaboratoires.id, id));
  return results[0];
}

export async function updateAffectationLaboratoire(id: number, data: Partial<{
  statut: string;
  resultat: string;
  observations: string;
  rapportUrl: string;
  dateEnvoiEchantillon: Date;
  dateReceptionLabo: Date;
  dateDebutAnalyse: Date;
  dateResultat: Date;
}>) {
  const updateData: any = { ...data };
  if (data.statut === "termine" || data.statut === "annule") {
    // Récupérer l'affectation pour décrémenter la charge du labo
    const [affectation] = await db.select().from(schema.affectationsLaboratoires)
      .where(eq(schema.affectationsLaboratoires.id, id));
    if (affectation) {
      await db.update(schema.laboratoiresAgrees)
        .set({ chargeActuelle: sql`GREATEST(${schema.laboratoiresAgrees.chargeActuelle} - 1, 0)` })
        .where(eq(schema.laboratoiresAgrees.id, affectation.laboratoireId));
    }
  }
  await db.update(schema.affectationsLaboratoires).set(updateData).where(eq(schema.affectationsLaboratoires.id, id));
}

// ============================================================================
// HELPERS CONTRÔLEURS
// ============================================================================

export async function getControleurs() {
  return db.select().from(schema.controleurs)
    .where(eq(schema.controleurs.actif, true))
    .orderBy(schema.controleurs.matricule);
}

export async function getControleurById(id: number) {
  const results = await db.select({
    id: schema.controleurs.id,
    userId: schema.controleurs.userId,
    matricule: schema.controleurs.matricule,
    grade: schema.controleurs.grade,
    dateRecrutement: schema.controleurs.dateRecrutement,
    organismeId: schema.controleurs.organismeId,
    bureauDouane: schema.controleurs.bureauDouane,
    zone: schema.controleurs.zone,
    specialisations: schema.controleurs.specialisations,
    chargeActuelle: schema.controleurs.chargeActuelle,
    chargeMaximale: schema.controleurs.chargeMaximale,
    nombreControlesTotal: schema.controleurs.nombreControlesTotal,
    nombreControlesMois: schema.controleurs.nombreControlesMois,
    tauxConformite: schema.controleurs.tauxConformite,
    delaiMoyenTraitement: schema.controleurs.delaiMoyenTraitement,
    notePerformance: schema.controleurs.notePerformance,
    disponible: schema.controleurs.disponible,
    actif: schema.controleurs.actif,
    createdAt: schema.controleurs.createdAt,
    updatedAt: schema.controleurs.updatedAt,
    userName: schema.users.name,
    userEmail: schema.users.email,
  })
    .from(schema.controleurs)
    .leftJoin(schema.users, eq(schema.controleurs.userId, schema.users.id))
    .where(eq(schema.controleurs.id, id));
  return results[0];
}

export async function getControleurByUserId(userId: number) {
  const results = await db.select().from(schema.controleurs)
    .where(eq(schema.controleurs.userId, userId));
  return results[0];
}

export async function createControleur(data: {
  userId: number;
  matricule: string;
  grade?: string;
  organismeId: number;
  bureauDouane?: string;
  zone?: string;
  specialisations?: string[];
  chargeMaximale?: number;
}) {
  const result = await db.insert(schema.controleurs).values({
    userId: data.userId,
    matricule: data.matricule,
    grade: data.grade,
    organismeId: data.organismeId,
    bureauDouane: data.bureauDouane,
    zone: data.zone,
    specialisations: data.specialisations,
    chargeMaximale: data.chargeMaximale || 20,
  });
  return result[0].insertId;
}

export async function updateControleur(id: number, data: Partial<{
  grade: string;
  bureauDouane: string;
  zone: string;
  specialisations: string[];
  chargeMaximale: number;
  chargeActuelle: number;
  disponible: boolean;
  motifIndisponibilite: string;
  actif: boolean;
  tauxConformite: string;
  nombreControlesTotal: number;
  nombreControlesMois: number;
}>) {
  await db.update(schema.controleurs).set(data as any).where(eq(schema.controleurs.id, id));
}

export async function getControleursStats() {
  const controleurs = await db.select().from(schema.controleurs).where(eq(schema.controleurs.actif, true));
  const disponibles = controleurs.filter(c => c.disponible);
  const totalControles = controleurs.reduce((sum, c) => sum + (c.nombreControlesMois || 0), 0);
  
  return {
    totalActifs: controleurs.length,
    disponibles: disponibles.length,
    indisponibles: controleurs.length - disponibles.length,
    controlesMois: totalControles,
    chargeGlobale: controleurs.reduce((sum, c) => sum + (c.chargeActuelle || 0), 0),
    capaciteGlobale: controleurs.reduce((sum, c) => sum + (c.chargeMaximale || 20), 0),
  };
}

export async function getStatistiquesControleur(controleurId: number, annee: number) {
  return db.select().from(schema.statistiquesControleurs)
    .where(and(
      eq(schema.statistiquesControleurs.controleurId, controleurId),
      eq(schema.statistiquesControleurs.annee, annee)
    ))
    .orderBy(schema.statistiquesControleurs.mois);
}

// ============================================================================
// HELPERS COMMUNICATIONS PORTNET
// ============================================================================

export async function getCommunicationsPortnet(filters?: {
  dumId?: number;
  type?: string;
  direction?: string;
}) {
  let query = db.select().from(schema.communicationsPortnet);
  
  const conditions = [];
  if (filters?.dumId) conditions.push(eq(schema.communicationsPortnet.dumId, filters.dumId));
  if (filters?.type) conditions.push(eq(schema.communicationsPortnet.type, filters.type as any));
  if (filters?.direction) conditions.push(eq(schema.communicationsPortnet.direction, filters.direction as any));
  
  if (conditions.length > 0) {
    query = query.where(and(...conditions)) as any;
  }
  
  return query.orderBy(desc(schema.communicationsPortnet.createdAt));
}

export async function createCommunicationPortnet(data: {
  dumId: number;
  numeroDUM: string;
  type: string;
  direction: string;
  contenu: any;
  statut: string;
  envoyePar: number;
}) {
  const result = await db.insert(schema.communicationsPortnet).values({
    dumId: data.dumId,
    numeroDUM: data.numeroDUM,
    type: data.type as any,
    direction: data.direction as any,
    contenu: data.contenu,
    statut: data.statut as any,
    envoyePar: data.envoyePar,
  });
  return result[0].insertId;
}

export async function updateCommunicationPortnet(id: number, data: Partial<{
  statut: string;
  dateEnvoi: Date;
  dateReponse: Date;
  referencePortnet: string;
  reponsePortnet: any;
  codeRetour: string;
  messageRetour: string;
}>) {
  await db.update(schema.communicationsPortnet).set(data as any).where(eq(schema.communicationsPortnet.id, id));
}

export async function getCommunicationsPortnetStats() {
  const [stats] = await db.select({
    total: count(),
    entrants: sql<number>`SUM(CASE WHEN ${schema.communicationsPortnet.direction} = 'entrant' THEN 1 ELSE 0 END)`,
    sortants: sql<number>`SUM(CASE WHEN ${schema.communicationsPortnet.direction} = 'sortant' THEN 1 ELSE 0 END)`,
    enAttente: sql<number>`SUM(CASE WHEN ${schema.communicationsPortnet.statut} = 'en_attente' THEN 1 ELSE 0 END)`,
    envoyes: sql<number>`SUM(CASE WHEN ${schema.communicationsPortnet.statut} = 'envoye' THEN 1 ELSE 0 END)`,
    confirmes: sql<number>`SUM(CASE WHEN ${schema.communicationsPortnet.statut} = 'confirme' THEN 1 ELSE 0 END)`,
    erreurs: sql<number>`SUM(CASE WHEN ${schema.communicationsPortnet.statut} = 'erreur' THEN 1 ELSE 0 END)`,
  }).from(schema.communicationsPortnet);
  
  return {
    total: stats.total,
    entrants: Number(stats.entrants) || 0,
    sortants: Number(stats.sortants) || 0,
    enAttente: Number(stats.enAttente) || 0,
    envoyes: Number(stats.envoyes) || 0,
    confirmes: Number(stats.confirmes) || 0,
    erreurs: Number(stats.erreurs) || 0,
  };
}
