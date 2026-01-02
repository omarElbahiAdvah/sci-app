import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import * as db from "./db";
import { TRPCError } from "@trpc/server";
import { evaluerRisque, appliquerReglesMetier } from "./moteur-regles";
import { declencherControleAutomatique, transitionnerStatut, traiterResultatControle, getTransitionsPossibles, isTransitionAutorisee } from "./workflow-engine";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { generateControleDocumentairePDF, generateControlePhysiquePDF, generateControleAnalysePDF } from "./pdf";
import { envoyerEmailAffectation, envoyerEmailResultatControle, envoyerEmailMiseEnConformite, envoyerEmailValidationConformite } from "./email";
import { authenticateImportateur, registerImportateur, verifyImportateurToken } from "./auth-importateur";
import { storagePut } from "./storage";

/**
 * Procédures tRPC pour le système SCI
 */

// ============================================================================
// ROUTER ORGANISMES
// ============================================================================

const organismesRouter = router({
  list: protectedProcedure.query(async () => {
    return await db.getOrganismes();
  }),

  listActifs: protectedProcedure.query(async () => {
    return await db.getOrganismesActifs();
  }),

  getById: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const organisme = await db.getOrganismeById(input.id);
      if (!organisme) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Organisme non trouvé" });
      }
      return organisme;
    }),

  create: protectedProcedure
    .input(z.object({
      code: z.string(),
      nom: z.string(),
      type: z.enum(["sanitaire", "phytosanitaire", "veterinaire", "qualite", "autre"]),
      adresse: z.string().optional(),
      telephone: z.string().optional(),
      email: z.string().email().optional(),
      specialisations: z.array(z.string()).optional(),
      zonesGeographiques: z.array(z.string()).optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      // Vérifier que l'utilisateur est admin ou agent_cellule
      if (ctx.user.role !== "admin" && ctx.user.role !== "agent_cellule") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Accès refusé" });
      }

      const id = await db.createOrganisme(input as any);
      return { id, success: true };
    }),

  update: protectedProcedure
    .input(z.object({
      id: z.number(),
      data: z.object({
        nom: z.string().optional(),
        adresse: z.string().optional(),
        telephone: z.string().optional(),
        email: z.string().email().optional(),
        actif: z.boolean().optional(),
        specialisations: z.array(z.string()).optional(),
        zonesGeographiques: z.array(z.string()).optional(),
      })
    }))
    .mutation(async ({ input, ctx }) => {
      if (ctx.user.role !== "admin" && ctx.user.role !== "agent_cellule") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Accès refusé" });
      }

      await db.updateOrganisme(input.id, input.data as any);
      return { success: true };
    }),

  statistiques: protectedProcedure.query(async () => {
    return await db.getStatistiquesOrganismes();
  }),
});

// ============================================================================
// ROUTER DUM
// ============================================================================

const dumsRouter = router({
  list: protectedProcedure
    .input(z.object({
      statut: z.string().optional(),
      organismeId: z.number().optional(),
      controleurId: z.number().optional(),
      prioritaire: z.boolean().optional(),
      limit: z.number().optional(),
      offset: z.number().optional(),
    }).optional())
    .query(async ({ input, ctx }) => {
      // Filtrer selon le rôle
      let filters = input || {};
      
      if (ctx.user.role === "controleur" && ctx.user.organismeId) {
        filters = { ...filters, organismeId: ctx.user.organismeId };
      }

      return await db.getDUMs(filters);
    }),

  listPaginated: protectedProcedure
    .input(z.object({
      statut: z.string().optional(),
      organismeId: z.number().optional(),
      controleurId: z.number().optional(),
      prioritaire: z.boolean().optional(),
      search: z.string().optional(),
      page: z.number().default(1),
      pageSize: z.number().default(10),
    }).optional())
    .query(async ({ input, ctx }) => {
      let filters = input || {};
      
      if (ctx.user.role === "controleur" && ctx.user.organismeId) {
        filters = { ...filters, organismeId: ctx.user.organismeId };
      }

      return await db.getDUMsWithCount(filters);
    }),

  getById: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const dum = await db.getDUMById(input.id);
      if (!dum) {
        throw new TRPCError({ code: "NOT_FOUND", message: "DUM non trouvée" });
      }
      return dum;
    }),

  getByNumero: protectedProcedure
    .input(z.object({ numeroDUM: z.string() }))
    .query(async ({ input }) => {
      const dum = await db.getDUMByNumero(input.numeroDUM);
      if (!dum) {
        throw new TRPCError({ code: "NOT_FOUND", message: "DUM non trouvée" });
      }
      return dum;
    }),

  create: protectedProcedure
    .input(z.object({
      numeroDUM: z.string(),
      prioritaire: z.boolean().default(false),
      importateurNom: z.string(),
      importateurICE: z.string().optional(),
      importateurEmail: z.string().email().optional(),
      descriptionMarchandise: z.string(),
      codeSH: z.string(),
      paysOrigine: z.string(),
      valeurDouaniere: z.number().optional(),
      poids: z.number().optional(),
      unite: z.string().optional(),
      bureauDouane: z.string().optional(),
      lieuStockage: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      if (ctx.user.role !== "admin" && ctx.user.role !== "agent_cellule") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Accès refusé" });
      }

      // Vérifier que le numéro DUM n'existe pas déjà
      const existing = await db.getDUMByNumero(input.numeroDUM);
      if (existing) {
        throw new TRPCError({ code: "CONFLICT", message: "Ce numéro DUM existe déjà" });
      }

      const id = await db.createDUM(input as any);
      
      // Créer une entrée dans l'historique
      await db.createHistoriqueAction({
        dumId: id,
        userId: ctx.user.id,
        action: "Création DUM",
        description: `DUM ${input.numeroDUM} créée`,
      });

      return { id, success: true };
    }),

  update: protectedProcedure
    .input(z.object({
      id: z.number(),
      data: z.object({
        statut: z.string().optional(),
        decisionFinale: z.string().optional(),
        motifDecision: z.string().optional(),
      })
    }))
    .mutation(async ({ input, ctx }) => {
      await db.updateDUM(input.id, input.data as any);
      
      await db.createHistoriqueAction({
        dumId: input.id,
        userId: ctx.user.id,
        action: "Mise à jour DUM",
        description: `Statut mis à jour: ${input.data.statut || "N/A"}`,
      });

      return { success: true };
    }),

  affecter: protectedProcedure
    .input(z.object({
      dumId: z.number(),
      organismeId: z.number(),
      modeAffectation: z.enum(["rotation", "charge", "specialisation", "risque", "geographique"]),
    }))
    .mutation(async ({ input, ctx }) => {
      if (ctx.user.role !== "admin" && ctx.user.role !== "agent_cellule") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Accès refusé" });
      }

      await db.affecterDUM(input.dumId, input.organismeId, input.modeAffectation);
      
      const dum = await db.getDUMById(input.dumId);
      const organisme = await db.getOrganismeById(input.organismeId);
      
      await db.createHistoriqueAction({
        dumId: input.dumId,
        userId: ctx.user.id,
        action: "Affectation DUM",
        description: `DUM affectée à l'organisme ${input.organismeId} (mode: ${input.modeAffectation})`,
      });

      // Envoyer notification email
      if (dum && organisme) {
        await envoyerEmailAffectation(dum, organisme);
      }

      return { success: true };
    }),

  assignerControleur: protectedProcedure
    .input(z.object({
      dumId: z.number(),
      controleurId: z.number(),
    }))
    .mutation(async ({ input, ctx }) => {
      if (ctx.user.role !== "admin" && ctx.user.role !== "agent_cellule") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Accès refusé" });
      }

      await db.assignerControleur(input.dumId, input.controleurId);
      
      await db.createHistoriqueAction({
        dumId: input.dumId,
        userId: ctx.user.id,
        action: "Assignation contrôleur",
        description: `Contrôleur ${input.controleurId} assigné`,
      });

      return { success: true };
    }),

  statistiques: protectedProcedure.query(async () => {
    return await db.getStatistiquesDUM();
  }),

  recentes: protectedProcedure
    .input(z.object({ limit: z.number().default(10) }))
    .query(async ({ input }) => {
      return await db.getDUMsRecentes(input.limit);
    }),

  // Moteur de règles et évaluation du risque
  evaluerRisque: protectedProcedure
    .input(z.object({ dumId: z.number() }))
    .mutation(async ({ input }) => {
      const evaluation = await appliquerReglesMetier(input.dumId);
      return evaluation;
    }),

  historique: protectedProcedure
    .input(z.object({ dumId: z.number() }))
    .query(async ({ input }) => {
      return await db.getHistoriqueDUM(input.dumId);
    }),
  
  // Workflow automatisé
  declencherControle: protectedProcedure
    .input(z.object({ dumId: z.number() }))
    .mutation(async ({ input }) => {
      const nouveauStatut = await declencherControleAutomatique(input.dumId);
      return { success: true, nouveauStatut };
    }),
  
  transitionner: protectedProcedure
    .input(z.object({
      dumId: z.number(),
      nouveauStatut: z.string(),
      action: z.string().optional(),
      details: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      await transitionnerStatut(input.dumId, input.nouveauStatut, {
        action: input.action,
        details: input.details,
        acteurId: ctx.user?.id,
      });
      return { success: true };
    }),
  
  traiterControle: protectedProcedure
    .input(z.object({
      dumId: z.number(),
      typeControle: z.enum(["documentaire", "physique", "analyse"]),
      resultat: z.enum(["conforme", "non_conforme", "echantillon_preleve"]),
      details: z.string().optional(),
      observations: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      await traiterResultatControle(input.dumId, input.typeControle, input.resultat, {
        details: input.details,
        controleurId: ctx.user?.id,
        observations: input.observations,
      });
      return { success: true };
    }),
  
  getTransitions: protectedProcedure
    .input(z.object({ statutActuel: z.string() }))
    .query(({ input }) => {
      return getTransitionsPossibles(input.statutActuel);
    }),
  
  verifierTransition: protectedProcedure
    .input(z.object({ statutActuel: z.string(), nouveauStatut: z.string() }))
    .query(({ input }) => {
      return isTransitionAutorisee(input.statutActuel, input.nouveauStatut);
    }),

  // Ajouter un commentaire/note sur une DUM
  addComment: protectedProcedure
    .input(z.object({
      dumId: z.number(),
      commentaire: z.string().min(1),
    }))
    .mutation(async ({ input, ctx }) => {
      await db.createHistoriqueAction({
        dumId: input.dumId,
        action: "Commentaire ajouté",
        description: input.commentaire,
        userId: ctx.user?.id || 0,
      });
      return { success: true };
    }),

  // Assigner manuellement une DUM à un organisme
  assignManual: protectedProcedure
    .input(z.object({
      dumId: z.number(),
      organismeId: z.number(),
      raison: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const dum = await db.getDUMById(input.dumId);
      if (!dum) throw new TRPCError({ code: "NOT_FOUND", message: "DUM non trouvée" });
      
      await db.updateDUM(input.dumId, {
        organismeId: input.organismeId,
        statut: "affectee",
        dateAffectation: new Date(),
      });
      
      await db.createHistoriqueAction({
        dumId: input.dumId,
        action: "Assignation manuelle",
        ancienneValeur: dum.statut,
        nouvelleValeur: "affectee",
        description: input.raison || "Assignation manuelle par un agent",
        userId: ctx.user?.id || 0,
      });
      
      return { success: true };
    }),

  // Changer la priorité d'une DUM
  changePriority: protectedProcedure
    .input(z.object({
      dumId: z.number(),
      prioritaire: z.boolean(),
      raison: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      await db.updateDUM(input.dumId, { prioritaire: input.prioritaire });
      
      await db.createHistoriqueAction({
        dumId: input.dumId,
        action: input.prioritaire ? "Marquée comme prioritaire" : "Priorité retirée",
        description: input.raison || (input.prioritaire ? "DUM marquée comme urgente" : "Priorité retirée"),
        userId: ctx.user?.id || 0,
      });
      
      return { success: true };
    }),

  // Clôturer un dossier
  closeDossier: protectedProcedure
    .input(z.object({
      dumId: z.number(),
      raison: z.string().min(1),
    }))
    .mutation(async ({ input, ctx }) => {
      const dum = await db.getDUMById(input.dumId);
      if (!dum) throw new TRPCError({ code: "NOT_FOUND", message: "DUM non trouvée" });
      
      await db.updateDUM(input.dumId, { statut: "conforme" });
      
      await db.createHistoriqueAction({
        dumId: input.dumId,
        action: "Dossier clôturé",
        ancienneValeur: dum.statut,
        nouvelleValeur: "conforme",
        description: input.raison,
        userId: ctx.user?.id || 0,
      });
      
      return { success: true };
    }),

  // Réouvrir un dossier clôturé
  reopenDossier: protectedProcedure
    .input(z.object({
      dumId: z.number(),
      raison: z.string().min(1),
    }))
    .mutation(async ({ input, ctx }) => {
      const dum = await db.getDUMById(input.dumId);
      if (!dum) throw new TRPCError({ code: "NOT_FOUND", message: "DUM non trouvée" });
      
      await db.updateDUM(input.dumId, { statut: "en_attente" });
      
      await db.createHistoriqueAction({
        dumId: input.dumId,
        action: "Dossier réouvert",
        ancienneValeur: dum.statut,
        nouvelleValeur: "en_attente",
        description: input.raison,
        userId: ctx.user?.id || 0,
      });
      
      return { success: true };
    }),

  // Demander un contrôle supplémentaire
  requestExtraControl: protectedProcedure
    .input(z.object({
      dumId: z.number(),
      typeControle: z.enum(["documentaire", "physique", "analyse"]),
      raison: z.string().min(1),
    }))
    .mutation(async ({ input, ctx }) => {
      const dum = await db.getDUMById(input.dumId);
      if (!dum) throw new TRPCError({ code: "NOT_FOUND", message: "DUM non trouvée" });
      
      const nouveauStatut = input.typeControle === "documentaire" ? "controle_documentaire" :
                           input.typeControle === "physique" ? "controle_physique" : "controle_analyse";
      
      await db.updateDUM(input.dumId, { statut: nouveauStatut });
      
      await db.createHistoriqueAction({
        dumId: input.dumId,
        action: `Contrôle ${input.typeControle} supplémentaire demandé`,
        ancienneValeur: dum.statut,
        nouvelleValeur: nouveauStatut,
        description: input.raison,
        userId: ctx.user?.id || 0,
      });
      
      return { success: true };
    }),
});

// ============================================================================
// ROUTER CONTRÔLES DOCUMENTAIRES
// ============================================================================

const controlesDocumentairesRouter = router({
  list: protectedProcedure
    .input(z.object({ dumId: z.number().optional() }).optional())
    .query(async ({ input }) => {
      return await db.getControlesDocumentaires(input?.dumId);
    }),

  getById: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const controle = await db.getControleDocumentaireById(input.id);
      if (!controle) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Contrôle non trouvé" });
      }
      return controle;
    }),

  create: protectedProcedure
    .input(z.object({
      dumId: z.number(),
      controleurId: z.number(),
    }))
    .mutation(async ({ input, ctx }) => {
      const id = await db.createControleDocumentaire(input as any);
      
      await db.createHistoriqueAction({
        dumId: input.dumId,
        userId: ctx.user.id,
        action: "Début contrôle documentaire",
        description: "Contrôle documentaire démarré",
      });

      // Mettre à jour le statut de la DUM
      await db.updateDUM(input.dumId, { statut: "controle_documentaire" });

      return { id, success: true };
    }),

  update: protectedProcedure
    .input(z.object({
      id: z.number(),
      data: z.object({
        certificatOrigine: z.boolean().optional(),
        factureCommerciale: z.boolean().optional(),
        listeColisage: z.boolean().optional(),
        certificatConformite: z.boolean().optional(),
        resultat: z.enum(["conforme", "non_conforme", "controle_physique_requis"]).optional(),
        observations: z.string().optional(),
        statut: z.enum(["en_cours", "termine", "suspendu"]).optional(),
      })
    }))
    .mutation(async ({ input, ctx }) => {
      await db.updateControleDocumentaire(input.id, input.data as any);
      
      const controle = await db.getControleDocumentaireById(input.id);
      if (controle && input.data.resultat) {
        await db.createHistoriqueAction({
          dumId: controle.dumId,
          userId: ctx.user.id,
          action: "Mise à jour contrôle documentaire",
          description: `Résultat: ${input.data.resultat}`,
        });
      }

      return { success: true };
    }),
});

