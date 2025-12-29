import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import { eq } from "drizzle-orm";
import * as schema from "../drizzle/schema.ts";

const connection = await mysql.createConnection(process.env.DATABASE_URL);
const db = drizzle(connection, { schema, mode: "default" });

console.log("🌱 Début du seeding de la base de données...");

try {
  // 1. Créer des organismes de contrôle
  console.log("📦 Création des organismes...");
  
  const organismeIds = [];
  
  const onssa = await db.insert(schema.organismes).values({
    code: "ONSSA",
    nom: "Office National de Sécurité Sanitaire des Produits Alimentaires",
    type: "sanitaire",
    adresse: "Avenue Hadj Ahmed Cherkaoui, Agdal, Rabat",
    telephone: "+212 5 37 67 61 51",
    email: "contact@onssa.gov.ma",
    actif: true,
    chargeActuelle: 0,
    specialisations: JSON.stringify(["02", "03", "04", "07", "08", "16", "19", "20"]),
    zonesGeographiques: JSON.stringify(["Casablanca", "Rabat", "Tanger"]),
  });
  organismeIds.push(onssa[0].insertId);
  
  const eacce = await db.insert(schema.organismes).values({
    code: "EACCE",
    nom: "Établissement Autonome de Contrôle et de Coordination des Exportations",
    type: "qualite",
    adresse: "Angle Rue Bnou Majed Eljouhari et Rue Bnou Toumert, Casablanca",
    telephone: "+212 5 22 30 51 04",
    email: "info@eacce.org.ma",
    actif: true,
    chargeActuelle: 0,
    specialisations: JSON.stringify(["07", "08", "09", "20", "61", "62", "63"]),
    zonesGeographiques: JSON.stringify(["Casablanca", "Agadir"]),
  });
  organismeIds.push(eacce[0].insertId);
  
  const onp = await db.insert(schema.organismes).values({
    code: "ONP",
    nom: "Office National des Pêches",
    type: "sanitaire",
    adresse: "Nouveau Port de Pêche, Agadir",
    telephone: "+212 5 28 84 01 40",
    email: "contact@onp.ma",
    actif: true,
    chargeActuelle: 0,
    specialisations: JSON.stringify(["03", "15", "16"]),
    zonesGeographiques: JSON.stringify(["Agadir", "Casablanca", "Tanger"]),
  });
  organismeIds.push(onp[0].insertId);
  
  const dmp = await db.insert(schema.organismes).values({
    code: "DMP",
    nom: "Direction des Médicaments et de la Pharmacie",
    type: "sanitaire",
    adresse: "Rue Lamfadel Cherkaoui, Agdal, Rabat",
    telephone: "+212 5 37 68 64 90",
    email: "dmp@sante.gov.ma",
    actif: true,
    chargeActuelle: 0,
    specialisations: JSON.stringify(["30"]),
    zonesGeographiques: JSON.stringify(["Rabat", "Casablanca"]),
  });
  organismeIds.push(dmp[0].insertId);
  
  console.log(`✅ ${organismeIds.length} organismes créés`);
  
  // 2. Créer des DUM de test
  console.log("📋 Création des DUM...");
  
  const dumIds = [];
  
  // DUM 1 - En attente
  const dum1 = await db.insert(schema.dums).values({
    numeroDUM: "DUM-2024-001234",
    prioritaire: false,
    importateurNom: "Société Marocaine d'Import-Export",
    importateurICE: "001234567890123",
    importateurEmail: "import@smie.ma",
    descriptionMarchandise: "Fruits frais - Pommes Golden",
    codeSH: "0808.10",
    paysOrigine: "France",
    valeurDouaniere: "125000.00",
    poids: "25000.00",
    unite: "KG",
    bureauDouane: "Casablanca Port",
    lieuStockage: "Entrepôt frigorifique Zone Franche",
    statut: "en_attente",
    scoreRisque: 25,
    niveauRisque: "faible",
    documentsJoints: JSON.stringify([
      { nom: "Certificat phytosanitaire", url: "/docs/cert_phyto_001.pdf", type: "pdf" },
      { nom: "Facture commerciale", url: "/docs/facture_001.pdf", type: "pdf" }
    ]),
  });
  dumIds.push(dum1[0].insertId);
  
  // DUM 2 - Affectée
  const dum2 = await db.insert(schema.dums).values({
    numeroDUM: "DUM-2024-001235",
    prioritaire: true,
    importateurNom: "Pharma Distribution Maroc",
    importateurICE: "002345678901234",
    importateurEmail: "import@pharma-distrib.ma",
    descriptionMarchandise: "Médicaments - Antibiotiques",
    codeSH: "3004.20",
    paysOrigine: "Suisse",
    valeurDouaniere: "450000.00",
    poids: "500.00",
    unite: "KG",
    bureauDouane: "Aéroport Mohammed V",
    lieuStockage: "Entrepôt pharmaceutique certifié",
    statut: "affectee",
    organismeId: organismeIds[3], // DMP
    dateAffectation: new Date(),
    modeAffectation: "specialisation",
    scoreRisque: 15,
    niveauRisque: "faible",
    documentsJoints: JSON.stringify([
      { nom: "Certificat d'analyse", url: "/docs/cert_analyse_002.pdf", type: "pdf" },
      { nom: "Autorisation sanitaire", url: "/docs/auth_sanitaire_002.pdf", type: "pdf" }
    ]),
  });
  dumIds.push(dum2[0].insertId);
  
  // DUM 3 - Contrôle documentaire
  const dum3 = await db.insert(schema.dums).values({
    numeroDUM: "DUM-2024-001236",
    prioritaire: false,
    importateurNom: "Agro-Alimentaire du Nord",
    importateurICE: "003456789012345",
    importateurEmail: "contact@agro-nord.ma",
    descriptionMarchandise: "Produits laitiers - Fromages",
    codeSH: "0406.90",
    paysOrigine: "Espagne",
    valeurDouaniere: "85000.00",
    poids: "5000.00",
    unite: "KG",
    bureauDouane: "Tanger Med",
    lieuStockage: "Entrepôt frigorifique Tanger",
    statut: "controle_documentaire",
    organismeId: organismeIds[0], // ONSSA
    dateAffectation: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    modeAffectation: "rotation",
    scoreRisque: 45,
    niveauRisque: "moyen",
    documentsJoints: JSON.stringify([
      { nom: "Certificat vétérinaire", url: "/docs/cert_vet_003.pdf", type: "pdf" },
      { nom: "Liste de colisage", url: "/docs/colisage_003.pdf", type: "pdf" }
    ]),
  });
  dumIds.push(dum3[0].insertId);
  
  // DUM 4 - Conforme
  const dum4 = await db.insert(schema.dums).values({
    numeroDUM: "DUM-2024-001220",
    prioritaire: false,
    importateurNom: "Textile Import SA",
    importateurICE: "004567890123456",
    importateurEmail: "import@textile-sa.ma",
    descriptionMarchandise: "Vêtements en coton",
    codeSH: "6203.42",
    paysOrigine: "Turquie",
    valeurDouaniere: "320000.00",
    poids: "8000.00",
    unite: "KG",
    bureauDouane: "Casablanca Port",
    lieuStockage: "Entrepôt logistique Ain Sebaa",
    statut: "conforme",
    organismeId: organismeIds[1], // EACCE
    dateAffectation: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
    modeAffectation: "charge",
    scoreRisque: 20,
    niveauRisque: "faible",
    decisionFinale: "conforme",
    dateDecision: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    motifDecision: "Tous les contrôles sont conformes aux normes",
    documentsJoints: JSON.stringify([
      { nom: "Certificat d'origine", url: "/docs/cert_origine_004.pdf", type: "pdf" },
      { nom: "Facture commerciale", url: "/docs/facture_004.pdf", type: "pdf" }
    ]),
  });
  dumIds.push(dum4[0].insertId);
  
  // DUM 5 - Non conforme
  const dum5 = await db.insert(schema.dums).values({
    numeroDUM: "DUM-2024-001215",
    prioritaire: true,
    importateurNom: "Poissonnerie Atlantique",
    importateurICE: "005678901234567",
    importateurEmail: "import@poisson-atlantique.ma",
    descriptionMarchandise: "Poissons congelés - Sardines",
    codeSH: "0303.54",
    paysOrigine: "Mauritanie",
    valeurDouaniere: "95000.00",
    poids: "15000.00",
    unite: "KG",
    bureauDouane: "Agadir Port",
    lieuStockage: "Entrepôt frigorifique Port Agadir",
    statut: "non_conforme",
    organismeId: organismeIds[2], // ONP
    dateAffectation: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
    modeAffectation: "specialisation",
    scoreRisque: 75,
    niveauRisque: "eleve",
    decisionFinale: "non_conforme",
    dateDecision: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    motifDecision: "Température de conservation non conforme, risque sanitaire",
    documentsJoints: JSON.stringify([
      { nom: "Certificat sanitaire", url: "/docs/cert_sanitaire_005.pdf", type: "pdf" }
    ]),
  });
  dumIds.push(dum5[0].insertId);
  
  console.log(`✅ ${dumIds.length} DUM créées`);
  
  // 3. Mettre à jour la charge des organismes
  console.log("🔄 Mise à jour de la charge des organismes...");
  
  await db.update(schema.organismes)
    .set({ chargeActuelle: 2 })
    .where(eq(schema.organismes.id, organismeIds[0]));
  
  await db.update(schema.organismes)
    .set({ chargeActuelle: 1 })
    .where(eq(schema.organismes.id, organismeIds[1]));
  
  await db.update(schema.organismes)
    .set({ chargeActuelle: 1 })
    .where(eq(schema.organismes.id, organismeIds[2]));
  
  await db.update(schema.organismes)
    .set({ chargeActuelle: 1 })
    .where(eq(schema.organismes.id, organismeIds[3]));
  
  console.log("✅ Charge des organismes mise à jour");
  
  // 4. Créer des règles métier
  console.log("⚙️ Création des règles métier...");
  
  await db.insert(schema.reglesMetier).values({
    nom: "Affectation prioritaire médicaments",
    description: "Les médicaments doivent être affectés en priorité à la DMP",
    type: "affectation",
    actif: true,
    priorite: 100,
    conditions: JSON.stringify([
      { champ: "codeSH", operateur: "startsWith", valeur: "30" }
    ]),
    actions: JSON.stringify([
      { type: "affecter", parametres: { organismeCode: "DMP" } }
    ]),
  });
  
  await db.insert(schema.reglesMetier).values({
    nom: "Contrôle renforcé produits alimentaires",
    description: "Les produits alimentaires avec score de risque élevé nécessitent un contrôle physique",
    type: "controle",
    actif: true,
    priorite: 90,
    conditions: JSON.stringify([
      { champ: "codeSH", operateur: "in", valeur: ["02", "03", "04", "07", "08"] },
      { champ: "scoreRisque", operateur: ">=", valeur: 50 }
    ]),
    actions: JSON.stringify([
      { type: "controlePhysique", parametres: { obligatoire: true } }
    ]),
  });
  
  await db.insert(schema.reglesMetier).values({
    nom: "Affectation géographique",
    description: "Affecter selon la zone géographique du bureau de douane",
    type: "affectation",
    actif: true,
    priorite: 50,
    conditions: JSON.stringify([
      { champ: "bureauDouane", operateur: "contains", valeur: "Agadir" }
    ]),
    actions: JSON.stringify([
      { type: "affecter", parametres: { zone: "Agadir" } }
    ]),
  });
  
  console.log("✅ 3 règles métier créées");
  
  console.log("\n🎉 Seeding terminé avec succès !");
  console.log(`\n📊 Résumé :`);
  console.log(`   - ${organismeIds.length} organismes de contrôle`);
  console.log(`   - ${dumIds.length} DUM de test`);
  console.log(`   - 3 règles métier`);
  console.log(`\n✨ La base de données est prête à être utilisée !`);
  
} catch (error) {
  console.error("❌ Erreur lors du seeding:", error);
  process.exit(1);
} finally {
  await connection.end();
}
