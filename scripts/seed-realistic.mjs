import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "../drizzle/schema.ts";

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  throw new Error("DATABASE_URL not found");
}

const connection = await mysql.createConnection(DATABASE_URL);
const db = drizzle(connection, { schema, mode: "default" });

console.log("🌱 Seeding database with realistic data...");

// Nettoyer les tables existantes
console.log("Cleaning existing data...");
await db.delete(schema.historiqueActions);
await db.delete(schema.controlesAnalyse);
await db.delete(schema.controlesPhysiques);
await db.delete(schema.controlesDocumentaires);
await db.delete(schema.misesEnConformite);
await db.delete(schema.dums);
await db.delete(schema.organismes);
await db.delete(schema.reglesMetier);

// Créer les organismes
console.log("Creating organismes...");
const [onssa] = await db.insert(schema.organismes).values({
  code: "ONSSA",
  nom: "Office National de Sécurité Sanitaire des Produits Alimentaires",
  type: "sanitaire",
  specialisations: ["Produits alimentaires", "Produits d'origine animale", "Produits végétaux"],
  zonesGeographiques: ["National"],
  email: "contact@onssa.gov.ma",
  telephone: "+212 5 37 67 90 00",
  adresse: "Avenue Hadj Ahmed Cherkaoui, Agdal, Rabat",
  actif: true,
  chargeActuelle: 0,
});

const [eacce] = await db.insert(schema.organismes).values({
  code: "EACCE",
  nom: "Établissement Autonome de Contrôle et de Coordination des Exportations",
  type: "qualite",
  specialisations: ["Produits industriels", "Textiles", "Ameublement", "Artisanat"],
  zonesGeographiques: ["National"],
  email: "contact@eacce.org.ma",
  telephone: "+212 5 22 30 51 04",
  adresse: "Angle Bd Abdelmoumen et Rue Bnou Tachfine, Casablanca",
  actif: true,
  chargeActuelle: 0,
});

const [onp] = await db.insert(schema.organismes).values({
  code: "ONP",
  nom: "Office National des Pêches",
  type: "veterinaire",
  specialisations: ["Produits de la mer", "Poissons", "Crustés", "Mollusques"],
  zonesGeographiques: ["Ports maritimes"],
  email: "contact@onp.ma",
  telephone: "+212 5 22 30 24 00",
  adresse: "Nouveau Port de Pêche, Casablanca",
  actif: true,
  chargeActuelle: 0,
});

const [dmp] = await db.insert(schema.organismes).values({
  code: "DMP",
  nom: "Direction des Médicaments et de la Pharmacie",
  type: "sanitaire",
  specialisations: ["Médicaments", "Dispositifs médicaux", "Produits pharmaceutiques", "Cosmétiques"],
  zonesGeographiques: ["National"],
  email: "dmp@sante.gov.ma",
  telephone: "+212 5 37 68 26 00",
  adresse: "Ministère de la Santé, Rabat",
  actif: true,
  chargeActuelle: 0,
});

// Créer des DUM réalistes
console.log("Creating realistic DUMs...");

// DUM 1: Ameublement (basé sur l'exemple réel)
const [dum1] = await db.insert(schema.dums).values({
  numeroDUM: "DUM-2025-000123",
  importateurNom: "JOY SOFA SARL",
  importateurICE: "003385454000013",
  descriptionMarchandise: "Canapés rembourrés en tissu avec bâti en bois",
  codeSH: "9401610000",
  paysOrigine: "Italie",
  valeurDouaniere: "48527000",
  poids: "318",
  unite: "unités",
  bureauDouane: "300 - Casablanca Port",
  lieuStockage: "Entrepôt Aïn Sebaâ, Casablanca",
  dateReception: new Date("2025-01-15"),
  statut: "affectee",
  scoreRisque: 15,
  niveauRisque: "faible",
  organismeId: eacce.insertId,
  prioritaire: false,
});