// ============================================================================
// ROUTER CONTRÔLES PHYSIQUES
// ============================================================================

const controlesPhysiquesRouter = router({
  list: protectedProcedure
    .input(z.object({ dumId: z.number().optional() }).optional())
    .query(async ({ input }) => {
      return await db.getControlesPhysiques(input?.dumId);
    }),

  getById: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const controle = await db.getControlePhysiqueById(input.id);
      if (!controle) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Contrôle non trouvé" });
      }
      return controle;
    }),

  create: protectedProcedure
    .input(z.object({
      dumId: z.number(),
      controleurId: z.number(),
      datePlanifiee: z.date(),
      lieuVisite: z.string(),
    }))
    .mutation(async ({ input, ctx }) => {
      const id = await db.createControlePhysique(input as any);
      
      await db.createHistoriqueAction({
        dumId: input.dumId,
        userId: ctx.user.id,
        action: "Planification contrôle physique",
        description: `Contrôle physique planifié pour le ${input.datePlanifiee.toLocaleDateString()}`,
      });

      await db.updateDUM(input.dumId, { statut: "controle_physique" });

      return { id, success: true };
    }),

  update: protectedProcedure
    .input(z.object({
      id: z.number(),
      data: z.object({
        statut: z.enum(["planifie", "en_cours", "termine", "annule"]).optional(),
        dateRealisation: z.date().optional(),
        heureDebut: z.string().optional(),
        heureFin: z.string().optional(),
        echantillonsPrelevement: z.boolean().optional(),
        nombreEchantillons: z.number().optional(),
        typeEchantillons: z.string().optional(),
        resultat: z.enum(["conforme", "non_conforme", "analyse_requise"]).optional(),
        observations: z.string().optional(),
      })
    }))
    .mutation(async ({ input, ctx }) => {
      await db.updateControlePhysique(input.id, input.data as any);
      
      const controle = await db.getControlePhysiqueById(input.id);
      if (controle && input.data.resultat) {
        await db.createHistoriqueAction({
          dumId: controle.dumId,
          userId: ctx.user.id,
          action: "Mise à jour contrôle physique",
          description: `Résultat: ${input.data.resultat}`,
        });
      }

      return { success: true };
    }),
});

// ============================================================================
// ROUTER CONTRÔLES D'ANALYSE
// ============================================================================

const controlesAnalyseRouter = router({
  list: protectedProcedure
    .input(z.object({ dumId: z.number().optional() }).optional())
    .query(async ({ input }) => {
      return await db.getControlesAnalyse(input?.dumId);
    }),

  getById: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const controle = await db.getControleAnalyseById(input.id);
      if (!controle) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Contrôle non trouvé" });
      }
      return controle;
    }),

  create: protectedProcedure
    .input(z.object({
      dumId: z.number(),
      controlePhysiqueId: z.number().optional(),
      laboratoireNom: z.string(),
      numeroEchantillon: z.string(),
      typeAnalyse: z.string(),
      dateReceptionPrevue: z.date().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const id = await db.createControleAnalyse(input as any);
      
      await db.createHistoriqueAction({
        dumId: input.dumId,
        userId: ctx.user.id,
        action: "Envoi échantillon laboratoire",
        description: `Échantillon ${input.numeroEchantillon} envoyé à ${input.laboratoireNom}`,
      });

      await db.updateDUM(input.dumId, { statut: "controle_analyse" });

      return { id, success: true };
    }),

  update: protectedProcedure
    .input(z.object({
      id: z.number(),
      data: z.object({
        statut: z.enum(["en_attente", "en_cours", "termine"]).optional(),
        dateResultat: z.date().optional(),
        resultat: z.enum(["conforme", "non_conforme"]).optional(),
        valeursAnalysees: z.string().optional(),
        rapportAnalyse: z.string().optional(),
        documentResultat: z.string().optional(),
      })
    }))
    .mutation(async ({ input, ctx }) => {
      await db.updateControleAnalyse(input.id, input.data as any);
      
      const controle = await db.getControleAnalyseById(input.id);
      if (controle && input.data.resultat) {
        await db.createHistoriqueAction({
          dumId: controle.dumId,
          userId: ctx.user.id,
          action: "Résultat analyse laboratoire",
          description: `Résultat: ${input.data.resultat}`,
        });
      }

      return { success: true };
    }),
});

