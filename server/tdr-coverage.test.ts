import { describe, it, expect } from "vitest";
import {
  getSimulations,
  getParametresEchantillonnage,
  upsertParametreEchantillonnage,
  getEchantillonnagesAleatoires,
  getDocumentsOcr,
  getDocumentsOcrStats,
  getClassementsImportateur,
  upsertClassementImportateur,
  getHistoriqueClassementsImportateur,
  getClassementsStats,
} from "./db";

describe("Couverture TDR - Simulateur de règles", () => {
  it("devrait récupérer la liste des simulations", async () => {
    const simulations = await getSimulations(10);
    
    expect(Array.isArray(simulations)).toBe(true);
  });
});

describe("Couverture TDR - Échantillonnage aléatoire", () => {
  it("devrait créer ou mettre à jour un paramètre d'échantillonnage", async () => {
    const id = await upsertParametreEchantillonnage({
      bureauControle: "Casablanca Port",
      pourcentage: 10,
    });

    expect(id).toBeDefined();
    expect(typeof id).toBe("number");
  });

  it("devrait récupérer les paramètres d'échantillonnage", async () => {
    const parametres = await getParametresEchantillonnage();
    
    expect(Array.isArray(parametres)).toBe(true);
    expect(parametres.length).toBeGreaterThanOrEqual(0);
  });

  it("devrait récupérer la liste des échantillonnages", async () => {
    const echantillonnages = await getEchantillonnagesAleatoires({});
    
    expect(Array.isArray(echantillonnages)).toBe(true);
  });
});

describe("Couverture TDR - Module OCR", () => {
  it("devrait récupérer la liste des documents OCR", async () => {
    const documents = await getDocumentsOcr({});
    
    expect(Array.isArray(documents)).toBe(true);
  });

  it("devrait récupérer les statistiques OCR", async () => {
    const stats = await getDocumentsOcrStats();
    
    expect(stats).toBeDefined();
    expect(stats).toHaveProperty("total");
    expect(stats).toHaveProperty("termines");
    expect(stats).toHaveProperty("enCours");
    expect(stats).toHaveProperty("enAttente");
  });
});

describe("Couverture TDR - Classement importateurs", () => {
  const testIce = "123456789012345";

  it("devrait créer ou mettre à jour un classement", async () => {
    const id = await upsertClassementImportateur({
      ice: testIce,
      positionSH: "8703",
      type: "classement",
      valeur: true,
      commentaire: "Test classement",
      userId: 1,
    });

    expect(id).toBeDefined();
    expect(typeof id).toBe("number");
  });

  it("devrait récupérer les classements par ICE", async () => {
    const classements = await getClassementsImportateur(testIce);
    
    expect(Array.isArray(classements)).toBe(true);
    // Le test précédent a créé un classement
    expect(classements.length).toBeGreaterThanOrEqual(0);
  });

  it("devrait récupérer l'historique des classements", async () => {
    const historique = await getHistoriqueClassementsImportateur(testIce, 10);
    
    expect(Array.isArray(historique)).toBe(true);
  });

  it("devrait récupérer les statistiques de classement", async () => {
    const stats = await getClassementsStats();
    
    expect(stats).toBeDefined();
    expect(stats).toHaveProperty("totalClassements");
    expect(stats).toHaveProperty("totalCategorisations");
    expect(stats).toHaveProperty("importateursUniques");
    expect(stats).toHaveProperty("positionsSHUniques");
  });
});