// DUM 2: Produits alimentaires - Huile d'olive
const [dum2] = await db.insert(schema.dums).values({
  numeroDUM: "DUM-2025-000124",
  importateurNom: "MAROC DISTRIBUTION SA",
  importateurICE: "001234567000089",
  descriptionMarchandise: "Huile d'olive vierge extra en bouteilles de 1L",
  codeSH: "1509100000",
  paysOrigine: "Espagne",
  valeurDouaniere: 2450000, // 2 450 000 MAD
  poids: 5000,
  unite: "litres",
  quantite_temp: 5000,
  bureauDouane: "300 - Casablanca Port",
  lieuStockage: "Entrepôt frigorifique Zenata",
  dateReception: new Date("2025-01-18"),
  statut: "controle_documentaire",
  scoreRisque: 25,
  niveauRisque: "faible",
  organismeId: onssa.insertId,
  prioritaire: false,
});

// DUM 3: Médicaments - Antibiotiques
const [dum3] = await db.insert(schema.dums).values({
  numeroDUM: "DUM-2025-000125",
  importateurNom: "PHARMA DISTRIBUTION MAROC",
  importateurICE: "002468135000056",
  descriptionMarchandise: "Amoxicilline 500mg - Antibiotiques en boîtes de 20 comprimés",
  codeSH: "3004201000",
  paysOrigine: "France",
  valeurDouaniere: 8750000, // 8 750 000 MAD
  poids: 450,
  unite: "boîtes",
  quantite_temp: 50000,
  bureauDouane: "300 - Casablanca Port",
  lieuStockage: "Entrepôt pharmaceutique Nouaceur",
  dateReception: new Date("2025-01-20"),
  statut: "controle_physique",
  scoreRisque: 65,
  niveauRisque: "moyen",
  organismeId: dmp.insertId,
  prioritaire: true,
});

// DUM 4: Produits de la mer - Poissons congelés
const [dum4] = await db.insert(schema.dums).values({
  numeroDUM: "DUM-2025-000126",
  importateurNom: "OCEAN FOOD IMPORT",
  importateurICE: "003692581000074",
  descriptionMarchandise: "Filets de saumon congelés sous vide",
  codeSH: "0304420000",
  paysOrigine: "Norvège",
  valeurDouaniere: 3200000, // 3 200 000 MAD
  poids: 8000,
  unite: "kg",
  quantite_temp: 8000,
  bureauDouane: "300 - Casablanca Port",
  lieuStockage: "Chambre froide -18°C, Aïn Harrouda",
  dateReception: new Date("2025-01-22"),
  statut: "conforme",
  scoreRisque: 20,
  niveauRisque: "faible",
  organismeId: onp.insertId,
  prioritaire: false,
});

// DUM 5: Textiles - Vêtements
const [dum5] = await db.insert(schema.dums).values({
  numeroDUM: "DUM-2025-000127",
  importateurNom: "FASHION IMPORT MOROCCO",
  importateurICE: "001597534000082",
  descriptionMarchandise: "T-shirts en coton 100% - Différentes tailles et couleurs",
  codeSH: "6109100000",
  paysOrigine: "Turquie",
  valeurDouaniere: 1850000, // 1 850 000 MAD
  poids: 2500,
  unite: "pièces",
  quantite_temp: 15000,
  bureauDouane: "300 - Casablanca Port",
  lieuStockage: "Entrepôt textile Bernoussi",
  dateReception: new Date("2025-01-25"),
  statut: "affectee",
  scoreRisque: 30,
  niveauRisque: "faible",
  organismeId: eacce.insertId,
  prioritaire: false,
});