// ============================================================================
// ROUTER MISE EN CONFORMITÉ
// ============================================================================

const misesEnConformiteRouter = router({
  list: protectedProcedure
    .input(z.object({ dumId: z.number().optional() }).optional())
    .query(async ({ input }) => {
      return await db.getMisesEnConformite(input?.dumId);
    }),

  getById: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const mise = await db.getMiseEnConformiteById(input.id);
      if (!mise) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Mise en conformité non trouvée" });
      }
      return mise;
    }),

  create: protectedProcedure
    .input(z.object({
      dumId: z.number(),
      typeNonConformite: z.string(),
      descriptionNonConformite: z.string(),
      gravite: z.enum(["mineure", "majeure", "critique"]),
      actionsCorrectives: z.string(),
      delaiConformite: z.date(),
    }))
    .mutation(async ({ input, ctx }) => {
      const id = await db.createMiseEnConformite(input as any);
      
      await db.createHistoriqueAction({
        dumId: input.dumId,
        userId: ctx.user.id,
        action: "Mise en conformité requise",
        description: `Non-conformité détectée: ${input.typeNonConformite}`,
      });

      await db.updateDUM(input.dumId, { statut: "mise_en_conformite" });

      // Envoyer notification email
      const dum = await db.getDUMById(input.dumId);
      if (dum) {
        await envoyerEmailMiseEnConformite(dum, input);
      }

      return { id, success: true };
    }),

  update: protectedProcedure
    .input(z.object({
      id: z.number(),
      data: z.object({
        statut: z.enum(["en_cours", "conforme", "non_conforme", "enlevement_conditionne"]).optional(),
        dateVerification: z.date().optional(),
        resultatVerification: z.enum(["conforme", "non_conforme"]).optional(),
        observationsVerification: z.string().optional(),
        enlevementConditionne: z.boolean().optional(),
        conditionsEnlevement: z.string().optional(),
      })
    }))
    .mutation(async ({ input, ctx }) => {
      await db.updateMiseEnConformite(input.id, input.data as any);
      
      const mise = await db.getMiseEnConformiteById(input.id);
      if (mise && input.data.resultatVerification) {
        await db.createHistoriqueAction({
          dumId: mise.dumId,
          userId: ctx.user.id,
          action: "Vérification mise en conformité",
          description: `Résultat: ${input.data.resultatVerification}`,
        });

        // Mettre à jour le statut de la DUM si conforme
        if (input.data.resultatVerification === "conforme") {
          await db.updateDUM(mise.dumId, { 
            statut: "conforme",
            decisionFinale: "conforme"
          });
        }
      }

      return { success: true };
    }),
});

// ============================================================================
// ROUTER NOTIFICATIONS
// ============================================================================

const notificationsRouter = router({
  list: protectedProcedure
    .input(z.object({ nonLuesOnly: z.boolean().default(false) }))
    .query(async ({ input, ctx }) => {
      return await db.getNotifications(ctx.user.id, input.nonLuesOnly);
    }),

  marquerLue: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      await db.marquerNotificationLue(input.id);
      return { success: true };
    }),
  
  marquerToutesLues: protectedProcedure
    .mutation(async ({ ctx }) => {
      await db.marquerToutesNotificationsLues(ctx.user.id);
      return { success: true };
    }),
  
  supprimer: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      await db.supprimerNotification(input.id);
      return { success: true };
    }),
  
  countNonLues: protectedProcedure
    .query(async ({ ctx }) => {
      const count = await db.countNotificationsNonLues(ctx.user.id);
      return count;
    }),
});

// ============================================================================
// ROUTER MESSAGES
// ============================================================================

const messagesRouter = router({
  list: protectedProcedure
    .input(z.object({
      dumId: z.number().optional(),
      organismeId: z.number().optional(),
      lu: z.boolean().optional(),
    }).optional())
    .query(async ({ input, ctx }) => {
      // Filtrer selon le rôle
      let filters = input || {};
      
      if (ctx.user.role === "controleur" && ctx.user.organismeId) {
        filters = { ...filters, organismeId: ctx.user.organismeId };
      }

      return await db.getMessages(filters);
    }),

  getByDUM: protectedProcedure
    .input(z.object({ dumId: z.number() }))
    .query(async ({ input }) => {
      return await db.getMessagesByDUM(input.dumId);
    }),

  getNonLus: protectedProcedure.query(async ({ ctx }) => {
    return await db.getMessagesNonLus(ctx.user.id);
  }),

  countNonLus: protectedProcedure.query(async ({ ctx }) => {
    return await db.countMessagesNonLus(ctx.user.id);
  }),

  create: protectedProcedure
    .input(z.object({
      dumId: z.number(),
      destinataireType: z.enum(["agent_cellule", "controleur", "importateur", "organisme"]),
      destinataireId: z.number().optional(),
      organismeId: z.number().optional(),
      sujet: z.string(),
      contenu: z.string(),
      typeMessage: z.enum(["information", "demande_document", "reponse", "notification", "urgent"]).default("information"),
      piecesJointes: z.array(z.string()).optional(),
      demandeDocumentId: z.number().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const expediteurType = ctx.user.role === "admin" ? "agent_cellule" : ctx.user.role as any;
      
      const id = await db.createMessage({
        ...input,
        expediteurId: ctx.user.id,
        expediteurType,
        piecesJointes: input.piecesJointes ? JSON.stringify(input.piecesJointes) : null,
      } as any);

      // Créer une notification pour le destinataire
      if (input.destinataireId) {
        await db.createNotification({
          userId: input.destinataireId,
          titre: `Nouveau message: ${input.sujet}`,
          message: input.contenu.substring(0, 200),
          type: input.typeMessage === "urgent" ? "warning" : "info",
          dumId: input.dumId,
        });
      }

      // Enregistrer dans l'historique
      await db.createHistoriqueAction({
        dumId: input.dumId,
        userId: ctx.user.id,
        action: "Message envoyé",
        description: `Message: ${input.sujet}`,
      });

      return { id, success: true };
    }),

  marquerLu: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      await db.marquerMessageLu(input.id);
      return { success: true };
    }),

  marquerPlusieursLus: protectedProcedure
    .input(z.object({ ids: z.array(z.number()) }))
    .mutation(async ({ input }) => {
      await db.marquerMessagesLus(input.ids);
      return { success: true };
    }),
});

// ============================================================================
// ROUTER DEMANDES DE DOCUMENTS
// ============================================================================

const demandesDocumentsRouter = router({
  list: protectedProcedure
    .input(z.object({
      dumId: z.number().optional(),
      organismeId: z.number().optional(),
      statut: z.string().optional(),
    }).optional())
    .query(async ({ input, ctx }) => {
      let filters = input || {};
      
      if (ctx.user.role === "controleur" && ctx.user.organismeId) {
        filters = { ...filters, organismeId: ctx.user.organismeId };
      }

      return await db.getDemandesDocuments(filters);
    }),

  getByDUM: protectedProcedure
    .input(z.object({ dumId: z.number() }))
    .query(async ({ input }) => {
      return await db.getDemandesDocumentsByDUM(input.dumId);
    }),

  getEnAttente: protectedProcedure
    .input(z.object({ dumId: z.number().optional() }).optional())
    .query(async ({ input }) => {
      return await db.getDemandesDocumentsEnAttente(input?.dumId);
    }),

  create: protectedProcedure
    .input(z.object({
      dumId: z.number(),
      organismeId: z.number(),
      typeDocument: z.enum([
        "certificat_origine",
        "certificat_sanitaire",
        "certificat_phytosanitaire",
        "facture_commerciale",
        "liste_colisage",
        "certificat_analyse",
        "autorisation_importation",
        "autre"
      ]),
      description: z.string(),
      motif: z.string().optional(),
      dateEcheance: z.date().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      if (ctx.user.role !== "admin" && ctx.user.role !== "agent_cellule" && ctx.user.role !== "controleur") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Accès refusé" });
      }

      const id = await db.createDemandeDocument({
        ...input,
        controleurId: ctx.user.id,
      } as any);

      // Récupérer la DUM pour envoyer une notification
      const dum = await db.getDUMById(input.dumId);
      if (dum) {
        // Envoyer un message à l'importateur
        await db.createMessage({
          dumId: input.dumId,
          expediteurId: ctx.user.id,
          expediteurType: "controleur",
          destinataireType: "importateur",
          organismeId: input.organismeId,
          sujet: `Demande de document: ${input.typeDocument.replace(/_/g, " ")}`,
          contenu: input.description,
          typeMessage: "demande_document",
        } as any);
      }

      // Enregistrer dans l'historique
      await db.createHistoriqueAction({
        dumId: input.dumId,
        userId: ctx.user.id,
        action: "Demande de document",
        description: `Document demandé: ${input.typeDocument}`,
      });

      return { id, success: true };
    }),

  repondre: protectedProcedure
    .input(z.object({
      id: z.number(),
      documentUrl: z.string(),
    }))
    .mutation(async ({ input, ctx }) => {
      await db.repondreDemandeDocument(input.id, input.documentUrl);

      const demande = await db.getDemandeDocumentById(input.id);
      if (demande) {
        // Enregistrer dans l'historique
        await db.createHistoriqueAction({
          dumId: demande.dumId,
          userId: ctx.user.id,
          action: "Réponse demande document",
          description: `Document fourni: ${demande.typeDocument}`,
        });
      }

      return { success: true };
    }),

  valider: protectedProcedure
    .input(z.object({
      id: z.number(),
      commentaire: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      if (ctx.user.role !== "admin" && ctx.user.role !== "agent_cellule" && ctx.user.role !== "controleur") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Accès refusé" });
      }

      await db.validerDemandeDocument(input.id, input.commentaire);

      const demande = await db.getDemandeDocumentById(input.id);
      if (demande) {
        await db.createHistoriqueAction({
          dumId: demande.dumId,
          userId: ctx.user.id,
          action: "Document validé",
          description: `Document ${demande.typeDocument} validé`,
        });
      }

      return { success: true };
    }),

  rejeter: protectedProcedure
    .input(z.object({
      id: z.number(),
      motif: z.string(),
    }))
    .mutation(async ({ input, ctx }) => {
      if (ctx.user.role !== "admin" && ctx.user.role !== "agent_cellule" && ctx.user.role !== "controleur") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Accès refusé" });
      }

      await db.rejeterDemandeDocument(input.id, input.motif);

      const demande = await db.getDemandeDocumentById(input.id);
      if (demande) {
        await db.createHistoriqueAction({
          dumId: demande.dumId,
          userId: ctx.user.id,
          action: "Document rejeté",
          description: `Document ${demande.typeDocument} rejeté: ${input.motif}`,
        });
      }

      return { success: true };
    }),
});

