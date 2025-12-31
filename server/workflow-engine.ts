import { db } from "./db";
import { dums, historiqueActions, notifications } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import { appliquerReglesMetier } from "./moteur-regles";
import { createNotification } from "./db";

/**
 * Moteur de workflow automatisé pour le système SCI
 * Gère les transitions de statut et le déclenchement automatique des contrôles
 */

export interface WorkflowTransition {
  fromStatus: string;
  toStatus: string;
  condition?: (dum: any) => boolean;
  action?: (dum: any) => Promise<void>;
}

// Règles de transition du workflow
const workflowRules: WorkflowTransition[] = [
  // Réception → Affectation automatique
  {
    fromStatus: "en_attente",
    toStatus: "affectee",
    condition: (dum) => dum.organismeId !== null,
  },
  
  // Affectation → Contrôle selon le score de risque
  {
    fromStatus: "affectee",
    toStatus: "controle_documentaire",
    condition: (dum) => dum.scoreRisque && dum.scoreRisque < 30,
  },
  {
    fromStatus: "affectee",
    toStatus: "controle_physique",
    condition: (dum) => dum.scoreRisque && dum.scoreRisque >= 30 && dum.scoreRisque < 60,
  },
  {
    fromStatus: "affectee",
    toStatus: "controle_analyse",
    condition: (dum) => dum.scoreRisque && dum.scoreRisque >= 60,
  },
  
  // Contrôle documentaire → Décision
  {
    fromStatus: "controle_documentaire",
    toStatus: "conforme",
    condition: (dum) => true, // Sera déterminé par le résultat du contrôle
  },
  {
    fromStatus: "controle_documentaire",
    toStatus: "non_conforme",
    condition: (dum) => false,
  },
  
  // Contrôle physique → Décision ou Analyse
  {
    fromStatus: "controle_physique",
    toStatus: "controle_analyse",
    condition: (dum) => false, // Si échantillon prélevé
  },
  {
    fromStatus: "controle_physique",
    toStatus: "conforme",
    condition: (dum) => true,
  },
  {
    fromStatus: "controle_physique",
    toStatus: "non_conforme",
    condition: (dum) => false,
  },
  
  // Contrôle analyse → Décision
  {
    fromStatus: "controle_analyse",
    toStatus: "conforme",
    condition: (dum) => true,
  },
  {
    fromStatus: "controle_analyse",
    toStatus: "non_conforme",
    condition: (dum) => false,
  },
  
  // Non conforme → Mise en conformité
  {
    fromStatus: "non_conforme",
    toStatus: "mise_en_conformite",
    condition: (dum) => true,
  },
  
  // Mise en conformité → Nouveau contrôle
  {
    fromStatus: "mise_en_conformite",
    toStatus: "controle_documentaire",
    condition: (dum) => true, // Après actions correctives
  },
];

/**
 * Déclenche automatiquement le type de contrôle approprié selon le score de risque
 */
export async function declencherControleAutomatique(dumId: number): Promise<string> {
  const dum = await db.query.dums.findFirst({
    where: eq(dums.id, dumId),
  });

  if (!dum) {
    throw new Error("DUM non trouvée");
  }

  // Évaluer le risque si pas encore fait
  let scoreRisque = dum.scoreRisque;
  if (!scoreRisque) {
    const evaluation = await appliquerReglesMetier(dumId);
    scoreRisque = evaluation.scoreTotal;
    
    // Mettre à jour le score
    await db.update(dums)
      .set({ 
        scoreRisque,
        niveauRisque: evaluation.niveauRisque,
      })
      .where(eq(dums.id, dumId));
  }

  // Déterminer le type de contrôle selon le score
  let nouveauStatut: string;
  let typeControle: string;
  
  if (scoreRisque !== null && scoreRisque < 30) {
    nouveauStatut = "controle_documentaire";
    typeControle = "Contrôle documentaire";
  } else if (scoreRisque !== null && scoreRisque < 60) {
    nouveauStatut = "controle_physique";
    typeControle = "Contrôle physique";
  } else {
    nouveauStatut = "controle_analyse";
    typeControle = "Contrôle d'analyse en laboratoire";
  }

  // Effectuer la transition
  await transitionnerStatut(dumId, nouveauStatut, {
    action: `Déclenchement automatique: ${typeControle}`,
    details: `Score de risque: ${scoreRisque} - ${typeControle} requis`,
  });

  return nouveauStatut;
}

/**
 * Effectue une transition de statut avec validation et historisation
 */
export async function transitionnerStatut(
  dumId: number,
  nouveauStatut: string,
  options: {
    action?: string;
    details?: string;
    acteurId?: number;
    resultatControle?: "conforme" | "non_conforme" | "en_cours";
  } = {}
): Promise<void> {
  const dum = await db.query.dums.findFirst({
    where: eq(dums.id, dumId),
  });

  if (!dum) {
    throw new Error("DUM non trouvée");
  }

  const ancienStatut = dum.statut;

  // Vérifier si la transition est valide
  const transitionValide = workflowRules.some(
    (rule) =>
      rule.fromStatus === ancienStatut &&
      rule.toStatus === nouveauStatut &&
      (!rule.condition || rule.condition(dum))
  );

  if (!transitionValide && ancienStatut !== nouveauStatut) {
    console.warn(
      `Transition non standard: ${ancienStatut} → ${nouveauStatut} pour DUM ${dum.numeroDUM}`
    );
  }

  // Mettre à jour le statut
  await db.update(dums)
    .set({
      statut: nouveauStatut as any, // Cast nécessaire pour les statuts dynamiques
      updatedAt: new Date(),
    })
    .where(eq(dums.id, dumId));

  // Enregistrer dans l'historique
  await db.insert(historiqueActions).values({
    dumId,
    userId: options.acteurId || 1, // Utilisateur système par défaut
    action: options.action || `Transition: ${ancienStatut} → ${nouveauStatut}`,
    description: options.details || undefined,
    ancienneValeur: ancienStatut,
    nouvelleValeur: nouveauStatut,
    metadata: null,
  });

  // Déclencher les notifications automatiques
  await envoyerNotificationsTransition(dumId, ancienStatut, nouveauStatut);
}