// DUM 6: Électronique - Smartphones
const [dum6] = await db.insert(schema.dums).values({
  numeroDUM: "DUM-2025-000128",
  importateurNom: "TECH MAROC DISTRIBUTION",
  importateurICE: "002841963000091",
  descriptionMarchandise: "Smartphones Android 5G - Modèle XYZ Pro",
  codeSH: "8517120000",
  paysOrigine: "Chine",
  valeurDouaniere: 12500000, // 12 500 000 MAD
  poids: 850,
  unite: "unités",
  quantite_temp: 5000,
  bureauDouane: "300 - Casablanca Port",
  lieuStockage: "Entrepôt sécurisé Bouskoura",
  dateReception: new Date("2025-01-28"),
  statut: "en_attente",
  scoreRisque: 45,
  niveauRisque: "moyen",
  prioritaire: false,
});

// DUM 7: Produits laitiers - Fromages
const [dum7] = await db.insert(schema.dums).values({
  numeroDUM: "DUM-2025-000129",
  importateurNom: "AGRO-ALIMENTAIRE DU NORD",
  importateurICE: "003157924000068",
  descriptionMarchandise: "Fromages affinés (Gouda, Emmental, Cheddar) - Meules de 3kg",
  codeSH: "0406900000",
  paysOrigine: "Pays-Bas",
  valeurDouaniere: 4200000, // 4 200 000 MAD
  poids: 6000,
  unite: "kg",
  quantite_temp: 2000,
  bureauDouane: "300 - Casablanca Port",
  lieuStockage: "Chambre froide +4°C, Zenata",
  dateReception: new Date("2025-01-30"),
  statut: "controle_analyse",
  scoreRisque: 55,
  niveauRisque: "moyen",
  organismeId: onssa.insertId,
  prioritaire: true,
});

// DUM 8: Cosmétiques - Parfums
const [dum8] = await db.insert(schema.dums).values({
  numeroDUM: "DUM-2025-000130",
  importateurNom: "BEAUTY IMPORT SARL",
  importateurICE: "001753698000045",
  descriptionMarchandise: "Parfums de luxe - Eau de parfum 100ml",
  codeSH: "3303000000",
  paysOrigine: "France",
  valeurDouaniere: 6800000, // 6 800 000 MAD
  poids: 1200,
  unite: "flacons",
  quantite_temp: 8000,
  bureauDouane: "300 - Casablanca Port",
  lieuStockage: "Entrepôt climatisé Sidi Maarouf",
  dateReception: new Date("2025-02-01"),
  statut: "affectee",
  scoreRisque: 35,
  niveauRisque: "faible",
  organismeId: dmp.insertId,
  prioritaire: false,
});

// DUM 9: Matériaux de construction - Carrelage
const [dum9] = await db.insert(schema.dums).values({
  numeroDUM: "DUM-2025-000131",
  importateurNom: "BATIMENT IMPORT MAROC",
  importateurICE: "002951847000073",
  descriptionMarchandise: "Carrelage en céramique 60x60cm - Finition mate",
  codeSH: "6908900000",
  paysOrigine: "Espagne",
  valeurDouaniere: 5600000, // 5 600 000 MAD
  poids: 45000,
  unite: "m²",
  quantite_temp: 10000,
  bureauDouane: "300 - Casablanca Port",
  lieuStockage: "Dépôt matériaux Tit Mellil",
  dateReception: new Date("2025-02-03"),
  statut: "conforme",
  scoreRisque: 10,
  niveauRisque: "faible",
  organismeId: eacce.insertId,
  prioritaire: false,
});

// DUM 10: Pièces automobiles
const [dum10] = await db.insert(schema.dums).values({
  numeroDUM: "DUM-2025-000132",
  importateurNom: "AUTO PIECES MAROC",
  importateurICE: "003486259000087",
  descriptionMarchandise: "Plaquettes de frein pour véhicules légers - Différents modèles",
  codeSH: "8708301000",
  paysOrigine: "Allemagne",
  valeurDouaniere: 3900000, // 3 900 000 MAD
  poids: 2800,
  unite: "jeux",
  quantite_temp: 5000,
  bureauDouane: "300 - Casablanca Port",
  lieuStockage: "Entrepôt pièces auto Lissasfa",
  dateReception: new Date("2025-02-05"),
  statut: "non_conforme",
  scoreRisque: 70,
  niveauRisque: "eleve",
  organismeId: eacce.insertId,
  prioritaire: true,
});