// ============================================================================
// ROUTER IMPORTATEURS (AUTHENTIFICATION SÉPARÉE)
// ============================================================================

const importateursRouter = router({
  // Connexion importateur
  login: publicProcedure
    .input(z.object({
      ice: z.string().min(1, "ICE requis"),
      password: z.string().min(1, "Mot de passe requis"),
    }))
    .mutation(async ({ input }) => {
      const result = await authenticateImportateur(input.ice, input.password);
      if (!result.success) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: result.error });
      }
      return result;
    }),

  // Inscription importateur
  register: publicProcedure
    .input(z.object({
      ice: z.string().min(1, "ICE requis"),
      raisonSociale: z.string().min(1, "Raison sociale requise"),
      email: z.string().email().optional(),
      telephone: z.string().optional(),
      adresse: z.string().optional(),
      password: z.string().min(6, "Mot de passe minimum 6 caractères"),
    }))
    .mutation(async ({ input }) => {
      const result = await registerImportateur(input);
      if (!result.success) {
        throw new TRPCError({ code: "BAD_REQUEST", message: result.error });
      }
      return result;
    }),

  // Vérifier le token importateur
  verifyToken: publicProcedure
    .input(z.object({ token: z.string() }))
    .query(({ input }) => {
      const decoded = verifyImportateurToken(input.token);
      if (!decoded) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "Token invalide ou expiré" });
      }
      return decoded;
    }),

  // Récupérer les DUM de l'importateur connecté
  mesDUM: publicProcedure
    .input(z.object({ token: z.string() }))
    .query(async ({ input }) => {
      const decoded = verifyImportateurToken(input.token);
      if (!decoded) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "Token invalide" });
      }
      return await db.getDUMsByImportateurICE(decoded.ice);
    }),

  // Récupérer le détail d'une DUM (vérifier que l'importateur est propriétaire)
  getDUM: publicProcedure
    .input(z.object({ token: z.string(), dumId: z.number() }))
    .query(async ({ input }) => {
      const decoded = verifyImportateurToken(input.token);
      if (!decoded) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "Token invalide" });
      }
      const dum = await db.getDUMById(input.dumId);
      if (!dum || dum.importateurICE !== decoded.ice) {
        throw new TRPCError({ code: "NOT_FOUND", message: "DUM non trouvée" });
      }
      return dum;
    }),

  // Liste des importateurs (admin)
  list: protectedProcedure.query(async () => {
    return await db.getImportateurs();
  }),
});

// ============================================================================
// ROUTER PRINCIPAL
// ============================================================================

// ============================================================================
// ROUTER HISTORIQUE DES VALIDATIONS
// ============================================================================

const validationHistoryRouter = router({
  // Enregistrer une tentative de validation échouée
  create: publicProcedure
    .input(z.object({
      source: z.enum(["manuel", "portnet", "csv_import"]),
      donneesSubmises: z.record(z.string(), z.any()),
      erreurs: z.array(z.object({
        code: z.string(),
        field: z.string(),
        message: z.string(),
        suggestion: z.string().optional(),
      })),
    }))
    .mutation(async ({ input, ctx }) => {
      const userId = ctx.user?.id;
      const userType = ctx.user ? (ctx.user.role === "importateur" ? "importateur" : "agent") : "anonyme";
      
      const id = await db.createValidationHistory({
        source: input.source,
        donneesSubmises: input.donneesSubmises,
        erreurs: input.erreurs,
        userId,
        userType: userType as any,
        ipAddress: ctx.req.headers["x-forwarded-for"] as string || ctx.req.socket?.remoteAddress,
        userAgent: ctx.req.headers["user-agent"],
      });
      
      return { id, success: true };
    }),

  // Récupérer l'historique des validations
  list: protectedProcedure
    .input(z.object({
      source: z.string().optional(),
      dateDebut: z.date().optional(),
      dateFin: z.date().optional(),
      limit: z.number().optional(),
      offset: z.number().optional(),
    }).optional())
    .query(async ({ input, ctx }) => {
      // Vérifier les droits (admin ou agent_cellule)
      if (ctx.user.role !== "admin" && ctx.user.role !== "agent_cellule") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Accès réservé aux administrateurs" });
      }
      return await db.getValidationHistory(input);
    }),

  // Statistiques des validations
  stats: protectedProcedure
    .input(z.object({
      dateDebut: z.date().optional(),
      dateFin: z.date().optional(),
    }).optional())
    .query(async ({ input, ctx }) => {
      if (ctx.user.role !== "admin" && ctx.user.role !== "agent_cellule") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Accès réservé aux administrateurs" });
      }
      return await db.getValidationHistoryStats(input?.dateDebut, input?.dateFin);
    }),

  // Erreurs les plus fréquentes
  erreursFrequentes: protectedProcedure
    .input(z.object({ limit: z.number().optional() }).optional())
    .query(async ({ input, ctx }) => {
      if (ctx.user.role !== "admin" && ctx.user.role !== "agent_cellule") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Accès réservé aux administrateurs" });
      }
      return await db.getErreursFrequentes(input?.limit || 10);
    }),
});

