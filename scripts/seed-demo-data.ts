/**
 * Script de génération de données de démonstration complètes
 * pour le système SCI (Système de Contrôle à l'Importation)
 */

import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "../drizzle/schema";

const DATABASE_URL = process.env.DATABASE_URL || "";

async function main() {
  console.log("🚀 Démarrage de la génération des données de démonstration...\n");

  const connection = await mysql.createConnection(DATABASE_URL);
  const db = drizzle(connection, { schema, mode: "default" });

  // ============================================================================
  // 1. ORGANISMES DE CONTRÔLE
  // ============================================================================
  console.log("📋 Vérification des organismes de contrôle...");
  
  const existingOrganismes = await db.select().from(schema.organismes);
  
  if (existingOrganismes.length === 0) {
    console.log("   Création des organismes de contrôle...");
    await db.insert(schema.organismes).values([
      {
        code: "ONSSA",
        nom: "Office National de Sécurité Sanitaire des Produits Alimentaires",
        type: "sanitaire",
        adresse: "Avenue Hadj Ahmed Cherkaoui, Agdal, Rabat",
        telephone: "+212 537 676 500",
        email: "contact@onssa.gov.ma",
        actif: true,
      },
      {
        code: "EACCE",
        nom: "Établissement Autonome de Contrôle et de Coordination des Exportations",
        type: "qualite",
        adresse: "72, Angle Bd Rachidi et Rue Jaâfar Assadik, Casablanca",
        telephone: "+212 522 302 030",
        email: "contact@eacce.org.ma",
        actif: true,
      },
      {
        code: "ONP",
        nom: "Office National des Pêches",
        type: "veterinaire",
        adresse: "13, Boulevard Moulay Youssef, Casablanca",
        telephone: "+212 522 240 551",
        email: "contact@onp.ma",
        actif: true,
      },
      {
        code: "DMP",
        nom: "Direction des Médicaments et de la Pharmacie",
        type: "sanitaire",
        adresse: "Rue Lamfadel Cherkaoui, Rabat",
        telephone: "+212 537 761 212",
        email: "dmp@sante.gov.ma",
        actif: true,
      },
      {
        code: "IMANOR",
        nom: "Institut Marocain de Normalisation",
        type: "qualite",
        adresse: "Angle Avenue Kamal Zebdi et Rue Dadi, Rabat",
        telephone: "+212 537 576 852",
        email: "contact@imanor.gov.ma",
        actif: true,
      },
    ]);
    console.log("   ✅ 5 organismes créés");
  } else {
    console.log(`   ✅ ${existingOrganismes.length} organismes existants`);
  }

  // Récupérer les organismes pour les références
  const organismes = await db.select().from(schema.organismes);
  const onssa = organismes.find(o => o.code === "ONSSA");
  const eacce = organismes.find(o => o.code === "EACCE");
  const onp = organismes.find(o => o.code === "ONP");
  const dmp = organismes.find(o => o.code === "DMP");
  const imanor = organismes.find(o => o.code === "IMANOR");

  // ============================================================================
  // 2. SUPPRESSION DES ANCIENNES DONNÉES DE DÉMONSTRATION
  // ============================================================================
  console.log("\n🗑️  Nettoyage des anciennes données de démonstration...");
  
  try {
    await connection.execute("DELETE FROM notifications");
    await connection.execute("DELETE FROM messages");
    await connection.execute("DELETE FROM demandes_documents");
    await connection.execute("DELETE FROM mises_en_conformite");
    await connection.execute("DELETE FROM controles_analyse");
    await connection.execute("DELETE FROM controles_physiques");
    await connection.execute("DELETE FROM controles_documentaires");
    await connection.execute("DELETE FROM historique_dum");
    await connection.execute("DELETE FROM dums");
    console.log("   ✅ Anciennes données supprimées");
  } catch (e) {
    console.log("   ⚠️ Certaines tables n'existent pas encore, continuation...");
  }

  // ============================================================================
  // 3. CRÉATION DES DUM DE DÉMONSTRATION
  // ============================================================================
  console.log("\n📦 Création des DUM de démonstration...");

  const dumsData = [
    // DUM EN ATTENTE (3)
    {
      numeroDUM: "DUM-2026-000001",
      dateReception: new Date("2026-01-01"),
      bureauDouane: "Casablanca Port",
      importateurNom: "FRUITS IMPORT MAROC SARL",
      importateurICE: "001234567890123",
      descriptionMarchandise: "Oranges fraîches Valencia - Calibre 4/5 - Caisses de 15kg",
      codeSH: "0805100000",
      paysOrigine: "ES",
      poids: "25000",
      valeurDouaniere: "187500",
      statut: "en_attente" as const,
      prioritaire: false,
      scoreRisque: 35,
      niveauRisque: "faible" as const,
    },
    {
      numeroDUM: "DUM-2026-000002",
      dateReception: new Date("2026-01-01"),
      bureauDouane: "Tanger Med",
      importateurNom: "TEXTILE NORD SARL",
      importateurICE: "001234567890124",
      descriptionMarchandise: "Tissus en coton imprimé - Rouleaux de 50m - Largeur 150cm",
      codeSH: "5208310000",
      paysOrigine: "CN",
      poids: "8500",
      valeurDouaniere: "425000",
      statut: "en_attente" as const,
      prioritaire: true,
      scoreRisque: 55,
      niveauRisque: "moyen" as const,
    },
    {
      numeroDUM: "DUM-2026-000003",
      dateReception: new Date("2026-01-01"),
      bureauDouane: "Casablanca Aéroport",
      importateurNom: "TECH SOLUTIONS MAROC",
      importateurICE: "001234567890125",
      descriptionMarchandise: "Composants électroniques - Circuits intégrés et microprocesseurs",
      codeSH: "8542310000",
      paysOrigine: "TW",
      poids: "250",
      valeurDouaniere: "1250000",
      statut: "en_attente" as const,
      prioritaire: false,
      scoreRisque: 25,
      niveauRisque: "faible" as const,
    },

    // DUM AFFECTÉES (3)
    {
      numeroDUM: "DUM-2025-000201",
      dateReception: new Date("2025-12-28"),
      bureauDouane: "Casablanca Port",
      importateurNom: "AGRO-BIO MAROC",
      importateurICE: "001234567890126",
      descriptionMarchandise: "Huile d'olive extra vierge bio - Bidons de 5L",
      codeSH: "1509100000",
      paysOrigine: "TN",
      poids: "12000",
      valeurDouaniere: "480000",
      statut: "affectee" as const,
      prioritaire: false,
      scoreRisque: 40,
      niveauRisque: "moyen" as const,
      organismeId: onssa?.id,
      dateAffectation: new Date("2025-12-29"),
    },
    {
      numeroDUM: "DUM-2025-000202",
      dateReception: new Date("2025-12-28"),
      bureauDouane: "Tanger Med",
      importateurNom: "PHARMA GLOBAL MAROC",
      importateurICE: "001234567890127",
      descriptionMarchandise: "Paracétamol 500mg - Boîtes de 100 comprimés",
      codeSH: "3004909900",
      paysOrigine: "IN",
      poids: "5000",
      valeurDouaniere: "750000",
      statut: "affectee" as const,
      prioritaire: true,
      scoreRisque: 70,
      niveauRisque: "eleve" as const,
      organismeId: dmp?.id,
      dateAffectation: new Date("2025-12-29"),
    },
    {
      numeroDUM: "DUM-2025-000203",
      dateReception: new Date("2025-12-29"),
      bureauDouane: "Agadir Port",
      importateurNom: "PECHE ATLANTIQUE SARL",
      importateurICE: "001234567890128",
      descriptionMarchandise: "Crevettes congelées - Calibre 30/40 - Cartons de 2kg",
      codeSH: "0306171100",
      paysOrigine: "EC",
      poids: "8000",
      valeurDouaniere: "640000",
      statut: "affectee" as const,
      prioritaire: false,
      scoreRisque: 60,
      niveauRisque: "moyen" as const,
      organismeId: onp?.id,
      dateAffectation: new Date("2025-12-30"),
    },

    // DUM EN CONTRÔLE DOCUMENTAIRE (3)
    {
      numeroDUM: "DUM-2025-000301",
      dateReception: new Date("2025-12-20"),
      bureauDouane: "Casablanca Port",
      importateurNom: "LAIT & FROMAGE IMPORT",
      importateurICE: "001234567890129",
      descriptionMarchandise: "Fromage Gouda affiné - Meules de 4kg sous vide",
      codeSH: "0406900000",
      paysOrigine: "NL",
      poids: "6000",
      valeurDouaniere: "360000",
      statut: "controle_documentaire" as const,
      prioritaire: false,
      scoreRisque: 45,
      niveauRisque: "moyen" as const,
      organismeId: onssa?.id,
      dateAffectation: new Date("2025-12-21"),
    },
    {
      numeroDUM: "DUM-2025-000302",
      dateReception: new Date("2025-12-21"),
      bureauDouane: "Tanger Med",
      importateurNom: "COSMETIQUES ORIENT",
      importateurICE: "001234567890130",
      descriptionMarchandise: "Crèmes hydratantes visage - Pots de 50ml",
      codeSH: "3304990000",
      paysOrigine: "FR",
      poids: "2500",
      valeurDouaniere: "625000",
      statut: "controle_documentaire" as const,
      prioritaire: false,
      scoreRisque: 50,
      niveauRisque: "moyen" as const,
      organismeId: dmp?.id,
      dateAffectation: new Date("2025-12-22"),
    },
    {
      numeroDUM: "DUM-2025-000303",
      dateReception: new Date("2025-12-22"),
      bureauDouane: "Casablanca Port",
      importateurNom: "MATERIAUX CONSTRUCTION PLUS",
      importateurICE: "001234567890131",
      descriptionMarchandise: "Ciment Portland CEM I 42.5 - Sacs de 50kg",
      codeSH: "2523290000",
      paysOrigine: "TR",
      poids: "50000",
      valeurDouaniere: "250000",
      statut: "controle_documentaire" as const,
      prioritaire: false,
      scoreRisque: 30,
      niveauRisque: "faible" as const,
      organismeId: imanor?.id,
      dateAffectation: new Date("2025-12-23"),
    },

    // DUM EN CONTRÔLE PHYSIQUE (3)
    {
      numeroDUM: "DUM-2025-000401",
      dateReception: new Date("2025-12-15"),
      bureauDouane: "Casablanca Port",
      importateurNom: "VIANDES PREMIUM MAROC",
      importateurICE: "001234567890132",
      descriptionMarchandise: "Viande bovine congelée - Quartiers avant - Cartons de 25kg",
      codeSH: "0202300000",
      paysOrigine: "BR",
      poids: "15000",
      valeurDouaniere: "900000",
      statut: "controle_physique" as const,
      prioritaire: true,
      scoreRisque: 75,
      niveauRisque: "eleve" as const,
      organismeId: onssa?.id,
      dateAffectation: new Date("2025-12-16"),
    },
    {
      numeroDUM: "DUM-2025-000402",
      dateReception: new Date("2025-12-16"),
      bureauDouane: "Tanger Med",
      importateurNom: "AUTO PIECES EXPRESS",
      importateurICE: "001234567890133",
      descriptionMarchandise: "Pièces détachées automobiles - Filtres et plaquettes de frein",
      codeSH: "8708309900",
      paysOrigine: "DE",
      poids: "3500",
      valeurDouaniere: "525000",
      statut: "controle_physique" as const,
      prioritaire: false,
      scoreRisque: 40,
      niveauRisque: "moyen" as const,
      organismeId: imanor?.id,
      dateAffectation: new Date("2025-12-17"),
    },
    {
      numeroDUM: "DUM-2025-000403",
      dateReception: new Date("2025-12-17"),
      bureauDouane: "Casablanca Aéroport",
      importateurNom: "JOUETS ENFANTS MAROC",
      importateurICE: "001234567890134",
      descriptionMarchandise: "Jouets en plastique - Assortiment figurines et jeux éducatifs",
      codeSH: "9503009900",
      paysOrigine: "CN",
      poids: "4000",
      valeurDouaniere: "320000",
      statut: "controle_physique" as const,
      prioritaire: true,
      scoreRisque: 65,
      niveauRisque: "eleve" as const,
      organismeId: imanor?.id,
      dateAffectation: new Date("2025-12-18"),
    },

    // DUM EN CONTRÔLE ANALYSE (3)
    {
      numeroDUM: "DUM-2025-000501",
      dateReception: new Date("2025-12-10"),
      bureauDouane: "Casablanca Port",
      importateurNom: "CHIMIE INDUSTRIELLE MAROC",
      importateurICE: "001234567890135",
      descriptionMarchandise: "Acide citrique monohydraté - Sacs de 25kg - Grade alimentaire",
      codeSH: "2918140000",
      paysOrigine: "CN",
      poids: "20000",
      valeurDouaniere: "180000",
      statut: "controle_analyse" as const,
      prioritaire: false,
      scoreRisque: 55,
      niveauRisque: "moyen" as const,
      organismeId: onssa?.id,
      dateAffectation: new Date("2025-12-11"),
    },
    {
      numeroDUM: "DUM-2025-000502",
      dateReception: new Date("2025-12-11"),
      bureauDouane: "Tanger Med",
      importateurNom: "SUPPLEMENTS SANTE SARL",
      importateurICE: "001234567890136",
      descriptionMarchandise: "Compléments alimentaires - Vitamines et minéraux - Gélules",
      codeSH: "2106909200",
      paysOrigine: "US",
      poids: "1500",
      valeurDouaniere: "450000",
      statut: "controle_analyse" as const,
      prioritaire: true,
      scoreRisque: 70,
      niveauRisque: "eleve" as const,
      organismeId: dmp?.id,
      dateAffectation: new Date("2025-12-12"),
    },
    {
      numeroDUM: "DUM-2025-000503",
      dateReception: new Date("2025-12-12"),
      bureauDouane: "Casablanca Port",
      importateurNom: "PEINTURES DECO MAROC",
      importateurICE: "001234567890137",
      descriptionMarchandise: "Peintures acryliques - Seaux de 15L - Couleurs assorties",
      codeSH: "3209100000",
      paysOrigine: "ES",
      poids: "18000",
      valeurDouaniere: "270000",
      statut: "controle_analyse" as const,
      prioritaire: false,
      scoreRisque: 45,
      niveauRisque: "moyen" as const,
      organismeId: imanor?.id,
      dateAffectation: new Date("2025-12-13"),
    },

    // DUM EN MISE EN CONFORMITÉ (2)
    {
      numeroDUM: "DUM-2025-000601",
      dateReception: new Date("2025-12-05"),
      bureauDouane: "Casablanca Port",
      importateurNom: "CONSERVES MEDITERRANEE",
      importateurICE: "001234567890138",
      descriptionMarchandise: "Conserves de thon à l'huile d'olive - Boîtes de 200g",
      codeSH: "1604141600",
      paysOrigine: "TH",
      poids: "10000",
      valeurDouaniere: "350000",
      statut: "mise_en_conformite" as const,
      prioritaire: true,
      scoreRisque: 80,
      niveauRisque: "eleve" as const,
      organismeId: onssa?.id,
      dateAffectation: new Date("2025-12-06"),
    },
    {
      numeroDUM: "DUM-2025-000602",
      dateReception: new Date("2025-12-06"),
      bureauDouane: "Tanger Med",
      importateurNom: "ELECTROMENAGER PLUS",
      importateurICE: "001234567890139",
      descriptionMarchandise: "Réfrigérateurs domestiques - Classe A++ - 350L",
      codeSH: "8418212000",
      paysOrigine: "TR",
      poids: "8500",
      valeurDouaniere: "680000",
      statut: "mise_en_conformite" as const,
      prioritaire: false,
      scoreRisque: 60,
      niveauRisque: "moyen" as const,
      organismeId: imanor?.id,
      dateAffectation: new Date("2025-12-07"),
    },

    // DUM CONFORMES (4)
    {
      numeroDUM: "DUM-2025-000701",
      dateReception: new Date("2025-11-25"),
      bureauDouane: "Casablanca Port",
      importateurNom: "CAFE TORREFACTION MAROC",
      importateurICE: "001234567890140",
      descriptionMarchandise: "Café vert Arabica - Sacs de 60kg - Grade SHB",
      codeSH: "0901110000",
      paysOrigine: "CO",
      poids: "18000",
      valeurDouaniere: "540000",
      statut: "conforme" as const,
      prioritaire: false,
      scoreRisque: 30,
      niveauRisque: "faible" as const,
      organismeId: onssa?.id,
      dateAffectation: new Date("2025-11-26"),
      decisionFinale: "conforme" as const,
      dateDecision: new Date("2025-12-05"),
    },
    {
      numeroDUM: "DUM-2025-000702",
      dateReception: new Date("2025-11-26"),
      bureauDouane: "Tanger Med",
      importateurNom: "MOBILIER DESIGN MAROC",
      importateurICE: "001234567890141",
      descriptionMarchandise: "Meubles de bureau en bois - Bureaux et armoires",
      codeSH: "9403300000",
      paysOrigine: "IT",
      poids: "12000",
      valeurDouaniere: "720000",
      statut: "conforme" as const,
      prioritaire: false,
      scoreRisque: 20,
      niveauRisque: "faible" as const,
      organismeId: eacce?.id,
      dateAffectation: new Date("2025-11-27"),
      decisionFinale: "conforme" as const,
      dateDecision: new Date("2025-12-06"),
    },
    {
      numeroDUM: "DUM-2025-000703",
      dateReception: new Date("2025-11-28"),
      bureauDouane: "Casablanca Aéroport",
      importateurNom: "INFORMATIQUE PRO MAROC",
      importateurICE: "001234567890142",
      descriptionMarchandise: "Ordinateurs portables - 15.6 pouces - Intel Core i7",
      codeSH: "8471300000",
      paysOrigine: "CN",
      poids: "500",
      valeurDouaniere: "1500000",
      statut: "conforme" as const,
      prioritaire: false,
      scoreRisque: 25,
      niveauRisque: "faible" as const,
      organismeId: imanor?.id,
      dateAffectation: new Date("2025-11-29"),
      decisionFinale: "conforme" as const,
      dateDecision: new Date("2025-12-08"),
    },
    {
      numeroDUM: "DUM-2025-000704",
      dateReception: new Date("2025-11-30"),
      bureauDouane: "Casablanca Port",
      importateurNom: "EPICES DU MONDE SARL",
      importateurICE: "001234567890143",
      descriptionMarchandise: "Épices moulues - Cumin, curcuma, paprika - Sachets de 1kg",
      codeSH: "0910910000",
      paysOrigine: "IN",
      poids: "5000",
      valeurDouaniere: "250000",
      statut: "conforme" as const,
      prioritaire: false,
      scoreRisque: 35,
      niveauRisque: "faible" as const,
      organismeId: onssa?.id,
      dateAffectation: new Date("2025-12-01"),
      decisionFinale: "conforme" as const,
      dateDecision: new Date("2025-12-10"),
    },

    // DUM NON CONFORMES (2)
    {
      numeroDUM: "DUM-2025-000801",
      dateReception: new Date("2025-11-20"),
      bureauDouane: "Casablanca Port",
      importateurNom: "PRODUITS LAITIERS IMPORT",
      importateurICE: "001234567890144",
      descriptionMarchandise: "Lait en poudre entier - Sacs de 25kg",
      codeSH: "0402210000",
      paysOrigine: "NZ",
      poids: "20000",
      valeurDouaniere: "600000",
      statut: "non_conforme" as const,
      prioritaire: true,
      scoreRisque: 85,
      niveauRisque: "eleve" as const,
      organismeId: onssa?.id,
      dateAffectation: new Date("2025-11-21"),
      decisionFinale: "non_conforme" as const,
      dateDecision: new Date("2025-11-28"),
      motifDecision: "Contamination bactériologique détectée - Salmonella et E.coli",
    },
    {
      numeroDUM: "DUM-2025-000802",
      dateReception: new Date("2025-11-22"),
      bureauDouane: "Tanger Med",
      importateurNom: "VETEMENTS MODE SARL",
      importateurICE: "001234567890145",
      descriptionMarchandise: "Vêtements pour enfants - T-shirts et pantalons - Coton",
      codeSH: "6109100000",
      paysOrigine: "BD",
      poids: "3000",
      valeurDouaniere: "180000",
      statut: "non_conforme" as const,
      prioritaire: false,
      scoreRisque: 75,
      niveauRisque: "eleve" as const,
      organismeId: imanor?.id,
      dateAffectation: new Date("2025-11-23"),
      decisionFinale: "non_conforme" as const,
      dateDecision: new Date("2025-11-30"),
      motifDecision: "Taux de formaldéhyde supérieur aux normes - Non conforme pour enfants",
    },

    // DUM ENLÈVEMENT CONDITIONNÉ (1)
    {
      numeroDUM: "DUM-2025-000901",
      dateReception: new Date("2025-11-15"),
      bureauDouane: "Casablanca Port",
      importateurNom: "BOISSONS IMPORT MAROC",
      importateurICE: "001234567890146",
      descriptionMarchandise: "Jus de fruits concentrés - Fûts de 200L - Orange et pomme",
      codeSH: "2009190000",
      paysOrigine: "BR",
      poids: "10000",
      valeurDouaniere: "200000",
      statut: "enlevement_conditionne" as const,
      prioritaire: false,
      scoreRisque: 50,
      niveauRisque: "moyen" as const,
      organismeId: onssa?.id,
      dateAffectation: new Date("2025-11-16"),
    },
  ];

  // Insérer les DUM
  for (const dumData of dumsData) {
    await db.insert(schema.dums).values(dumData);
  }
  console.log(`   ✅ ${dumsData.length} DUM créées`);

  // Récupérer les DUM créées pour les références
  const dums = await db.select().from(schema.dums);

  // ============================================================================
  // 4. CRÉATION DES NOTIFICATIONS
  // ============================================================================
  console.log("\n🔔 Création des notifications...");

  const notificationsData = [
    {
      userId: 0,
      type: "info",
      titre: "Nouvelle DUM reçue",
      message: "La DUM DUM-2026-000001 (Oranges fraîches) a été reçue et est en attente d'affectation.",
      lue: false,
      dateCreation: new Date("2026-01-01T08:00:00"),
    },
    {
      userId: 0,
      type: "warning",
      titre: "DUM prioritaire en attente",
      message: "La DUM DUM-2026-000002 (Tissus en coton) est marquée prioritaire et attend une affectation.",
      lue: false,
      dateCreation: new Date("2026-01-01T08:30:00"),
    },
    {
      userId: 0,
      type: "success",
      titre: "Contrôle terminé",
      message: "Le contrôle documentaire de la DUM DUM-2025-000701 (Café vert) est terminé avec succès.",
      lue: true,
      dateCreation: new Date("2025-11-28T14:00:00"),
    },
    {
      userId: 0,
      type: "error",
      titre: "Non-conformité détectée",
      message: "ALERTE: La DUM DUM-2025-000801 (Lait en poudre) présente une contamination bactériologique.",
      lue: false,
      dateCreation: new Date("2025-11-25T16:00:00"),
    },
    {
      userId: 0,
      type: "info",
      titre: "Mise en conformité en cours",
      message: "L'importateur CONSERVES MEDITERRANEE a initié les actions correctives pour la DUM DUM-2025-000601.",
      lue: true,
      dateCreation: new Date("2025-12-11T10:00:00"),
    },
  ];

  for (const notif of notificationsData) {
    await db.insert(schema.notifications).values(notif as any);
  }
  console.log(`   ✅ ${notificationsData.length} notifications créées`);

  // ============================================================================
  // RÉSUMÉ
  // ============================================================================
  console.log("\n" + "=".repeat(60));
  console.log("✅ GÉNÉRATION DES DONNÉES DE DÉMONSTRATION TERMINÉE");
  console.log("=".repeat(60));
  console.log("\nRésumé des données créées:");
  console.log(`  • ${dumsData.length} DUM avec statuts variés`);
  console.log(`  • ${notificationsData.length} notifications`);
  console.log("\nRépartition des DUM par statut:");
  console.log("  • En attente: 3");
  console.log("  • Affectées: 3");
  console.log("  • Contrôle documentaire: 3");
  console.log("  • Contrôle physique: 3");
  console.log("  • Contrôle analyse: 3");
  console.log("  • Mise en conformité: 2");
  console.log("  • Conformes: 4");
  console.log("  • Non conformes: 2");
  console.log("  • Enlèvement conditionné: 1");

  await connection.end();
  console.log("\n🎉 Script terminé avec succès!\n");
}

main().catch(console.error);