// Créer des règles métier
console.log("Creating business rules...");
await db.insert(schema.reglesMetier).values([
  {
    nom: "Produit interdit - Substances dangereuses",
    type: "affectation",
    conditions: JSON.stringify({ codeSH: { startsWith: "2903" } }), // Dérivés halogénés des hydrocarbures
    actions: JSON.stringify({ bloquer: true, scoreRisque: 100 }),
    priorite: 1,
    active: true,
  },
  {
    nom: "Pays à risque sanitaire élevé",
    type: "risque",
    conditions: JSON.stringify({ paysOrigine: { in: ["Inde", "Bangladesh", "Pakistan"] } }),
    actions: JSON.stringify({ scoreRisque: 40, controleObligatoire: "physique" }),
    priorite: 2,
    active: true,
  },
  {
    nom: "Produits pharmaceutiques - Contrôle systématique",
    type: "controle",
    conditions: JSON.stringify({ codeSH: { startsWith: "3004" } }),
    actions: JSON.stringify({ controleObligatoire: "analyse", organismeId: dmp.insertId }),
    priorite: 1,
    active: true,
  },
  {
    nom: "Valeur élevée - Contrôle renforcé",
    type: "risque",
    conditions: JSON.stringify({ valeurDouaniere: { greaterThan: 10000000 } }),
    actions: JSON.stringify({ scoreRisque: 30, controleObligatoire: "documentaire" }),
    priorite: 3,
    active: true,
  },
  {
    nom: "Produits alimentaires périssables",
    type: "affectation",
    conditions: JSON.stringify({ codeSH: { startsWith: ["0302", "0303", "0304", "0406"] } }),
    actions: JSON.stringify({ prioritaire: true, organismeId: onssa.insertId }),
    priorite: 2,
    active: true,
  },
]);

// Créer des contrôles documentaires de test
console.log("Creating test controles documentaires...");
await db.insert(schema.controlesDocumentaires).values([
  {
    dumId: dum1.insertId,
    controleurId: 1,
    statut: "en_cours",
    dateDebut: new Date("2025-01-16"),
  },
  {
    dumId: dum2.insertId,
    controleurId: 1,
    statut: "termine",
    dateDebut: new Date("2025-01-19"),
    dateFin: new Date("2025-01-20"),
    resultat: "conforme",
    observations: "Tous les documents sont conformes aux normes marocaines",
    certificatOrigine: true,
    factureCommerciale: true,
    listeColisage: true,
    certificatConformite: true,
  },
  {
    dumId: dum3.insertId,
    controleurId: 1,
    statut: "en_cours",
    dateDebut: new Date("2025-01-22"),
  },
]);

// Créer des contrôles physiques de test
console.log("Creating test controles physiques...");
await db.insert(schema.controlesPhysiques).values([
  {
    dumId: dum2.insertId,
    controleurId: 1,
    lieuVisite: "Entrepôt Ain Sebaâ, Casablanca",
    datePlanifiee: new Date("2025-01-21"),
    statut: "planifie",
  },
  {
    dumId: dum4.insertId,
    controleurId: 1,
    lieuVisite: "Port de Casablanca",
    datePlanifiee: new Date("2025-01-24"),
    dateRealisation: new Date("2025-01-24"),
    statut: "termine",
    resultat: "conforme",
    observations: "Inspection visuelle conforme, étiquetage correct",
    echantillonsPrelevement: false,
  },
  {
    dumId: dum5.insertId,
    controleurId: 1,
    lieuVisite: "Entrepôt pharmaceutique, Rabat",
    datePlanifiee: new Date("2025-01-25"),
    dateRealisation: new Date("2025-01-25"),
    statut: "termine",
    resultat: "analyse_requise",
    observations: "Prélèvement d'échantillons pour analyse en laboratoire",
    echantillonsPrelevement: true,
    nombreEchantillons: 3,
    typeEchantillons: "Échantillons de comprimés pour analyse de composition",
  },
]);