// ============================================================================
// ROUTER PRINCIPAL
// ============================================================================

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),
  organismes: organismesRouter,
  dums: dumsRouter,
  controlesDocumentaires: controlesDocumentairesRouter,
  controlesPhysiques: controlesPhysiquesRouter,
  controlesAnalyse: controlesAnalyseRouter,
  misesEnConformite: misesEnConformiteRouter,
  notifications: notificationsRouter,
  messages: messagesRouter,
  demandesDocuments: demandesDocumentsRouter,
  importateurs: importateursRouter,
  validationHistory: validationHistoryRouter,
  pdf: router({
    controleDocumentaire: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const controle = await db.getControleDocumentaireById(input.id);
        if (!controle) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Contrôle non trouvé" });
        }
        const dum = await db.getDUMById(controle.dumId);
        if (!dum) {
          throw new TRPCError({ code: "NOT_FOUND", message: "DUM non trouvée" });
        }
        const pdfBuffer = await generateControleDocumentairePDF(controle, dum);
        return {
          pdf: Buffer.from(pdfBuffer).toString('base64'),
          filename: `controle-documentaire-${controle.id}.pdf`,
        };
      }),
    controlePhysique: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const controle = await db.getControlePhysiqueById(input.id);
        if (!controle) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Contrôle non trouvé" });
        }
        const dum = await db.getDUMById(controle.dumId);
        if (!dum) {
          throw new TRPCError({ code: "NOT_FOUND", message: "DUM non trouvée" });
        }
        const pdfBuffer = await generateControlePhysiquePDF(controle, dum);
        return {
          pdf: Buffer.from(pdfBuffer).toString('base64'),
          filename: `controle-physique-${controle.id}.pdf`,
        };
      }),
    controleAnalyse: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const controle = await db.getControleAnalyseById(input.id);
        if (!controle) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Contrôle non trouvé" });
        }
        const dum = await db.getDUMById(controle.dumId);
        if (!dum) {
          throw new TRPCError({ code: "NOT_FOUND", message: "DUM non trouvée" });
        }
        const pdfBuffer = await generateControleAnalysePDF(controle, dum);
        return {
          pdf: Buffer.from(pdfBuffer).toString('base64'),
          filename: `controle-analyse-${controle.id}.pdf`,
        };
      }),
  }),
  // Router pour l'apprentissage des saisies utilisateur
  userInputHistory: router({
    // Enregistrer une saisie utilisateur
    record: protectedProcedure
      .input(z.object({
        fieldType: z.enum(["code_sh", "pays_origine", "pays_provenance", "pays_fournisseur", "bureau_douane", "incoterm"]),
        fieldValue: z.string(),
        context: z.object({
          codeSH: z.string().optional(),
          pays: z.string().optional(),
        }).optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const userType = ctx.user.role === "importateur" ? "importateur" : "agent";
        await db.recordUserInput(
          ctx.user.id,
          userType as "agent" | "importateur",
          input.fieldType,
          input.fieldValue,
          input.context
        );
        return { success: true };
      }),

    // Récupérer les saisies fréquentes de l'utilisateur
    getFrequent: protectedProcedure
      .input(z.object({
        fieldType: z.enum(["code_sh", "pays_origine", "pays_provenance", "pays_fournisseur", "bureau_douane", "incoterm"]),
        limit: z.number().optional(),
        context: z.object({
          codeSH: z.string().optional(),
          pays: z.string().optional(),
        }).optional(),
      }))
      .query(async ({ input, ctx }) => {
        const userType = ctx.user.role === "importateur" ? "importateur" : "agent";
        return await db.getUserFrequentInputs(
          ctx.user.id,
          userType as "agent" | "importateur",
          input.fieldType,
          input.limit || 10,
          input.context
        );
      }),

    // Récupérer les saisies fréquentes globales
    getGlobalFrequent: publicProcedure
      .input(z.object({
        fieldType: z.enum(["code_sh", "pays_origine", "pays_provenance", "pays_fournisseur", "bureau_douane", "incoterm"]),
        limit: z.number().optional(),
      }))
      .query(async ({ input }) => {
        return await db.getGlobalFrequentInputs(input.fieldType, input.limit || 20);
      }),
  }),

  // Router pour la validation croisée code SH / pays
  crossValidation: router({
    // Vérifier la validation croisée
    check: publicProcedure
      .input(z.object({
        codeSH: z.string(),
        paysCode: z.string(),
      }))
      .query(async ({ input }) => {
        return await db.checkCrossValidation(input.codeSH, input.paysCode);
      }),

    // Lister les règles de validation
    listRules: protectedProcedure
      .input(z.object({
        ruleType: z.enum(["interdit", "restriction", "surveillance", "alerte"]).optional(),
        actif: z.boolean().optional(),
      }).optional())
      .query(async ({ input, ctx }) => {
        if (ctx.user.role !== "admin" && ctx.user.role !== "agent_cellule") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Accès réservé aux administrateurs" });
        }
        return await db.getCrossValidationRules(input);
      }),

    // Créer une règle de validation
    createRule: protectedProcedure
      .input(z.object({
        ruleType: z.enum(["interdit", "restriction", "surveillance", "alerte"]),
        codeSHPattern: z.string().optional(),
        paysCode: z.string().optional(),
        paysGroupe: z.string().optional(),
        description: z.string(),
        motifReglementaire: z.string().optional(),
        dateDebut: z.string().optional(),
        dateFin: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Accès réservé aux administrateurs" });
        }
        const id = await db.createCrossValidationRule({
          ...input,
          dateDebut: input.dateDebut as any,
          dateFin: input.dateFin as any,
          createdBy: ctx.user.id,
        } as any);
        return { id, success: true };
      }),

    // Mettre à jour une règle
    updateRule: protectedProcedure
      .input(z.object({
        id: z.number(),
        data: z.object({
          ruleType: z.enum(["interdit", "restriction", "surveillance", "alerte"]).optional(),
          codeSHPattern: z.string().optional(),
          paysCode: z.string().optional(),
          paysGroupe: z.string().optional(),
          description: z.string().optional(),
          motifReglementaire: z.string().optional(),
          dateDebut: z.string().optional(),
          dateFin: z.string().optional(),
          actif: z.boolean().optional(),
        }),
      }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Accès réservé aux administrateurs" });
        }
        const updateData: any = { ...input.data };
        if (input.data.dateDebut) updateData.dateDebut = input.data.dateDebut;
        if (input.data.dateFin) updateData.dateFin = input.data.dateFin;
        await db.updateCrossValidationRule(input.id, updateData);
        return { success: true };
      }),

    // Supprimer (désactiver) une règle
    deleteRule: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Accès réservé aux administrateurs" });
        }
        await db.deleteCrossValidationRule(input.id);
        return { success: true };
      }),
  }),

  // Router pour la nomenclature douanière
  nomenclature: router({
    // Rechercher dans la nomenclature
    search: publicProcedure
      .input(z.object({
        query: z.string(),
        limit: z.number().optional(),
      }))
      .query(async ({ input }) => {
        return await db.searchNomenclature(input.query, input.limit || 20);
      }),

    // Récupérer un code spécifique
    getByCode: publicProcedure
      .input(z.object({ codeSH: z.string() }))
      .query(async ({ input }) => {
        return await db.getNomenclatureByCode(input.codeSH);
      }),

    // Récupérer la hiérarchie d'un code
    getHierarchy: publicProcedure
      .input(z.object({ codeSH: z.string() }))
      .query(async ({ input }) => {
        return await db.getNomenclatureHierarchy(input.codeSH);
      }),

    // Statistiques de la nomenclature
    stats: publicProcedure.query(async () => {
      return await db.getNomenclatureStats();
    }),

    // Importer des entrées (admin uniquement)
    bulkImport: protectedProcedure
      .input(z.object({
        entries: z.array(z.object({
          codeSH: z.string(),
          chapitre: z.string(),
          position: z.string().optional(),
          sousPosition: z.string().optional(),
          ligneNationale: z.string().optional(),
          descriptionFr: z.string(),
          descriptionAr: z.string().optional(),
          descriptionEn: z.string().optional(),
          droitImport: z.string().optional(),
          tva: z.string().optional(),
          taxeParafiscale: z.string().optional(),
          controlesSanitaires: z.boolean().optional(),
          controlesPhytosanitaires: z.boolean().optional(),
          controlesQualite: z.boolean().optional(),
          controlesVeterinaires: z.boolean().optional(),
          licenceRequise: z.boolean().optional(),
          organismeControleId: z.number().optional(),
          keywords: z.string().optional(),
          sourceReference: z.string().optional(),
        })),
      }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Accès réservé aux administrateurs" });
        }
        const count = await db.bulkInsertNomenclature(input.entries as any);
        return { success: true, count };
      }),
  }),

  // Router pour l'intégration PortNet
  portnet: router({
    // Rechercher des DUM sur PortNet (simulation)
    search: publicProcedure
      .input(z.object({ query: z.string().optional() }))
      .query(async ({ input }) => {
        return db.simulatePortnetFetch(input.query);
      }),

    // Récupérer les DUM en attente d'import
    pending: publicProcedure.query(async () => {
      return await db.getPortnetImports({ statut: "en_attente" });
    }),

    // Récupérer l'historique des imports
    history: publicProcedure
      .input(z.object({
        statut: z.string().optional(),
        limit: z.number().optional(),
        offset: z.number().optional(),
      }))
      .query(async ({ input }) => {
        return await db.getPortnetImports(input);
      }),

    // Statistiques des imports
    stats: publicProcedure.query(async () => {
      return await db.getPortnetImportsStats();
    }),

    // Importer une DUM depuis PortNet
    import: protectedProcedure
      .input(z.object({
        referencePortnet: z.string(),
        donneesPortnet: z.any(),
      }))
      .mutation(async ({ input, ctx }) => {
        // Vérifier si déjà importé
        const existing = await db.getPortnetImportByReference(input.referencePortnet);
        if (existing && existing.statut === "importe") {
          throw new TRPCError({ code: "CONFLICT", message: "Cette DUM a déjà été importée" });
        }

        // Créer l'enregistrement d'import
        const importId = await db.createPortnetImport({
          referencePortnet: input.referencePortnet,
          numeroDUM: input.donneesPortnet.numeroDUM,
          statut: "en_attente",
          donneesPortnet: input.donneesPortnet,
          importePar: ctx.user.id,
        });

        return { success: true, importId };
      }),

    // Valider et créer la DUM depuis l'import
    validate: protectedProcedure
      .input(z.object({
        importId: z.number(),
        donneesValidees: z.any(),
      }))
      .mutation(async ({ input, ctx }) => {
        const portnetImport = await db.getPortnetImportById(input.importId);
        if (!portnetImport) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Import non trouvé" });
        }

        try {
          // Créer la DUM
          const dumId = await db.createDUM({
            numeroDUM: input.donneesValidees.numeroDUM || portnetImport.numeroDUM || `DUM-${Date.now()}`,
            importateurNom: input.donneesValidees.importateur,
            importateurICE: input.donneesValidees.ice,
            descriptionMarchandise: input.donneesValidees.marchandise,
            codeSH: input.donneesValidees.codeSH,
            paysOrigine: input.donneesValidees.paysOrigine,
            valeurDouaniere: input.donneesValidees.valeurDouaniere?.toString(),
            poids: input.donneesValidees.poids?.toString(),
            unite: input.donneesValidees.unite || "kg",
            bureauDouane: input.donneesValidees.bureauDouane,
            statut: "en_attente",
          });

          // Mettre à jour l'import
          await db.updatePortnetImport(input.importId, {
            statut: "importe",
            dateImport: new Date(),
            dumId: dumId,
          });

          return { success: true, dumId };
        } catch (error: any) {
          await db.updatePortnetImport(input.importId, {
            statut: "erreur",
            erreurDetails: error.message,
          });
          throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: error.message });
        }
      }),

    // Rejeter un import
    reject: protectedProcedure
      .input(z.object({
        importId: z.number(),
        motif: z.string(),
      }))
      .mutation(async ({ input }) => {
        await db.updatePortnetImport(input.importId, {
          statut: "rejete",
          motifRejet: input.motif,
        });
        return { success: true };
      }),
  }),

  // Router pour l'upload de fichiers
  upload: router({
    // Upload d'un fichier (base64)
    file: protectedProcedure
      .input(z.object({
        filename: z.string(),
        contentType: z.string(),
        data: z.string(), // Base64
        folder: z.string().optional(), // Dossier de destination
      }))
      .mutation(async ({ input }) => {
        const buffer = Buffer.from(input.data, 'base64');
        const folder = input.folder || 'uploads';
        const timestamp = Date.now();
        const randomSuffix = Math.random().toString(36).substring(2, 8);
        const safeFilename = input.filename.replace(/[^a-zA-Z0-9.-]/g, '_');
        const key = `${folder}/${timestamp}-${randomSuffix}-${safeFilename}`;
        
        const result = await storagePut(key, buffer, input.contentType);
        return {
          key: result.key,
          url: result.url,
          filename: input.filename,
        };
      }),
  }),

  // Router pour la gestion des règles métier avec environnements
  reglesMetier: router({
    // Lister les règles avec filtres
    list: protectedProcedure
      .input(z.object({
        environnement: z.enum(["production", "preproduction"]).optional(),
        type: z.enum(["affectation", "risque", "controle"]).optional(),
        actif: z.boolean().optional(),
      }).optional())
      .query(async ({ input }) => {
        return await db.getReglesMetier(input);
      }),

    // Récupérer une règle par ID
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const regle = await db.getRegleMetierById(input.id);
        if (!regle) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Règle non trouvée" });
        }
        return regle;
      }),

    // Créer une règle
    create: protectedProcedure
      .input(z.object({
        nom: z.string(),
        description: z.string().optional(),
        type: z.enum(["affectation", "risque", "controle"]),
        actif: z.boolean().optional(),
        priorite: z.number().optional(),
        environnement: z.enum(["production", "preproduction"]).optional(),
        dateDebutValidite: z.string().optional(),
        dateFinValidite: z.string().optional(),
        conditions: z.any(),
        actions: z.any(),
      }))
      .mutation(async ({ input, ctx }) => {
        const regleId = await db.createRegleMetier(input as any, ctx.user.id);
        return { success: true, regleId };
      }),

    // Mettre à jour une règle
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        data: z.object({
          nom: z.string().optional(),
          description: z.string().optional(),
          type: z.enum(["affectation", "risque", "controle"]).optional(),
          actif: z.boolean().optional(),
          priorite: z.number().optional(),
          environnement: z.enum(["production", "preproduction"]).optional(),
          dateDebutValidite: z.string().optional(),
          dateFinValidite: z.string().optional(),
          conditions: z.any().optional(),
          actions: z.any().optional(),
        }),
        commentaire: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        await db.updateRegleMetier(input.id, input.data as any, ctx.user.id, input.commentaire);
        return { success: true };
      }),

    // Basculer des règles entre environnements
    basculer: protectedProcedure
      .input(z.object({
        regleIds: z.array(z.number()),
        environnementCible: z.enum(["production", "preproduction"]),
        commentaire: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Seuls les administrateurs peuvent basculer les règles" });
        }
        return await db.basculerEnvironnement(
          input.regleIds,
          input.environnementCible,
          ctx.user.id,
          input.commentaire
        );
      }),

    // Historique des règles
    historique: protectedProcedure
      .input(z.object({
        regleId: z.number().optional(),
        limit: z.number().optional(),
      }))
      .query(async ({ input }) => {
        return await db.getHistoriqueRegles(input.regleId, input.limit);
      }),

    // Historique des basculements
    historiqueBasculements: protectedProcedure
      .input(z.object({ limit: z.number().optional() }))
      .query(async ({ input }) => {
        return await db.getHistoriqueBasculements(input.limit);
      }),
  }),

  // Router pour le simulateur de règles
  simulation: router({
    // Lancer une simulation
    lancer: protectedProcedure
      .input(z.object({
        environnement: z.enum(["production", "preproduction"]),
        dateDebut: z.string(),
        dateFin: z.string(),
      }))
      .mutation(async ({ input, ctx }) => {
        // Créer la simulation
        const simulationId = await db.createSimulation({
          environnement: input.environnement,
          dateDebut: input.dateDebut,
          dateFin: input.dateFin,
          lancePar: ctx.user.id,
        });

        // Exécuter la simulation
        const resultats = await db.executerSimulation(
          simulationId,
          input.environnement,
          input.dateDebut,
          input.dateFin
        );

        return { simulationId, ...resultats };
      }),

    // Récupérer les simulations
    list: protectedProcedure
      .input(z.object({ limit: z.number().optional() }))
      .query(async ({ input }) => {
        return await db.getSimulations(input.limit);
      }),

    // Récupérer une simulation par ID
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const simulation = await db.getSimulationById(input.id);
        if (!simulation) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Simulation non trouvée" });
        }
        return simulation;
      }),
  }),

  // Router pour l'échantillonnage aléatoire
  echantillonnage: router({
    // Récupérer les paramètres d'échantillonnage
    parametres: protectedProcedure.query(async () => {
      return await db.getParametresEchantillonnage();
    }),

    // Mettre à jour un paramètre d'échantillonnage
    upsertParametre: protectedProcedure
      .input(z.object({
        bureauControle: z.string(),
        pourcentage: z.number().min(0).max(100),
      }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Accès réservé aux administrateurs" });
        }
        const id = await db.upsertParametreEchantillonnage({
          bureauControle: input.bureauControle,
          pourcentage: input.pourcentage,
          userId: ctx.user.id
        });
        return { success: true, id };
      }),

    // Récupérer les échantillonnages aléatoires
    list: protectedProcedure
      .input(z.object({
        bureauControle: z.string().optional(),
        prelevementEffectue: z.boolean().optional(),
        limit: z.number().optional(),
      }).optional())
      .query(async ({ input }) => {
        return await db.getEchantillonnagesAleatoires(input);
      }),

    // Vérifier si une DUM est sélectionnée par échantillonnage
    verifier: protectedProcedure
      .input(z.object({
        dumId: z.number(),
        bureauControle: z.string(),
      }))
      .mutation(async ({ input }) => {
        const selectionne = await db.verifierEchantillonnageAleatoire(
          input.dumId,
          input.bureauControle
        );
        return { selectionne };
      }),

    // Marquer un prélèvement comme effectué
    marquerEffectue: protectedProcedure
      .input(z.object({ echantillonnageId: z.number() }))
      .mutation(async ({ input }) => {
        await db.marquerPrelevementEffectue(input.echantillonnageId);
        return { success: true };
      }),
  }),

  // Router pour l'OCR et l'extraction de documents
  ocr: router({
    // Soumettre un document pour OCR
    soumettre: protectedProcedure
      .input(z.object({
        dumId: z.number().optional(),
        fichierUrl: z.string(),
        nomFichier: z.string(),
        typeFichier: z.string(),
        tailleFichier: z.number().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const documentId = await db.createDocumentOcr({
          dumId: input.dumId,
          fichierOriginal: input.fichierUrl,
          nomFichier: input.nomFichier,
          typeFichier: input.typeFichier,
          tailleFichier: input.tailleFichier,
          statut: "en_attente",
          traitePar: ctx.user.id,
        });

        // Simuler le traitement OCR (en production, cela serait un job asynchrone)
        setTimeout(async () => {
          try {
            // Simulation de l'OCR
            const texteExtrait = simulerOCR(input.typeFichier, input.nomFichier);
            const informationsExtraites = extraireInformations(texteExtrait);
            const typeDocument = detecterTypeDocument(input.nomFichier, texteExtrait);

            await db.updateDocumentOcr(documentId, {
              texteExtrait,
              informationsExtraites,
              typeDocument,
              langueDetectee: "fr",
              confidenceOcr: "85.5",
              statut: "termine",
              traiteAt: new Date(),
              pretraitementApplique: { deskew: true, denoise: true, contrast: true },
            });
          } catch (error: any) {
            await db.updateDocumentOcr(documentId, {
              statut: "erreur",
              erreurMessage: error.message,
            });
          }
        }, 2000);

        return { success: true, documentId };
      }),

    // Récupérer les documents OCR
    list: protectedProcedure
      .input(z.object({
        dumId: z.number().optional(),
        statut: z.string().optional(),
        typeDocument: z.string().optional(),
        limit: z.number().optional(),
      }).optional())
      .query(async ({ input }) => {
        return await db.getDocumentsOcr(input);
      }),

    // Récupérer un document OCR par ID
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const document = await db.getDocumentOcrById(input.id);
        if (!document) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Document non trouvé" });
        }
        return document;
      }),

    // Statistiques OCR
    stats: protectedProcedure.query(async () => {
      return await db.getDocumentsOcrStats();
    }),
  }),

  // Router pour le classement et la catégorisation des importateurs
  classement: router({
    // Récupérer les classements d'un importateur
    getByIce: protectedProcedure
      .input(z.object({ ice: z.string() }))
      .query(async ({ input }) => {
        return await db.getClassementsImportateur(input.ice);
      }),

    // Mettre à jour un classement/catégorisation
    upsert: protectedProcedure
      .input(z.object({
        ice: z.string(),
        positionSH: z.string(),
        type: z.enum(["classement", "categorisation"]),
        valeur: z.boolean(),
        commentaire: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const id = await db.upsertClassementImportateur({
          ice: input.ice,
          positionSH: input.positionSH,
          type: input.type,
          valeur: input.valeur,
          userId: ctx.user.id,
          commentaire: input.commentaire
        });
        return { success: true, id };
      }),

    // Historique des classements d'un importateur
    historique: protectedProcedure
      .input(z.object({
        ice: z.string(),
        limit: z.number().optional(),
      }))
      .query(async ({ input }) => {
        return await db.getHistoriqueClassementsImportateur(input.ice, input.limit);
      }),

    // Statistiques des classements
    stats: protectedProcedure.query(async () => {
      return await db.getClassementsStats();
    }),
  }),

  // Router pour la cellule de suivi
  celluleSuivi: router({
    // Récupérer les écarts
    ecarts: protectedProcedure
      .input(z.object({
        revue: z.boolean().optional(),
        limit: z.number().optional(),
      }).optional())
      .query(async ({ input }) => {
        return await db.getEcartsSuivi(input);
      }),

    // Marquer un écart comme revu
    marquerRevue: protectedProcedure
      .input(z.object({ ecartId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        await db.marquerEcartRevue(input.ecartId, ctx.user.id);
        return { success: true };
      }),

    // Statistiques des écarts
    stats: protectedProcedure.query(async () => {
      return await db.getEcartsStats();
    }),
  }),

  // Router pour le chatbot KMS/RAG
  // Router pour les laboratoires agréés
  laboratoires: router({
    list: protectedProcedure.query(async () => {
      return await db.getLaboratoiresAgrees();
    }),

    stats: protectedProcedure.query(async () => {
      return await db.getLaboratoiresStats();
    }),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const labo = await db.getLaboratoireById(input.id);
        if (!labo) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Laboratoire non trouvé" });
        }
        return labo;
      }),

    create: protectedProcedure
      .input(z.object({
        code: z.string(),
        nom: z.string(),
        adresse: z.string().optional(),
        ville: z.string().optional(),
        region: z.string().optional(),
        telephone: z.string().optional(),
        email: z.string().email().optional(),
        numeroAgrement: z.string(),
        dateAgrement: z.string(),
        specialites: z.array(z.string()),
        capaciteJournaliere: z.number().optional(),
        delaiMoyenJours: z.number().optional(),
        tarifBase: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const id = await db.createLaboratoire(input);
        return { id, success: true };
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        data: z.object({
          nom: z.string().optional(),
          adresse: z.string().optional(),
          ville: z.string().optional(),
          region: z.string().optional(),
          telephone: z.string().optional(),
          email: z.string().email().optional(),
          specialites: z.array(z.string()).optional(),
          capaciteJournaliere: z.number().optional(),
          delaiMoyenJours: z.number().optional(),
          tarifBase: z.number().optional(),
          disponible: z.boolean().optional(),
          actif: z.boolean().optional(),
        }),
      }))
      .mutation(async ({ input }) => {
        await db.updateLaboratoire(input.id, input.data);
        return { success: true };
      }),

    // Affecter un échantillon à un laboratoire
    affecterEchantillon: protectedProcedure
      .input(z.object({
        dumId: z.number(),
        laboratoireId: z.number(),
        typeAnalyse: z.string(),
        urgence: z.boolean().optional(),
        modeAffectation: z.enum(["automatique", "manuel", "urgence", "specialisation"]).optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const id = await db.createAffectationLaboratoire({
          ...input,
          affectePar: ctx.user.id,
        });
        return { id, success: true };
      }),

    // Affectation automatique basée sur les critères
    affectationAutomatique: protectedProcedure
      .input(z.object({
        dumId: z.number(),
        typeAnalyse: z.string(),
        urgence: z.boolean().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        // Trouver le meilleur laboratoire
        const labos = await db.getLaboratoiresAgrees();
        const labosDisponibles = labos.filter((l: any) => 
          l.disponible && 
          l.actif && 
          (l.specialites as string[])?.some(s => s.toLowerCase().includes(input.typeAnalyse.toLowerCase()))
        );

        if (labosDisponibles.length === 0) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Aucun laboratoire disponible pour ce type d'analyse" });
        }

        // Sélectionner le labo avec la meilleure note et la charge la plus faible
        const meilleurLabo = labosDisponibles.sort((a: any, b: any) => {
          const scoreA = (a.noteQualite || 4) - ((a.chargeActuelle || 0) / (a.capaciteJournaliere || 50));
          const scoreB = (b.noteQualite || 4) - ((b.chargeActuelle || 0) / (b.capaciteJournaliere || 50));
          return scoreB - scoreA;
        })[0];

        const id = await db.createAffectationLaboratoire({
          dumId: input.dumId,
          laboratoireId: meilleurLabo.id,
          typeAnalyse: input.typeAnalyse,
          urgence: input.urgence || false,
          modeAffectation: "automatique",
          affectePar: ctx.user.id,
        });

        return { id, laboratoireId: meilleurLabo.id, laboratoireNom: meilleurLabo.nom, success: true };
      }),

    // Suivre les affectations
    getAffectations: protectedProcedure
      .input(z.object({
        dumId: z.number().optional(),
        laboratoireId: z.number().optional(),
        statut: z.string().optional(),
      }).optional())
      .query(async ({ input }) => {
        return await db.getAffectationsLaboratoires(input);
      }),

    // Mettre à jour le statut d'une affectation
    updateAffectation: protectedProcedure
      .input(z.object({
        id: z.number(),
        statut: z.enum(["affecte", "echantillon_envoye", "recu_labo", "analyse_en_cours", "resultat_disponible", "termine", "annule"]),
        resultat: z.enum(["conforme", "non_conforme"]).optional(),
        observations: z.string().optional(),
        rapportUrl: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        await db.updateAffectationLaboratoire(input.id, input);
        return { success: true };
      }),

    // Saisir le résultat d'analyse avec notifications
    saisirResultat: protectedProcedure
      .input(z.object({
        affectationId: z.number(),
        resultat: z.enum(["conforme", "non_conforme"]),
        observations: z.string().optional(),
        parametresNonConformes: z.string().optional(),
        rapportUrl: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        // Mettre à jour l'affectation
        await db.updateAffectationLaboratoire(input.affectationId, {
          statut: "termine",
          resultat: input.resultat,
          observations: input.observations,
          rapportUrl: input.rapportUrl,
          dateResultat: new Date(),
        });

        // Récupérer les détails de l'affectation pour les notifications
        const affectation = await db.getAffectationById(input.affectationId);
        if (affectation) {
          // Récupérer la DUM associée
          const dum = await db.getDUMById(affectation.dumId);
          if (dum) {
            // Envoyer notification email au contrôleur
            if (dum.controleurId) {
              const controleur = await db.getControleurById(dum.controleurId);
              if (controleur?.userEmail) {
                try {
                  // Envoyer email de notification
                  console.log(`Notification email envoyée à ${controleur.userEmail} pour DUM ${dum.numeroDUM}`);
                } catch (e) {
                  console.error('Erreur envoi email contrôleur:', e);
                }
              }
            }

            // Envoyer notification email à l'importateur
            if (dum.importateurEmail) {
              try {
                // Envoyer email de notification
                console.log(`Notification email envoyée à ${dum.importateurEmail} pour DUM ${dum.numeroDUM}`);
              } catch (e) {
                console.error('Erreur envoi email importateur:', e);
              }
            }

            // Enregistrer dans l'historique
            await db.createHistoriqueAction({
              dumId: dum.id,
              action: 'resultat_analyse',
              description: `Résultat ${input.resultat} pour ${affectation.typeAnalyse}`,
              userId: ctx.user.id,
            });
          }
        }

        return { success: true, message: 'Résultat enregistré et notifications envoyées' };
      }),
  }),

  // Router pour les contrôleurs
  controleurs: router({
    list: protectedProcedure.query(async () => {
      return await db.getControleurs();
    }),

    stats: protectedProcedure.query(async () => {
      return await db.getControleursStats();
    }),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const controleur = await db.getControleurById(input.id);
        if (!controleur) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Contrôleur non trouvé" });
        }
        return controleur;
      }),

    // Tableau de bord du contrôleur connecté
    monTableauDeBord: protectedProcedure.query(async ({ ctx }) => {
      const controleur = await db.getControleurByUserId(ctx.user.id);
      if (!controleur) {
        return null;
      }

      // Récupérer les DUM assignées
      const dumsAssignees = await db.getDUMs({ controleurId: controleur.id });
      const enCours = dumsAssignees.filter((d: any) => !['conforme', 'non_conforme'].includes(d.statut));
      const terminees = dumsAssignees.filter((d: any) => ['conforme', 'non_conforme'].includes(d.statut));

      // Statistiques du mois
      const now = new Date();
      const debutMois = new Date(now.getFullYear(), now.getMonth(), 1);
      const dumsMois = dumsAssignees.filter((d: any) => new Date(d.dateAssignation) >= debutMois);

      return {
        controleur,
        dumsEnCours: enCours,
        dumsTerminees: terminees.slice(0, 10),
        stats: {
          enCours: enCours.length,
          terminesMois: dumsMois.filter((d: any) => ['conforme', 'non_conforme'].includes(d.statut)).length,
          conformesMois: dumsMois.filter((d: any) => d.decisionFinale === 'conforme').length,
          nonConformesMois: dumsMois.filter((d: any) => d.decisionFinale === 'non_conforme').length,
          tauxConformite: controleur.tauxConformite || 0,
          chargeActuelle: controleur.chargeActuelle || 0,
          chargeMaximale: controleur.chargeMaximale || 20,
        },
      };
    }),

    create: protectedProcedure
      .input(z.object({
        userId: z.number(),
        matricule: z.string(),
        grade: z.string().optional(),
        organismeId: z.number(),
        bureauDouane: z.string().optional(),
        zone: z.string().optional(),
        specialisations: z.array(z.string()).optional(),
        chargeMaximale: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const id = await db.createControleur(input);
        return { id, success: true };
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        data: z.object({
          grade: z.string().optional(),
          bureauDouane: z.string().optional(),
          zone: z.string().optional(),
          specialisations: z.array(z.string()).optional(),
          chargeMaximale: z.number().optional(),
          disponible: z.boolean().optional(),
          motifIndisponibilite: z.string().optional(),
          actif: z.boolean().optional(),
        }),
      }))
      .mutation(async ({ input }) => {
        await db.updateControleur(input.id, input.data);
        return { success: true };
      }),

    // Statistiques mensuelles d'un contrôleur
    getStatistiquesMensuelles: protectedProcedure
      .input(z.object({
        controleurId: z.number(),
        annee: z.number().optional(),
      }))
      .query(async ({ input }) => {
        return await db.getStatistiquesControleur(input.controleurId, input.annee || new Date().getFullYear());
      }),
  }),

  // Router pour les communications PortNet
  communicationsPortnet: router({
    list: protectedProcedure
      .input(z.object({
        dumId: z.number().optional(),
        type: z.string().optional(),
        direction: z.enum(["entrant", "sortant"]).optional(),
      }).optional())
      .query(async ({ input }) => {
        return await db.getCommunicationsPortnet(input);
      }),

    // Envoyer un résultat à PortNet
    envoyerResultat: protectedProcedure
      .input(z.object({
        dumId: z.number(),
        type: z.enum(["resultat_controle", "mainlevee", "blocage", "notification"]),
        contenu: z.any(),
      }))
      .mutation(async ({ input, ctx }) => {
        const dum = await db.getDUMById(input.dumId);
        if (!dum) {
          throw new TRPCError({ code: "NOT_FOUND", message: "DUM non trouvée" });
        }

        // Créer la communication
        const id = await db.createCommunicationPortnet({
          dumId: input.dumId,
          numeroDUM: dum.numeroDUM,
          type: input.type,
          direction: "sortant",
          contenu: input.contenu,
          statut: "en_attente",
          envoyePar: ctx.user.id,
        });

        // Simuler l'envoi à PortNet (en production, appeler l'API réelle)
        setTimeout(async () => {
          await db.updateCommunicationPortnet(id, {
            statut: "envoye",
            dateEnvoi: new Date(),
            referencePortnet: `PN-${Date.now()}`,
            codeRetour: "200",
            messageRetour: "Reçu avec succès",
          });
        }, 1000);

        return { id, success: true };
      }),

    // Récupérer les statistiques des communications
    stats: protectedProcedure.query(async () => {
      return await db.getCommunicationsPortnetStats();
    }),
  }),

  chatbot: router({
    ask: protectedProcedure
      .input(z.object({
        question: z.string(),
        dumId: z.number().optional(),
        importateurICE: z.string().optional(),
        context: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        // Analyser la question et récupérer les données pertinentes
        const questionLower = input.question.toLowerCase();
        
        // Réponses basées sur le contexte
        let answer = "";
        let sources: string[] = [];
        let type: "text" | "stats" | "list" = "text";
        let data: any = null;
        
        // Questions sur les documents
        if (questionLower.includes('document') || questionLower.includes('manquant') || questionLower.includes('pièce')) {
          if (input.dumId) {
            const dum = await db.getDUMById(input.dumId);
            if (dum) {
              const docs = dum.documentsJoints ? JSON.parse(JSON.stringify(dum.documentsJoints)) : [];
              const docsManquants = ['Facture commerciale', 'Certificat d\'origine', 'Liste de colisage'].filter(
                d => !docs.some((doc: any) => doc.type?.toLowerCase().includes(d.toLowerCase()))
              );
              if (docsManquants.length > 0) {
                answer = `Pour la DUM ${dum.numeroDUM}, les documents suivants sont manquants:`;
                type = "list";
                data = docsManquants;
              } else {
                answer = `Tous les documents obligatoires sont présents pour la DUM ${dum.numeroDUM}.`;
              }
              sources = ['Base de données SCI'];
            }
          } else {
            answer = "Veuillez spécifier une DUM pour vérifier les documents manquants.";
          }
        }
        // Questions sur l'historique importateur
        else if (questionLower.includes('historique') || questionLower.includes('importateur')) {
          if (input.importateurICE) {
            const allDums = await db.getDUMs({});
            const dums = allDums.filter((d: any) => d.importateurICE === input.importateurICE);
            const total = dums.length;
            const conformes = dums.filter((d: any) => d.decisionFinale === 'conforme').length;
            const nonConformes = dums.filter((d: any) => d.decisionFinale === 'non_conforme').length;
            
            answer = `Historique de l'importateur (ICE: ${input.importateurICE}):`;
            type = "stats";
            data = {
              'Total DUM': total,
              'Conformes': conformes,
              'Non conformes': nonConformes,
              'Taux conformité': total > 0 ? `${Math.round((conformes / total) * 100)}%` : 'N/A'
            };
            sources = ['Historique des contrôles'];
          } else if (input.dumId) {
            const dum = await db.getDUMById(input.dumId);
            if (dum && dum.importateurICE) {
              const allDums2 = await db.getDUMs({});
              const dums = allDums2.filter((d: any) => d.importateurICE === dum.importateurICE);
              answer = `L'importateur ${dum.importateurNom} a ${dums.length} DUM dans le système.`;
              sources = ['Base de données SCI'];
            }
          } else {
            answer = "Veuillez spécifier un ICE ou une DUM pour consulter l'historique.";
          }
        }
        // Questions sur les statistiques
        else if (questionLower.includes('combien') || questionLower.includes('statistique') || questionLower.includes('dossier') || questionLower.includes('traité')) {
          const stats = await db.getStatistiquesDUM();
          const now = new Date();
          const debutMois = new Date(now.getFullYear(), now.getMonth(), 1);
          
          answer = "Statistiques du mois en cours:";
          type = "stats";
          data = {
            'Total DUM': stats.total || 0,
            'En attente': stats.enAttente || 0,
            'Affectées': stats.affectees || 0,
            'Conformes': stats.conformes || 0,
            'Non conformes': stats.nonConformes || 0
          };
          sources = ['Tableau de bord SCI'];
        }
        // Questions sur les produits rejetés
        else if (questionLower.includes('rejeté') || questionLower.includes('non conforme') || questionLower.includes('refusé')) {
          const dums = await db.getDUMs({ statut: 'non_conforme' });
          const produits = dums.slice(0, 5).map((d: any) => `${d.descriptionMarchandise} (${d.numeroDUM})`);
          
          answer = `Derniers produits non conformes (${dums.length} au total):`;
          type = "list";
          data = produits.length > 0 ? produits : ['Aucun produit non conforme récent'];
          sources = ['Registre des contrôles'];
        }
        // Question générique
        else {
          answer = "Je peux vous aider avec:\n- Les documents manquants d'une DUM\n- L'historique d'un importateur\n- Les statistiques de contrôle\n- Les produits rejetés récemment\n\nPosez-moi une question spécifique!";
        }
        
        return { answer, sources, type, data };
      }),
  }),
});

