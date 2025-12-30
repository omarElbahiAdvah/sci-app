/**
 * Moteur de Règles pour le Système SCI
 * Implémente les 5 règles d'évaluation et le calcul du score de risque
 */

import { db } from "./db";
import { dums } from "../drizzle/schema";
import { eq } from "drizzle-orm";

// Liste des produits interdits (codes SH)
const PRODUITS_INTERDITS = [
  "9999", // Code exemple pour produits interdits
  "8888", // Armes
  "7777", // Drogues
];

// Liste des pays à risque élevé
const PAYS_RISQUE_ELEVE = [
  "Pays A",
  "Pays B", 
  "Pays C",
];

// Liste des importateurs blacklistés (ICE)
const IMPORTATEURS_BLACKLISTES: string[] = [
  // À remplir dynamiquement depuis la base de données
];

interface EvaluationResult {
  regle: string;
  resultat: boolean;
  score: number;
  details: string;
}

interface RiskEvaluation {
  scoreTotal: number;
  niveauRisque: "faible" | "moyen" | "eleve";
  evaluations: EvaluationResult[];
  decision: "liberation_directe" | "controle_documentaire" | "controle_physique" | "controle_analyse";
  justification: string;
}

/**
 * Règle 1: Vérifie si le produit est interdit
 */
function regle1_produitInterdit(codeSH: string): EvaluationResult {
  const interdit = PRODUITS_INTERDITS.some(code => codeSH.startsWith(code));
  return {
    regle: "Produit Interdit",
    resultat: interdit,
    score: interdit ? 100 : 0, // Score maximum si interdit
    details: interdit ? `Code SH ${codeSH} correspond à un produit interdit` : "Produit autorisé"
  };
}

/**
 * Règle 2: Vérifie si l'importateur est blacklisté
 */
function regle2_importateurBlackliste(importateurICE: string | null): EvaluationResult {
  if (!importateurICE) {
    return {
      regle: "Importateur Blacklisté",
      resultat: false,
      score: 10, // Score modéré si ICE manquant
      details: "ICE manquant - vérification requise"
    };
  }
  
  const blackliste = IMPORTATEURS_BLACKLISTES.includes(importateurICE);
  return {
    regle: "Importateur Blacklisté",
    resultat: blackliste,
    score: blackliste ? 80 : 0,
    details: blackliste ? `Importateur ${importateurICE} est blacklisté` : "Importateur en règle"
  };
}

/**
 * Règle 3: Vérifie si le pays d'origine est à risque
 */
function regle3_paysOrigineRisque(paysOrigine: string): EvaluationResult {
  const risque = PAYS_RISQUE_ELEVE.includes(paysOrigine);
  return {
    regle: "Pays Origine Risqué",
    resultat: risque,
    score: risque ? 40 : 0,
    details: risque ? `Pays ${paysOrigine} est classé à risque élevé` : "Pays d'origine sûr"
  };
}

/**
 * Règle 4: Vérifie si la quantité est suspecte
 */
function regle4_quantiteSuspecte(valeurDouaniere: number, poids: number): EvaluationResult {
  // Ratio valeur/poids anormal (trop élevé ou trop faible)
  const ratio = poids > 0 ? valeurDouaniere / poids : 0;
  
  // Seuils suspects
  const ratioTropEleve = ratio > 10000; // Plus de 10000 MAD/kg
  const ratioTropFaible = ratio < 10 && valeurDouaniere > 100000; // Moins de 10 MAD/kg pour valeur élevée
  const quantiteAnormale = ratioTropEleve || ratioTropFaible;
  
  return {
    regle: "Quantité Suspecte",
    resultat: quantiteAnormale,
    score: quantiteAnormale ? 30 : 0,
    details: quantiteAnormale 
      ? `Ratio valeur/poids anormal: ${ratio.toFixed(2)} MAD/kg` 
      : "Quantité cohérente"
  };
}

/**
 * Règle 5: Vérifie si la déclaration est incomplète
 */
function regle5_declarationIncomplete(dum: any): EvaluationResult {
  const champsManquants: string[] = [];
  
  if (!dum.importateurICE) champsManquants.push("ICE");
  if (!dum.importateurEmail) champsManquants.push("Email");
  if (!dum.valeurDouaniere || dum.valeurDouaniere <= 0) champsManquants.push("Valeur douanière");
  if (!dum.poids || dum.poids <= 0) champsManquants.push("Poids");
  if (!dum.bureauDouane) champsManquants.push("Bureau de douane");
  if (!dum.lieuStockage) champsManquants.push("Lieu de stockage");
  
  const incomplete = champsManquants.length > 0;
  
  return {
    regle: "Déclaration Incomplète",
    resultat: incomplete,
    score: champsManquants.length * 10, // 10 points par champ manquant
    details: incomplete 
      ? `Champs manquants: ${champsManquants.join(", ")}` 
      : "Déclaration complète"
  };
}

/**
 * Évalue toutes les règles et calcule le score de risque
 */
export function evaluerRisque(dum: any): RiskEvaluation {
  const ruleEvaluations: EvaluationResult[] = [
    regle1_produitInterdit(dum.codeSH),
    regle2_importateurBlackliste(dum.importateurICE),
    regle3_paysOrigineRisque(dum.paysOrigine),
    regle4_quantiteSuspecte(
      Number(dum.valeurDouaniere) || 0, 
      Number(dum.poids) || 0
    ),
    regle5_declarationIncomplete(dum),
  ];
  
  // Calcul du score total (max 100)
  const scoreTotal = Math.min(
    100,
    ruleEvaluations.reduce((sum, evaluation) => sum + evaluation.score, 0)
  );
  
  // Détermination du niveau de risque
  let niveauRisque: "faible" | "moyen" | "eleve";
  if (scoreTotal >= 70) {
    niveauRisque = "eleve";
  } else if (scoreTotal >= 40) {
    niveauRisque = "moyen";
  } else {
    niveauRisque = "faible";
  }
  
  // Décision de contrôle basée sur le score
  let decision: RiskEvaluation["decision"];
  let justification: string;
  
  if (scoreTotal >= 80) {
    decision = "controle_analyse";
    justification = "Score de risque très élevé - Contrôle d'analyse en laboratoire requis";
  } else if (scoreTotal >= 60) {
    decision = "controle_physique";
    justification = "Score de risque élevé - Contrôle physique requis";
  } else if (scoreTotal >= 30) {
    decision = "controle_documentaire";
    justification = "Score de risque modéré - Contrôle documentaire requis";
  } else {
    decision = "liberation_directe";
    justification = "Score de risque faible - Libération directe possible";
  }
  
  return {
    scoreTotal,
    niveauRisque,
    evaluations: ruleEvaluations,
    decision,
    justification,
  };
}

/**
 * Applique les règles métier configurables depuis la base de données
 */
export async function appliquerReglesMetier(dumId: number): Promise<RiskEvaluation> {
  // Récupérer la DUM depuis la base de données
  const dumResults = await db.select().from(dums).where(eq(dums.id, dumId));
  const dum = dumResults[0];
  
  if (!dum) {
    throw new Error(`DUM ${dumId} non trouvée`);
  }
  
  // Évaluer le risque
  const evaluation = evaluerRisque(dum);
  
  // Mettre à jour le score de risque dans la base de données
  await db.update(dums)
    .set({
      scoreRisque: evaluation.scoreTotal,
      niveauRisque: evaluation.niveauRisque,
    })
    .where(eq(dums.id, dumId));
  
  return evaluation;
}
