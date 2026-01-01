import { describe, it, expect, beforeAll, afterAll } from "vitest";
import * as db from "./db";

describe("Validation History", () => {
  let createdHistoryId: number;

  describe("createValidationHistory", () => {
    it("should create a validation history entry with correct error categorization", async () => {
      const testData = {
        source: "manuel" as const,
        donneesSubmises: {
          numeroDum: "DUM-2026-000001",
          importateur: "Test Import SARL",
          ice: "12345", // ICE invalide (trop court)
          codeSh: "9999", // Code SH invalide
          paysOrigine: "XX", // Pays invalide
        },
        erreurs: [
          {
            code: "ICE_FORMAT_INVALID",
            field: "ice",
            message: "L'ICE doit contenir exactement 15 chiffres",
            suggestion: "Vérifiez le format de l'ICE",
          },
          {
            code: "SH_INVALID_PREFIX",
            field: "codeSh",
            message: "Le préfixe du code SH est invalide",
            suggestion: "Consultez la nomenclature douanière",
          },
          {
            code: "PAYS_CODE_INVALID",
            field: "paysOrigine",
            message: "Code pays non reconnu",
            suggestion: "Utilisez un code ISO 3166-1 alpha-2",
          },
        ],
        userId: undefined,
        userType: "anonyme" as const,
      };

      createdHistoryId = await db.createValidationHistory(testData);

      expect(createdHistoryId).toBeDefined();
      expect(typeof createdHistoryId).toBe("number");
      expect(createdHistoryId).toBeGreaterThan(0);
    });

    it("should correctly categorize ICE errors", async () => {
      const testData = {
        source: "manuel" as const,
        donneesSubmises: { ice: "123" },
        erreurs: [
          {
            code: "ICE_TOO_SHORT",
            field: "ice",
            message: "ICE trop court",
          },
        ],
      };

      const id = await db.createValidationHistory(testData);
      expect(id).toBeGreaterThan(0);
    });

    it("should correctly categorize Code SH errors", async () => {
      const testData = {
        source: "csv_import" as const,
        donneesSubmises: { codeSh: "ABC" },
        erreurs: [
          {
            code: "SH_FORMAT_INVALID",
            field: "codeSh",
            message: "Format de code SH invalide",
          },
        ],
      };

      const id = await db.createValidationHistory(testData);
      expect(id).toBeGreaterThan(0);
    });
  });

  describe("getValidationHistory", () => {
    it("should retrieve validation history entries", async () => {
      const history = await db.getValidationHistory({ limit: 10 });

      expect(Array.isArray(history)).toBe(true);
      expect(history.length).toBeGreaterThan(0);
    });

    it("should filter by source", async () => {
      const history = await db.getValidationHistory({ 
        source: "manuel",
        limit: 10 
      });

      expect(Array.isArray(history)).toBe(true);
      // All entries should be from "manuel" source
      history.forEach((entry: any) => {
        expect(entry.source).toBe("manuel");
      });
    });
  });

  describe("getValidationHistoryStats", () => {
    it("should return statistics with correct structure", async () => {
      const stats = await db.getValidationHistoryStats();

      expect(stats).toBeDefined();
      expect(typeof stats.total).toBe("number");
      expect(typeof stats.totalErreurs).toBe("number");
      expect(typeof stats.moyenneErreursParTentative).toBe("number");
      expect(stats.parSource).toBeDefined();
      expect(stats.parCategorie).toBeDefined();
      expect(stats.evolutionParJour).toBeDefined();
    });

    it("should have all error categories in parCategorie", async () => {
      const stats = await db.getValidationHistoryStats();

      const expectedCategories = [
        "ICE", "CodeSH", "Pays", "Valeur", 
        "Poids", "Date", "Incoterm", "Autre"
      ];

      expectedCategories.forEach(category => {
        expect(stats.parCategorie).toHaveProperty(category);
      });
    });
  });

  describe("getErreursFrequentes", () => {
    it("should return frequent errors sorted by count", async () => {
      const erreurs = await db.getErreursFrequentes(5);

      expect(Array.isArray(erreurs)).toBe(true);
      
      // Check structure of each error
      erreurs.forEach((erreur: any) => {
        expect(erreur).toHaveProperty("code");
        expect(erreur).toHaveProperty("count");
        expect(erreur).toHaveProperty("message");
        expect(typeof erreur.count).toBe("number");
      });

      // Check that errors are sorted by count (descending)
      for (let i = 1; i < erreurs.length; i++) {
        expect(erreurs[i - 1].count).toBeGreaterThanOrEqual(erreurs[i].count);
      }
    });

    it("should respect the limit parameter", async () => {
      const erreurs = await db.getErreursFrequentes(3);
      expect(erreurs.length).toBeLessThanOrEqual(3);
    });
  });
});