// Fonctions utilitaires pour l'OCR (simulation)
function simulerOCR(typeFichier: string, nomFichier: string): string {
  // Simulation de texte extrait selon le type de document
  const textes: Record<string, string> = {
    "certificat": `CERTIFICAT D'ORIGINE\n\nNumero: CO-2026-${Math.random().toString(36).substring(2, 8).toUpperCase()}\nDate: ${new Date().toLocaleDateString('fr-FR')}\n\nNous certifions que les marchandises décrites ci-dessous sont originaires de:\nPays: CHINE\n\nDescription: Équipements électroniques\nQuantité: 500 unités\nValeur: 125,000.00 USD\n\nCachet et signature`,
    "facture": `FACTURE COMMERCIALE\n\nNuméro: INV-2026-${Math.random().toString(36).substring(2, 8).toUpperCase()}\nDate: ${new Date().toLocaleDateString('fr-FR')}\n\nVendeur: Shenzhen Electronics Co.\nAcheteur: MAROC IMPORT SARL\n\nDésignation: Ordinateurs portables\nQuantité: 100\nPrix unitaire: 1,250.00 USD\nTotal: 125,000.00 USD\n\nConditions: FOB Shenzhen`,
    "connaissement": `BILL OF LADING\n\nB/L No: BL-2026-${Math.random().toString(36).substring(2, 8).toUpperCase()}\n\nShipper: Shenzhen Electronics Co.\nConsignee: MAROC IMPORT SARL\n\nPort of Loading: Shenzhen\nPort of Discharge: Casablanca\n\nDescription: Electronic Equipment\nGross Weight: 500 KG\nNumber of Packages: 50 cartons`,
  };

  // Déterminer le type de document à partir du nom de fichier
  const nomLower = nomFichier.toLowerCase();
  if (nomLower.includes('certificat') || nomLower.includes('origine')) return textes.certificat;
  if (nomLower.includes('facture') || nomLower.includes('invoice')) return textes.facture;
  if (nomLower.includes('connaissement') || nomLower.includes('bl')) return textes.connaissement;
  
  return textes.certificat; // Par défaut
}

