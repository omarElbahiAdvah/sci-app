import { describe, it, expect, vi, beforeEach } from 'vitest';
import { appRouter } from './routers';
import type { TrpcContext } from './_core/context';

// Mock db functions
vi.mock('./db', async () => {
  const actual = await vi.importActual('./db');
  return {
    ...actual,
    getDUMById: vi.fn(),
    getDUMs: vi.fn(),
    getStatistiquesDUM: vi.fn(),
  };
});

import * as db from './db';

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

describe('Chatbot Router', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('chatbot.ask', () => {
    it('should return help message for generic questions', async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.chatbot.ask({
        question: 'Bonjour, que peux-tu faire ?',
      });

      expect(result.answer).toContain('Je peux vous aider');
      expect(result.type).toBe('text');
    });

    it('should return statistics when asked about dossiers', async () => {
      vi.mocked(db.getStatistiquesDUM).mockResolvedValue({
        total: 100,
        enAttente: 20,
        affectees: 30,
        conformes: 40,
        nonConformes: 10,
      });

      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.chatbot.ask({
        question: 'Combien de dossiers traités ?',
      });

      expect(result.type).toBe('stats');
      expect(result.data).toBeDefined();
      expect(result.data['Total DUM']).toBe(100);
      expect(result.sources).toContain('Tableau de bord SCI');
    });

    it('should return document info when DUM ID is provided', async () => {
      vi.mocked(db.getDUMById).mockResolvedValue({
        id: 1,
        numeroDUM: 'DUM-2026-001',
        importateurNom: 'Test Import SARL',
        importateurICE: '001234567890123',
        documentsJoints: [],
        statut: 'en_attente',
        dateReception: new Date(),
      } as any);

      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.chatbot.ask({
        question: 'Quels documents sont manquants ?',
        dumId: 1,
      });

      expect(result.type).toBe('list');
      expect(result.data).toBeDefined();
      expect(result.sources).toContain('Base de données SCI');
    });

    it('should return importateur history when ICE is provided', async () => {
      vi.mocked(db.getDUMs).mockResolvedValue([
        { id: 1, decisionFinale: 'conforme', importateurICE: '001234567890123' },
        { id: 2, decisionFinale: 'conforme', importateurICE: '001234567890123' },
        { id: 3, decisionFinale: 'non_conforme', importateurICE: '001234567890123' },
      ] as any);

      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.chatbot.ask({
        question: 'Quel est l\'historique de cet importateur ?',
        importateurICE: '001234567890123',
      });

      expect(result.type).toBe('stats');
      expect(result.data).toBeDefined();
      expect(result.data['Total DUM']).toBe(3);
      expect(result.data['Conformes']).toBe(2);
      expect(result.data['Non conformes']).toBe(1);
    });

    it('should return rejected products when asked', async () => {
      vi.mocked(db.getDUMs).mockResolvedValue([
        { id: 1, numeroDUM: 'DUM-001', descriptionMarchandise: 'Produit A', statut: 'non_conforme' },
        { id: 2, numeroDUM: 'DUM-002', descriptionMarchandise: 'Produit B', statut: 'non_conforme' },
      ] as any);

      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.chatbot.ask({
        question: 'Quels produits ont été rejetés ?',
      });

      expect(result.type).toBe('list');
      expect(result.data).toBeDefined();
      expect(result.sources).toContain('Registre des contrôles');
    });

    it('should ask for DUM ID when asking about documents without context', async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.chatbot.ask({
        question: 'Quels documents sont manquants ?',
      });

      expect(result.answer).toContain('spécifier une DUM');
    });
  });
});