/**
 * Traite le résultat d'un contrôle et déclenche la transition appropriée
 */
export async function traiterResultatControle(
  dumId: number,
  typeControle: "documentaire" | "physique" | "analyse",
  resultat: "conforme" | "non_conforme" | "echantillon_preleve",
  options: {
    details?: string;
    controleurId?: number;
    observations?: string;
  } = {}
): Promise<void> {
  const dum = await db.query.dums.findFirst({
    where: eq(dums.id, dumId),
  });

  if (!dum) {
    throw new Error("DUM non trouvée");
  }

  let nouveauStatut: string;
  let action: string;

  // Déterminer le nouveau statut selon le résultat
  if (resultat === "conforme") {
    nouveauStatut = "conforme";
    action = `Contrôle ${typeControle} terminé: CONFORME`;
  } else if (resultat === "non_conforme") {
    nouveauStatut = "non_conforme";
    action = `Contrôle ${typeControle} terminé: NON CONFORME`;
  } else if (resultat === "echantillon_preleve") {
    // Contrôle physique avec prélèvement → Analyse en laboratoire
    nouveauStatut = "controle_analyse";
    action = `Échantillon prélevé lors du contrôle ${typeControle} - Analyse requise`;
  } else {
    throw new Error("Résultat de contrôle invalide");
  }

  // Effectuer la transition
  await transitionnerStatut(dumId, nouveauStatut, {
    action,
    details: options.details || options.observations || undefined,
    acteurId: options.controleurId,
  });

  // Si non conforme, créer automatiquement une mise en conformité
  if (resultat === "non_conforme") {
    await transitionnerStatut(dumId, "mise_en_conformite", {
      action: "Création automatique de la mise en conformité",
      details: `Suite au contrôle ${typeControle} non conforme`,
      acteurId: options.controleurId,
    });
  }
}

/**
 * Envoie des notifications automatiques lors des transitions
 */
async function envoyerNotificationsTransition(
  dumId: number,
  ancienStatut: string,
  nouveauStatut: string
): Promise<void> {
  const dum = await db.query.dums.findFirst({
    where: eq(dums.id, dumId),
  });
  
  const organisme = dum?.organismeId ? await db.query.organismes.findFirst({
    where: eq(require('../drizzle/schema').organismes.id, dum.organismeId),
  }) : null;

  if (!dum) return;

  // Messages de notification selon la transition
  const notifications: { [key: string]: string } = {
    en_attente_affectee: `DUM ${dum.numeroDUM} affectée à ${organisme?.nom || 'un organisme'}`,
    affectee_controle_documentaire: `Contrôle documentaire démarré pour DUM ${dum.numeroDUM}`,
    affectee_controle_physique: `Contrôle physique démarré pour DUM ${dum.numeroDUM}`,
    affectee_controle_analyse: `Analyse en laboratoire démarrée pour DUM ${dum.numeroDUM}`,
    controle_documentaire_conforme: `DUM ${dum.numeroDUM} déclarée CONFORME`,
    controle_physique_conforme: `DUM ${dum.numeroDUM} déclarée CONFORME`,
    controle_analyse_conforme: `DUM ${dum.numeroDUM} déclarée CONFORME`,
    controle_documentaire_non_conforme: `DUM ${dum.numeroDUM} déclarée NON CONFORME`,
    controle_physique_non_conforme: `DUM ${dum.numeroDUM} déclarée NON CONFORME`,
    controle_analyse_non_conforme: `DUM ${dum.numeroDUM} déclarée NON CONFORME`,
    non_conforme_mise_en_conformite: `Mise en conformité requise pour DUM ${dum.numeroDUM}`,
    mise_en_conformite_controle_documentaire: `Nouveau contrôle après mise en conformité - DUM ${dum.numeroDUM}`,
  };

  const cle = `${ancienStatut}_${nouveauStatut}`;
  const message = notifications[cle];

  if (message) {
    console.log(`[NOTIFICATION] ${message}`);
    
    // Créer une notification en base de données
    try {
      await createNotification({
        userId: 1, // Utilisateur système par défaut (admin)
        titre: `Transition de statut - DUM ${dum.numeroDUM}`,
        message,
        type: 'info',
        dumId,
      });
    } catch (error) {
      console.error('[NOTIFICATION ERROR]', error);
    }
  }
}

/**
 * Obtient les transitions possibles depuis un statut donné
 */
export function getTransitionsPossibles(statutActuel: string): string[] {
  return workflowRules
    .filter((rule) => rule.fromStatus === statutActuel)
    .map((rule) => rule.toStatus);
}

/**
 * Valide si une transition est autorisée
 */
export function isTransitionAutorisee(
  statutActuel: string,
  nouveauStatut: string
): boolean {
  return workflowRules.some(
    (rule) =>
      rule.fromStatus === statutActuel && rule.toStatus === nouveauStatut
  );
}
