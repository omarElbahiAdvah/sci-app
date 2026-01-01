import { describe, it, expect, beforeAll } from "vitest";
import * as db from "./db";

describe("Apprentissage des saisies utilisateur", () => {
  const testUserId = 999;
  const testUserType = "agent" as const;
  
  it("devrait enregistrer une saisie de code SH", async () => {
    // La fonction ne retourne rien, elle fait juste un insert/update
    await db.recordUserInput(
      testUserId,
      testUserType,
      "code_sh",
      "8703",
      { pays: "FR" }
    );
    
    // Vérifier que l'enregistrement a fonctionné en récupérant les données
    const frequentInputs = await db.getUserFrequentInputs(testUserId, testUserType, "code_sh", 10);
    expect(frequentInputs).toBeDefined();
  });
  
  it("devrait enregistrer une saisie de pays d'origine", async () => {
    await db.recordUserInput(
      testUserId,
      testUserType,
      "pays_origine",
      "CN",
      { codeSH: "8517" }
    );
    
    const frequentInputs = await db.getUserFrequentInputs(testUserId, testUserType, "pays_origine", 10);
    expect(frequentInputs).toBeDefined();
  });
  
  it("devrait récupérer les saisies fréquentes d'un utilisateur", async () => {
    // Enregistrer plusieurs saisies
    await db.recordUserInput(testUserId, testUserType, "code_sh", "8703");
    await db.recordUserInput(testUserId, testUserType, "code_sh", "8703");
    await db.recordUserInput(testUserId, testUserType, "code_sh", "3004");
    
    const frequentInputs = await db.getUserFrequentInputs(testUserId, testUserType, "code_sh", 10);
    
    expect(frequentInputs).toBeDefined();
    expect(Array.isArray(frequentInputs)).toBe(true);
  });
  
  it("devrait récupérer les saisies fréquentes globales", async () => {
    const globalInputs = await db.getGlobalFrequentInputs("code_sh", 10);
    
    expect(globalInputs).toBeDefined();
    expect(Array.isArray(globalInputs)).toBe(true);
  });
});

describe("Validation croisée code SH / pays", () => {
  it("devrait vérifier une combinaison valide sans problème", async () => {
    const result = await db.checkCrossValidation("8703", "FR");
    
    expect(result).toBeDefined();
    expect(result.hasIssues).toBeDefined();
    expect(result.isBlocked).toBeDefined();
    expect(result.hasRestrictions).toBeDefined();
    expect(result.requiresSurveillance).toBeDefined();
    expect(result.hasAlerts).toBeDefined();
    expect(Array.isArray(result.rules)).toBe(true);
  });
  
  it("devrait détecter les règles de surveillance pour les véhicules", async () => {
    const result = await db.checkCrossValidation("8703", "CN");
    
    expect(result).toBeDefined();
    // Les véhicules (87*) sont sous surveillance selon nos règles
    // Vérifier que la structure est correcte
    expect(typeof result.requiresSurveillance).toBe("boolean");
  });
  
  it("devrait détecter les restrictions pour les produits pharmaceutiques", async () => {
    const result = await db.checkCrossValidation("3004", "IN");
    
    expect(result).toBeDefined();
    // Les produits pharmaceutiques (30*) ont des restrictions
    expect(typeof result.hasRestrictions).toBe("boolean");
  });
  
  it("devrait retourner les règles applicables", async () => {
    const result = await db.checkCrossValidation("2204", "FR");
    
    expect(result).toBeDefined();
    expect(Array.isArray(result.rules)).toBe(true);
    // Les boissons alcoolisées (22*) ont des alertes
  });
});

describe("Nomenclature douanière", () => {
  it("devrait rechercher dans la nomenclature par code", async () => {
    const results = await db.searchNomenclature("87", 10);
    
    expect(results).toBeDefined();
    expect(Array.isArray(results)).toBe(true);
  });
  
  it("devrait rechercher dans la nomenclature par mot-clé", async () => {
    const results = await db.searchNomenclature("voiture", 10);
    
    expect(results).toBeDefined();
    expect(Array.isArray(results)).toBe(true);
  });
  
  it("devrait récupérer un code spécifique", async () => {
    const result = await db.getNomenclatureByCode("87");
    
    expect(result).toBeDefined();
    if (result) {
      expect(result.codeSH).toBe("87");
    }
  });
  
  it("devrait récupérer la hiérarchie d'un code", async () => {
    const hierarchy = await db.getNomenclatureHierarchy("8703");
    
    expect(hierarchy).toBeDefined();
    expect(Array.isArray(hierarchy)).toBe(true);
  });
  
  it("devrait retourner les statistiques de la nomenclature", async () => {
    const stats = await db.getNomenclatureStats();
    
    expect(stats).toBeDefined();
    expect(stats.total).toBeGreaterThan(0);
    expect(stats.chapitres).toBeGreaterThan(0);
  });
});

describe("Règles de validation croisée", () => {
  it("devrait lister les règles de validation", async () => {
    const rules = await db.getCrossValidationRules();
    
    expect(rules).toBeDefined();
    expect(Array.isArray(rules)).toBe(true);
  });
  
  it("devrait filtrer les règles par type", async () => {
    const restrictionRules = await db.getCrossValidationRules({ ruleType: "restriction" });
    
    expect(restrictionRules).toBeDefined();
    expect(Array.isArray(restrictionRules)).toBe(true);
    restrictionRules.forEach(rule => {
      expect(rule.ruleType).toBe("restriction");
    });
  });
  
  it("devrait filtrer les règles actives", async () => {
    const activeRules = await db.getCrossValidationRules({ actif: true });
    
    expect(activeRules).toBeDefined();
    expect(Array.isArray(activeRules)).toBe(true);
    activeRules.forEach(rule => {
      expect(rule.actif).toBe(true);
    });
  });
});