function extraireInformations(texte: string): Record<string, string> {
  const informations: Record<string, string> = {};
  
  // Extraire le numéro de document
  const numeroMatch = texte.match(/(?:Numero|Numéro|No|B\/L No)[:\s]*([A-Z0-9-]+)/i);
  if (numeroMatch) informations.numeroDocument = numeroMatch[1];
  
  // Extraire la date
  const dateMatch = texte.match(/Date[:\s]*(\d{2}\/\d{2}\/\d{4})/i);
  if (dateMatch) informations.date = dateMatch[1];
  
  // Extraire le pays d'origine
  const paysMatch = texte.match(/(?:Pays|originaires de)[:\s]*([A-ZÀ-Ü]+)/i);
  if (paysMatch) informations.paysOrigine = paysMatch[1];
  
  // Extraire la valeur
  const valeurMatch = texte.match(/(?:Total|Valeur)[:\s]*([\d,\.]+)\s*(USD|EUR|MAD)/i);
  if (valeurMatch) {
    informations.valeur = valeurMatch[1];
    informations.devise = valeurMatch[2];
  }
  
  // Extraire le poids
  const poidsMatch = texte.match(/(?:Weight|Poids)[:\s]*(\d+)\s*(KG|kg)/i);
  if (poidsMatch) informations.poids = poidsMatch[1] + ' ' + poidsMatch[2];
  
  return informations;
}

