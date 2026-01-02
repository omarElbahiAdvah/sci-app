import { describe, it, expect, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock db functions
vi.mock("./db", async () => {
  const actual = await vi.importActual("./db");
  return {
    ...actual,
    getLaboratoiresAgrees: vi.fn(),
    getLaboratoiresStats: vi.fn(),
    getLaboratoireById: vi.fn(),
    getAffectationsLaboratoires: vi.fn(),
    getControleurs: vi.fn(),
    getControleursStats: vi.fn(),
    getControleurByUserId: vi.fn(),
    getDUMs: vi.fn(),
    getCommunicationsPortnet: vi.fn(),
    getCommunicationsPortnetStats: vi.fn(),
  };
});

import * as db from "./db";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "admin",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
      setHeader: vi.fn(),
    } as unknown as TrpcContext["res"],
  };

  return ctx;
}

describe("Laboratoires Router", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("list", () => {
    it("should return list of laboratoires", async () => {
      vi.mocked(db.getLaboratoiresAgrees).mockResolvedValue([
        {
          id: 1,
          code: "LAB001",
          nom: "Laboratoire National",
          numeroAgrement: "AGR-2024-001",
          actif: true,
          disponible: true,
        },
      ] as any);

      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.laboratoires.list();
      
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBe(1);
      expect(result[0].nom).toBe("Laboratoire National");
    });
  });

  describe("stats", () => {
    it("should return laboratoires statistics", async () => {
      vi.mocked(db.getLaboratoiresStats).mockResolvedValue({
        totalActifs: 5,
        analysesMois: 120,
        delaiMoyen: 4,
        tauxConformite: 92,
      });

      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.laboratoires.stats();
      
      expect(result).toHaveProperty("totalActifs");
      expect(result).toHaveProperty("analysesMois");
      expect(result).toHaveProperty("delaiMoyen");
      expect(result).toHaveProperty("tauxConformite");
      expect(result.totalActifs).toBe(5);
      expect(result.analysesMois).toBe(120);
    });
  });

  describe("getAffectations", () => {
    it("should return list of affectations", async () => {
      vi.mocked(db.getAffectationsLaboratoires).mockResolvedValue([
        {
          id: 1,
          dumId: 1,
          laboratoireId: 1,
          numeroEchantillon: "ECH-001",
          statut: "affecte",
        },
      ] as any);

      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.laboratoires.getAffectations();
      
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBe(1);
    });

    it("should filter affectations by dumId", async () => {
      vi.mocked(db.getAffectationsLaboratoires).mockResolvedValue([]);

      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.laboratoires.getAffectations({ dumId: 999 });
      
      expect(Array.isArray(result)).toBe(true);
    });
  });
});

describe("Controleurs Router", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("list", () => {
    it("should return list of controleurs", async () => {
      vi.mocked(db.getControleurs).mockResolvedValue([
        {
          id: 1,
          matricule: "CTRL-001",
          userId: 1,
          actif: true,
          disponible: true,
        },
      ] as any);

      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.controleurs.list();
      
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBe(1);
    });
  });

  describe("stats", () => {
    it("should return controleurs statistics", async () => {
      vi.mocked(db.getControleursStats).mockResolvedValue({
        totalActifs: 50,
        disponibles: 45,
        indisponibles: 5,
        controlesMois: 200,
        chargeGlobale: 150,
        capaciteGlobale: 1000,
      });

      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.controleurs.stats();
      
      expect(result).toHaveProperty("totalActifs");
      expect(result).toHaveProperty("disponibles");
      expect(result).toHaveProperty("indisponibles");
      expect(result).toHaveProperty("controlesMois");
      expect(result.totalActifs).toBe(50);
      expect(result.disponibles).toBe(45);
    });
  });

  describe("monTableauDeBord", () => {
    it("should return null for non-controleur user", async () => {
      vi.mocked(db.getControleurByUserId).mockResolvedValue(undefined);

      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.controleurs.monTableauDeBord();
      
      expect(result).toBeNull();
    });

    it("should return dashboard for controleur user", async () => {
      vi.mocked(db.getControleurByUserId).mockResolvedValue({
        id: 1,
        matricule: "CTRL-001",
        userId: 1,
        chargeActuelle: 5,
        chargeMaximale: 20,
        tauxConformite: "85.5",
        nombreControlesMois: 15,
      } as any);
      
      vi.mocked(db.getDUMs).mockResolvedValue([
        { id: 1, statut: "controle_documentaire", dateAssignation: new Date() },
        { id: 2, statut: "conforme", dateAssignation: new Date(), decisionFinale: "conforme" },
      ] as any);

      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.controleurs.monTableauDeBord();
      
      expect(result).not.toBeNull();
      expect(result?.controleur.matricule).toBe("CTRL-001");
      expect(result?.stats.chargeActuelle).toBe(5);
    });
  });
});

describe("Communications PortNet Router", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("list", () => {
    it("should return list of communications", async () => {
      vi.mocked(db.getCommunicationsPortnet).mockResolvedValue([
        {
          id: 1,
          dumId: 1,
          numeroDUM: "DUM-2026-001",
          type: "resultat_controle",
          direction: "sortant",
          statut: "envoye",
        },
      ] as any);

      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.communicationsPortnet.list();
      
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBe(1);
    });

    it("should filter by direction", async () => {
      vi.mocked(db.getCommunicationsPortnet).mockResolvedValue([]);

      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.communicationsPortnet.list({ direction: "entrant" });
      
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe("stats", () => {
    it("should return communications statistics", async () => {
      vi.mocked(db.getCommunicationsPortnetStats).mockResolvedValue({
        total: 100,
        entrants: 40,
        sortants: 60,
        enAttente: 5,
        envoyes: 55,
        confirmes: 35,
        erreurs: 5,
      });

      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.communicationsPortnet.stats();
      
      expect(result).toHaveProperty("total");
      expect(result).toHaveProperty("entrants");
      expect(result).toHaveProperty("sortants");
      expect(result.total).toBe(100);
      expect(result.entrants).toBe(40);
      expect(result.sortants).toBe(60);
    });
  });
});
