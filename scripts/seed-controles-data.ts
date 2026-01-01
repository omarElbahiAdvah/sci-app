/**
 * Script de génération des données de contrôle pour le SCI
 * Crée des contrôles documentaires, physiques, analyses et mises en conformité
 * avec un scénario représentatif du workflow complet
 */

import { db } from "../server/db";
import { 
  controlesDocumentaires, 
  controlesPhysiques, 
  controlesAnalyse, 
  misesEnConformite,
  historiqueActions,
  dums
} from "../drizzle/schema";
import { eq } from "drizzle-orm";

async function seedControlesData() {
  console.log("🔄 Génération des données de contrôle...\n");

  // Récupérer les DUM existantes pour les lier aux contrôles
  const existingDums = await db.select().from(dums);
  console.log(`📋 ${existingDums.length} DUM trouvées\n`);

  // ============================================================================
  // CONTRÔLES DOCUMENTAIRES
  // ============================================================================
  console.log("📄 Création des contrôles documentaires...");

  const controlesDocData = [
    // DUM en contrôle documentaire - conforme
    {
      dumId: existingDums.find(d => d.statut === "controle_documentaire")?.id || 1,
      controleurId: 1,
      dateDebut: new Date("2025-12-20"),
      dateFin: new Date("2025-12-21"),
      statut: "termine" as const,
      certificatOrigine: true,
      factureCommerciale: true,
      listeColisage: true,
      certificatConformite: true,
      autresDocuments: JSON.stringify(["Certificat sanitaire", "Attestation d'origine"]),
      resultat: "conforme" as const,
      observations: "Tous les documents sont conformes et en règle. Certificat d'origine vérifié auprès de la chambre de commerce du pays exportateur.",
      anomaliesDetectees: JSON.stringify([]),
    },
    // DUM nécessitant contrôle physique
    {
      dumId: existingDums.find(d => d.statut === "controle_physique")?.id || 2,
      controleurId: 1,
      dateDebut: new Date("2025-12-18"),
      dateFin: new Date("2025-12-19"),
      statut: "termine" as const,
      certificatOrigine: true,
      factureCommerciale: true,
      listeColisage: false,
      certificatConformite: true,
      autresDocuments: JSON.stringify(["Certificat phytosanitaire"]),
      resultat: "controle_physique_requis" as const,
      observations: "Liste de colisage incomplète. Poids déclaré ne correspond pas aux documents. Contrôle physique recommandé pour vérification.",
      anomaliesDetectees: JSON.stringify([
        { type: "document_manquant", description: "Liste de colisage incomplète" },
        { type: "incoherence", description: "Écart de poids entre facture et certificat" }
      ]),
    },
    // DUM non conforme documentairement
    {
      dumId: existingDums.find(d => d.statut === "mise_en_conformite")?.id || 3,
      controleurId: 1,
      dateDebut: new Date("2025-12-15"),
      dateFin: new Date("2025-12-16"),
      statut: "termine" as const,
      certificatOrigine: false,
      factureCommerciale: true,
      listeColisage: true,
      certificatConformite: false,
      autresDocuments: JSON.stringify([]),
      resultat: "non_conforme" as const,
      observations: "Certificat d'origine manquant. Certificat de conformité expiré depuis 3 mois. Mise en conformité requise.",
      anomaliesDetectees: JSON.stringify([
        { type: "document_manquant", description: "Certificat d'origine absent" },
        { type: "document_expire", description: "Certificat de conformité expiré le 15/09/2025" }
      ]),
    },
    // Contrôle en cours
    {
      dumId: existingDums.find(d => d.numeroDUM?.includes("2025-000301"))?.id || 4,
      controleurId: 1,
      dateDebut: new Date("2025-12-28"),
      dateFin: null,
      statut: "en_cours" as const,
      certificatOrigine: true,
      factureCommerciale: true,
      listeColisage: false,
      certificatConformite: false,
      autresDocuments: JSON.stringify([]),
      resultat: null,
      observations: "Vérification en cours. En attente de documents complémentaires de l'importateur.",
      anomaliesDetectees: JSON.stringify([]),
    },
    // Autre contrôle conforme
    {
      dumId: existingDums.find(d => d.statut === "conforme")?.id || 5,
      controleurId: 1,
      dateDebut: new Date("2025-12-10"),
      dateFin: new Date("2025-12-11"),
      statut: "termine" as const,
      certificatOrigine: true,
      factureCommerciale: true,
      listeColisage: true,
      certificatConformite: true,
      autresDocuments: JSON.stringify(["Certificat d'analyse", "Fiche technique produit"]),
      resultat: "conforme" as const,
      observations: "Dossier complet et conforme. Tous les documents sont authentiques et valides.",
      anomaliesDetectees: JSON.stringify([]),
    },
  ];

  for (const ctrl of controlesDocData) {
    if (ctrl.dumId) {
      await db.insert(controlesDocumentaires).values(ctrl);
    }
  }
  console.log(`   ✅ ${controlesDocData.length} contrôles documentaires créés\n`);

  // ============================================================================
  // CONTRÔLES PHYSIQUES
  // ============================================================================
  console.log("📦 Création des contrôles physiques...");

  const controlesPhysData = [
    // Contrôle physique terminé - conforme
    {
      dumId: existingDums.find(d => d.numeroDUM?.includes("2025-000401"))?.id || 1,
      controleurId: 1,
      datePlanifiee: new Date("2025-12-16"),
      lieuVisite: "Port de Casablanca - Zone de dédouanement A",
      statut: "termine" as const,
      dateRealisation: new Date("2025-12-16"),
      heureDebut: "09:00",
      heureFin: "11:30",
      echantillonsPrelevement: true,
      nombreEchantillons: 3,
      typeEchantillons: "Viande bovine congelée - 3 échantillons de 500g chacun prélevés sur différents lots",
      resultat: "analyse_requise" as const,
      observations: "Inspection visuelle satisfaisante. Température de conservation conforme (-18°C). Échantillons prélevés pour analyse microbiologique au laboratoire ONSSA.",
      anomaliesDetectees: JSON.stringify([]),
      photosInspection: JSON.stringify([
        { url: "/uploads/inspection_001.jpg", description: "Vue générale du conteneur" },
        { url: "/uploads/inspection_002.jpg", description: "Étiquetage des cartons" },
        { url: "/uploads/inspection_003.jpg", description: "Prélèvement d'échantillons" }
      ]),
    },
    // Contrôle physique avec anomalies
    {
      dumId: existingDums.find(d => d.numeroDUM?.includes("2025-000403"))?.id || 2,
      controleurId: 1,
      datePlanifiee: new Date("2025-12-18"),
      lieuVisite: "Entrepôt sous douane - Zone industrielle Tanger",
      statut: "termine" as const,
      dateRealisation: new Date("2025-12-18"),
      heureDebut: "14:00",
      heureFin: "16:45",
      echantillonsPrelevement: true,
      nombreEchantillons: 5,
      typeEchantillons: "Jouets en plastique - 5 échantillons de différentes références pour tests de sécurité",
      resultat: "non_conforme" as const,
      observations: "Plusieurs anomalies détectées : étiquetage non conforme à la réglementation marocaine, absence de marquage CE sur certains articles, petites pièces détachables sur jouets destinés aux moins de 3 ans.",
      anomaliesDetectees: JSON.stringify([
        { type: "etiquetage", description: "Étiquetage en langue étrangère uniquement, pas d'arabe ni de français" },
        { type: "securite", description: "Absence de marquage CE sur 30% des articles" },
        { type: "securite_critique", description: "Petites pièces détachables sur jouets 0-3 ans - risque d'étouffement" }
      ]),
      photosInspection: JSON.stringify([
        { url: "/uploads/inspection_004.jpg", description: "Étiquetage non conforme" },
        { url: "/uploads/inspection_005.jpg", description: "Pièces détachables dangereuses" }
      ]),
    },
    // Contrôle physique planifié
    {
      dumId: existingDums.find(d => d.numeroDUM?.includes("2025-000402"))?.id || 3,
      controleurId: 1,
      datePlanifiee: new Date("2026-01-03"),
      lieuVisite: "Port de Tanger Med - Terminal conteneurs",
      statut: "planifie" as const,
      dateRealisation: null,
      heureDebut: null,
      heureFin: null,
      echantillonsPrelevement: false,
      nombreEchantillons: null,
      typeEchantillons: null,
      resultat: null,
      observations: "Inspection planifiée pour vérification des équipements électroniques. Prévoir équipement de test.",
      anomaliesDetectees: JSON.stringify([]),
      photosInspection: JSON.stringify([]),
    },
    // Contrôle physique en cours
    {
      dumId: existingDums.find(d => d.numeroDUM?.includes("2025-000501"))?.id || 4,
      controleurId: 1,
      datePlanifiee: new Date("2025-12-30"),
      lieuVisite: "Aéroport Mohammed V - Zone fret",
      statut: "en_cours" as const,
      dateRealisation: new Date("2025-12-30"),
      heureDebut: "10:00",
      heureFin: null,
      echantillonsPrelevement: true,
      nombreEchantillons: 2,
      typeEchantillons: "Produits cosmétiques - Crèmes et lotions pour analyse dermatologique",
      resultat: null,
      observations: "Inspection en cours. Premiers échantillons prélevés, en attente de finalisation.",
      anomaliesDetectees: JSON.stringify([]),
      photosInspection: JSON.stringify([
        { url: "/uploads/inspection_006.jpg", description: "Palette de produits cosmétiques" }
      ]),
    },
    // Contrôle physique conforme
    {
      dumId: existingDums.find(d => d.statut === "conforme" && d.numeroDUM?.includes("2025-000101"))?.id || 5,
      controleurId: 1,
      datePlanifiee: new Date("2025-12-05"),
      lieuVisite: "Port de Casablanca - Magasin sous douane B",
      statut: "termine" as const,
      dateRealisation: new Date("2025-12-05"),
      heureDebut: "08:30",
      heureFin: "10:00",
      echantillonsPrelevement: false,
      nombreEchantillons: 0,
      typeEchantillons: null,
      resultat: "conforme" as const,
      observations: "Marchandise conforme à la déclaration. Quantités et qualité vérifiées. Aucune anomalie détectée.",
      anomaliesDetectees: JSON.stringify([]),
      photosInspection: JSON.stringify([
        { url: "/uploads/inspection_007.jpg", description: "Marchandise conforme" }
      ]),
    },
  ];

  for (const ctrl of controlesPhysData) {
    if (ctrl.dumId) {
      await db.insert(controlesPhysiques).values(ctrl);
    }
  }
  console.log(`   ✅ ${controlesPhysData.length} contrôles physiques créés\n`);

  // ============================================================================
  // CONTRÔLES D'ANALYSE EN LABORATOIRE
  // ============================================================================
  console.log("🔬 Création des contrôles d'analyse...");

  const controlesAnalyseData = [
    // Analyse terminée - conforme
    {
      dumId: existingDums.find(d => d.numeroDUM?.includes("2025-000501"))?.id || 1,
      controlePhysiqueId: 1,
      laboratoireNom: "Laboratoire National de Contrôle des Médicaments et Produits de Santé",
      numeroEchantillon: "LNCM-2025-001234",
      typeAnalyse: "Analyse microbiologique et physico-chimique",
      dateEnvoi: new Date("2025-12-17"),
      dateReceptionPrevue: new Date("2025-12-24"),
      statut: "termine" as const,
      dateResultat: new Date("2025-12-23"),
      resultat: "conforme" as const,
      valeursAnalysees: JSON.stringify({
        "Charge microbienne totale": { valeur: "< 100 UFC/g", norme: "< 1000 UFC/g", conforme: true },
        "Coliformes totaux": { valeur: "Absence", norme: "Absence", conforme: true },
        "pH": { valeur: "6.8", norme: "6.0-7.5", conforme: true },
        "Métaux lourds (Pb)": { valeur: "< 0.5 ppm", norme: "< 10 ppm", conforme: true }
      }),
      rapportAnalyse: "Échantillon conforme aux normes en vigueur. Tous les paramètres analysés sont dans les limites acceptables. Produit apte à la mise sur le marché.",
      documentResultat: "/uploads/rapport_analyse_001.pdf",
    },
    // Analyse terminée - non conforme
    {
      dumId: existingDums.find(d => d.numeroDUM?.includes("2025-000502"))?.id || 2,
      controlePhysiqueId: 2,
      laboratoireNom: "Laboratoire Officiel d'Analyses et de Recherches Chimiques (LOARC)",
      numeroEchantillon: "LOARC-2025-005678",
      typeAnalyse: "Analyse de composition et recherche de substances interdites",
      dateEnvoi: new Date("2025-12-12"),
      dateReceptionPrevue: new Date("2025-12-19"),
      statut: "termine" as const,
      dateResultat: new Date("2025-12-18"),
      resultat: "non_conforme" as const,
      valeursAnalysees: JSON.stringify({
        "Vitamine D": { valeur: "2500 UI/dose", norme: "< 800 UI/dose", conforme: false },
        "Vitamine A": { valeur: "1200 µg/dose", norme: "< 800 µg/dose", conforme: false },
        "Fer": { valeur: "18 mg/dose", norme: "< 14 mg/dose", conforme: false },
        "Additifs colorants": { valeur: "E110 détecté", norme: "Non autorisé", conforme: false }
      }),
      rapportAnalyse: "Échantillon NON CONFORME. Surdosage en vitamines D et A dépassant les limites autorisées. Présence d'additif colorant E110 non autorisé dans les compléments alimentaires au Maroc. Produit impropre à la commercialisation en l'état.",
      documentResultat: "/uploads/rapport_analyse_002.pdf",
    },
    // Analyse en cours
    {
      dumId: existingDums.find(d => d.numeroDUM?.includes("2025-000401"))?.id || 3,
      controlePhysiqueId: 1,
      laboratoireNom: "Laboratoire ONSSA - Contrôle Sanitaire des Aliments",
      numeroEchantillon: "ONSSA-2025-009012",
      typeAnalyse: "Analyse microbiologique viande - Recherche pathogènes",
      dateEnvoi: new Date("2025-12-17"),
      dateReceptionPrevue: new Date("2025-12-31"),
      statut: "en_cours" as const,
      dateResultat: null,
      resultat: null,
      valeursAnalysees: JSON.stringify({}),
      rapportAnalyse: null,
      documentResultat: null,
    },
    // Analyse en attente
    {
      dumId: existingDums.find(d => d.numeroDUM?.includes("2025-000503"))?.id || 4,
      controlePhysiqueId: null,
      laboratoireNom: "Institut Pasteur du Maroc",
      numeroEchantillon: "IPM-2025-003456",
      typeAnalyse: "Analyse bactériologique produits laitiers",
      dateEnvoi: new Date("2025-12-28"),
      dateReceptionPrevue: new Date("2026-01-10"),
      statut: "en_attente" as const,
      dateResultat: null,
      resultat: null,
      valeursAnalysees: JSON.stringify({}),
      rapportAnalyse: null,
      documentResultat: null,
    },
    // Autre analyse conforme
    {
      dumId: existingDums.find(d => d.statut === "conforme")?.id || 5,
      controlePhysiqueId: 5,
      laboratoireNom: "Laboratoire IMANOR",
      numeroEchantillon: "IMANOR-2025-007890",
      typeAnalyse: "Essais de conformité aux normes marocaines",
      dateEnvoi: new Date("2025-12-06"),
      dateReceptionPrevue: new Date("2025-12-13"),
      statut: "termine" as const,
      dateResultat: new Date("2025-12-12"),
      resultat: "conforme" as const,
      valeursAnalysees: JSON.stringify({
        "Résistance mécanique": { valeur: "Conforme NM", norme: "NM 03.7.001", conforme: true },
        "Étiquetage": { valeur: "Conforme", norme: "NM 08.0.000", conforme: true },
        "Composition": { valeur: "Conforme", norme: "Déclaration", conforme: true }
      }),
      rapportAnalyse: "Produit conforme aux normes marocaines applicables. Certification possible.",
      documentResultat: "/uploads/rapport_analyse_003.pdf",
    },
  ];

  for (const ctrl of controlesAnalyseData) {
    if (ctrl.dumId) {
      await db.insert(controlesAnalyse).values(ctrl);
    }
  }
  console.log(`   ✅ ${controlesAnalyseData.length} contrôles d'analyse créés\n`);

  // ============================================================================
  // MISES EN CONFORMITÉ
  // ============================================================================
  console.log("⚠️ Création des mises en conformité...");

  const misesEnConformiteData = [
    // Mise en conformité en cours
    {
      dumId: existingDums.find(d => d.statut === "mise_en_conformite")?.id || 1,
      typeNonConformite: "Documents manquants",
      descriptionNonConformite: "Certificat d'origine manquant et certificat de conformité expiré. L'importateur doit fournir les documents valides.",
      gravite: "majeure" as const,
      actionsCorrectives: "1. Fournir un certificat d'origine authentifié par la chambre de commerce du pays exportateur\n2. Obtenir un nouveau certificat de conformité valide\n3. Soumettre les documents pour vérification dans un délai de 15 jours",
      delaiConformite: new Date("2026-01-15"),
      statut: "en_cours" as const,
      dateVerification: null,
      resultatVerification: null,
      observationsVerification: null,
      enlevementConditionne: false,
      conditionsEnlevement: null,
    },
    // Mise en conformité - conforme après correction
    {
      dumId: existingDums.find(d => d.statut === "conforme" && d.numeroDUM?.includes("2025-000102"))?.id || 2,
      typeNonConformite: "Étiquetage non conforme",
      descriptionNonConformite: "Étiquetage des produits uniquement en langue étrangère. Absence d'informations en arabe et français comme requis par la réglementation.",
      gravite: "mineure" as const,
      actionsCorrectives: "Ré-étiquetage de l'ensemble des produits avec étiquettes conformes incluant:\n- Dénomination du produit en arabe et français\n- Pays d'origine\n- Date de péremption\n- Composition\n- Coordonnées de l'importateur",
      delaiConformite: new Date("2025-12-20"),
      statut: "conforme" as const,
      dateVerification: new Date("2025-12-18"),
      resultatVerification: "conforme" as const,
      observationsVerification: "Ré-étiquetage effectué conformément aux exigences. Tous les produits sont maintenant correctement étiquetés en arabe et français.",
      enlevementConditionne: false,
      conditionsEnlevement: null,
    },
    // Mise en conformité - non conforme (refus)
    {
      dumId: existingDums.find(d => d.statut === "non_conforme")?.id || 3,
      typeNonConformite: "Produit non conforme aux normes de sécurité",
      descriptionNonConformite: "Jouets présentant des risques de sécurité : petites pièces détachables sur produits destinés aux enfants de moins de 3 ans, absence de marquage CE.",
      gravite: "critique" as const,
      actionsCorrectives: "1. Retrait des petites pièces détachables ou modification de la conception\n2. Obtention du marquage CE auprès d'un organisme notifié\n3. Tests de sécurité par un laboratoire accrédité\n4. Nouvelle soumission pour contrôle",
      delaiConformite: new Date("2025-12-25"),
      statut: "non_conforme" as const,
      dateVerification: new Date("2025-12-24"),
      resultatVerification: "non_conforme" as const,
      observationsVerification: "L'importateur n'a pas pu effectuer les modifications requises dans les délais. Les produits présentent toujours des risques de sécurité. Refus d'admission définitif.",
      enlevementConditionne: false,
      conditionsEnlevement: null,
    },
    // Mise en conformité - enlèvement conditionné
    {
      dumId: existingDums.find(d => d.statut === "enlevement_conditionne")?.id || 4,
      typeNonConformite: "Surdosage en vitamines",
      descriptionNonConformite: "Compléments alimentaires avec surdosage en vitamines D et A dépassant les limites autorisées au Maroc.",
      gravite: "majeure" as const,
      actionsCorrectives: "1. Reformulation du produit pour respecter les doses maximales autorisées\n2. Ou restriction de la vente aux pharmacies avec mention obligatoire\n3. Modification de l'étiquetage avec avertissements appropriés",
      delaiConformite: new Date("2026-01-10"),
      statut: "enlevement_conditionne" as const,
      dateVerification: new Date("2025-12-28"),
      resultatVerification: null,
      observationsVerification: "Enlèvement autorisé sous conditions strictes : vente exclusivement en pharmacie, étiquetage avec avertissement sur le dosage, suivi par l'ONSSA.",
      enlevementConditionne: true,
      conditionsEnlevement: "- Vente exclusivement en pharmacie\n- Étiquette avec avertissement : \"Dosage élevé en vitamines - Ne pas dépasser la dose recommandée\"\n- Rapport trimestriel des ventes à l'ONSSA\n- Retrait immédiat en cas de signalement d'effets indésirables",
    },
    // Mise en conformité en cours - délai proche
    {
      dumId: existingDums.find(d => d.numeroDUM?.includes("2025-000202"))?.id || 5,
      typeNonConformite: "Documentation incomplète médicaments",
      descriptionNonConformite: "Autorisation de mise sur le marché (AMM) non valide pour le territoire marocain. Dossier d'enregistrement incomplet.",
      gravite: "critique" as const,
      actionsCorrectives: "1. Soumettre une demande d'AMM complète à la Direction du Médicament et de la Pharmacie\n2. Fournir les études de bioéquivalence\n3. Présenter le certificat de bonnes pratiques de fabrication (BPF)\n4. Attendre la décision de la commission d'AMM",
      delaiConformite: new Date("2026-02-28"),
      statut: "en_cours" as const,
      dateVerification: null,
      resultatVerification: null,
      observationsVerification: null,
      enlevementConditionne: false,
      conditionsEnlevement: null,
    },
  ];

  for (const mec of misesEnConformiteData) {
    if (mec.dumId) {
      await db.insert(misesEnConformite).values(mec);
    }
  }
  console.log(`   ✅ ${misesEnConformiteData.length} mises en conformité créées\n`);

  // ============================================================================
  // HISTORIQUE DES ACTIONS
  // ============================================================================
  console.log("📜 Création de l'historique des actions...");

  const historiqueData = [
    {
      dumId: existingDums[0]?.id || 1,
      userId: 1,
      action: "creation",
      description: "Création de la DUM",
      ancienneValeur: null,
      nouvelleValeur: "en_attente",
      metadata: JSON.stringify({ source: "portnet", agent: "Système" }),
    },
    {
      dumId: existingDums[0]?.id || 1,
      userId: 1,
      action: "affectation",
      description: "Affectation à l'organisme ONSSA",
      ancienneValeur: "en_attente",
      nouvelleValeur: "affectee",
      metadata: JSON.stringify({ organisme: "ONSSA", mode: "automatique" }),
    },
    {
      dumId: existingDums[1]?.id || 2,
      userId: 1,
      action: "controle_documentaire",
      description: "Début du contrôle documentaire",
      ancienneValeur: "affectee",
      nouvelleValeur: "controle_documentaire",
      metadata: JSON.stringify({ controleur: "Agent SCI" }),
    },
    {
      dumId: existingDums[1]?.id || 2,
      userId: 1,
      action: "controle_physique",
      description: "Passage en contrôle physique suite aux anomalies documentaires",
      ancienneValeur: "controle_documentaire",
      nouvelleValeur: "controle_physique",
      metadata: JSON.stringify({ raison: "Anomalies détectées" }),
    },
    {
      dumId: existingDums[2]?.id || 3,
      userId: 1,
      action: "mise_en_conformite",
      description: "Mise en conformité requise - documents manquants",
      ancienneValeur: "controle_documentaire",
      nouvelleValeur: "mise_en_conformite",
      metadata: JSON.stringify({ type: "documents_manquants" }),
    },
    {
      dumId: existingDums[3]?.id || 4,
      userId: 1,
      action: "decision",
      description: "Décision finale : Conforme",
      ancienneValeur: "controle_analyse",
      nouvelleValeur: "conforme",
      metadata: JSON.stringify({ decision: "conforme", motif: "Tous les contrôles satisfaisants" }),
    },
    {
      dumId: existingDums[4]?.id || 5,
      userId: 1,
      action: "decision",
      description: "Décision finale : Non conforme - Refus d'admission",
      ancienneValeur: "mise_en_conformite",
      nouvelleValeur: "non_conforme",
      metadata: JSON.stringify({ decision: "non_conforme", motif: "Non-conformité critique non résolue" }),
    },
  ];

  for (const hist of historiqueData) {
    if (hist.dumId) {
      await db.insert(historiqueActions).values(hist);
    }
  }
  console.log(`   ✅ ${historiqueData.length} entrées d'historique créées\n`);

  console.log("✅ Génération des données de contrôle terminée avec succès !");
  console.log("\n📊 Résumé:");
  console.log(`   - ${controlesDocData.length} contrôles documentaires`);
  console.log(`   - ${controlesPhysData.length} contrôles physiques`);
  console.log(`   - ${controlesAnalyseData.length} analyses en laboratoire`);
  console.log(`   - ${misesEnConformiteData.length} mises en conformité`);
  console.log(`   - ${historiqueData.length} entrées d'historique`);

  process.exit(0);
}

seedControlesData().catch((err) => {
  console.error("❌ Erreur lors de la génération des données:", err);
  process.exit(1);
});