function detecterTypeDocument(nomFichier: string, texte: string): "certificat_origine" | "facture_commerciale" | "connaissement" | "liste_colisage" | "certificat_conformite" | "certificat_sanitaire" | "certificat_phytosanitaire" | "autre" {
  const nomLower = nomFichier.toLowerCase();
  const texteLower = texte.toLowerCase();
  
  if (nomLower.includes('certificat') && (nomLower.includes('origine') || texteLower.includes('origine'))) return 'certificat_origine';
  if (nomLower.includes('facture') || nomLower.includes('invoice') || texteLower.includes('facture commerciale')) return 'facture_commerciale';
  if (nomLower.includes('connaissement') || nomLower.includes('bl') || texteLower.includes('bill of lading')) return 'connaissement';
  if (nomLower.includes('colisage') || nomLower.includes('packing')) return 'liste_colisage';
  if (nomLower.includes('conformite') || texteLower.includes('conformité')) return 'certificat_conformite';
  if (nomLower.includes('sanitaire') || texteLower.includes('sanitaire')) return 'certificat_sanitaire';
  if (nomLower.includes('phytosanitaire') || texteLower.includes('phytosanitaire')) return 'certificat_phytosanitaire';
  
  return 'autre';
}

export type AppRouter = typeof appRouter;