// Créer des analyses en laboratoire de test
console.log("Creating test controles analyse...");
await db.insert(schema.controlesAnalyse).values([
  {
    dumId: dum5.insertId,
    controlePhysiqueId: 3, // Lié au contrôle physique ci-dessus
    laboratoireNom: "Laboratoire National de Contrôle des Médicaments",
    numeroEchantillon: "LNCM-2025-001",
    typeAnalyse: "Analyse physico-chimique et microbiologique",
    dateEnvoi: new Date("2025-01-26"),
    dateReceptionPrevue: new Date("2025-02-02"),
    statut: "en_cours",
  },
  {
    dumId: dum2.insertId,
    laboratoireNom: "Laboratoire Régional d'Analyses et de Recherches de Casablanca",
    numeroEchantillon: "LRARC-2025-045",
    typeAnalyse: "Analyse microbiologique des produits alimentaires",
    dateEnvoi: new Date("2025-01-20"),
    dateReceptionPrevue: new Date("2025-01-27"),
    dateResultat: new Date("2025-01-27"),
    statut: "termine",
    resultat: "conforme",
    valeursAnalysees: JSON.stringify({
      "Coliformes totaux": "< 10 UFC/g",
      "E. coli": "Absence dans 25g",
      "Salmonella": "Absence dans 25g",
      "Listeria monocytogenes": "Absence dans 25g",
    }),
    rapportAnalyse: "Les analyses microbiologiques réalisées sur les échantillons de produits alimentaires montrent une conformité totale aux normes marocaines NM 08.0.000 et aux références du Codex Alimentarius. Tous les paramètres testés sont dans les limites acceptables.",
  },
  {
    dumId: dum6.insertId,
    laboratoireNom: "Laboratoire de Textile et Cuir de Casablanca",
    numeroEchantillon: "LTC-2025-112",
    typeAnalyse: "Test de solidité des couleurs et composition textile",
    dateEnvoi: new Date("2025-01-28"),
    dateReceptionPrevue: new Date("2025-02-04"),
    statut: "en_attente",
  },
]);

// Créer des historiques d'actions
console.log("Creating action history...");
await db.insert(schema.historiqueActions).values([
  {
    dumId: dum1.insertId,
    userId: 1,
    action: "Réception DUM",
    description: "DUM reçue via PortNet",
    createdAt: new Date("2025-01-15T08:30:00"),
  },
  {
    dumId: dum1.insertId,
    userId: 1,
    action: "Affectation organisme",
    description: `Affectée à EACCE (scénario: spécialisation)`,
    createdAt: new Date("2025-01-15T09:15:00"),
  },
  {
    dumId: dum2.insertId,
    userId: 1,
    action: "Réception DUM",
    description: "DUM reçue via PortNet",
    createdAt: new Date("2025-01-18T10:00:00"),
  },
  {
    dumId: dum2.insertId,
    userId: 1,
    action: "Affectation organisme",
    description: `Affectée à ONSSA (scénario: spécialisation)`,
    createdAt: new Date("2025-01-18T10:30:00"),
  },
  {
    dumId: dum2.insertId,
    userId: 1,
    action: "Contrôle documentaire",
    description: "Contrôle documentaire en cours",
    createdAt: new Date("2025-01-18T14:00:00"),
  },
]);

console.log("✅ Realistic data seeded successfully!");
console.log(`
📊 Summary:
- 4 organismes créés
- 10 DUM réalistes créées (ameublement, alimentaire, pharma, textile, électronique, etc.)
- 3 contrôles documentaires de test
- 3 contrôles physiques de test
- 3 analyses en laboratoire de test
- 5 règles métier configurées
- Historique d'actions initialisé
`);

await connection.end();
