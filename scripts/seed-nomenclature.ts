/**
 * Script pour peupler la nomenclature douanière marocaine
 * Exécuter avec: npx tsx scripts/seed-nomenclature.ts
 */

import { db } from "../server/db";
import * as schema from "../drizzle/schema";

// Données de base de la nomenclature douanière marocaine
const nomenclatureData: schema.InsertNomenclatureDouaniere[] = [
  // ========== SECTION I - ANIMAUX VIVANTS ET PRODUITS DU RÈGNE ANIMAL ==========
  
  // Chapitre 01 - Animaux vivants
  { codeSH: "01", chapitre: "01", descriptionFr: "Animaux vivants", keywords: "animaux bétail volaille chevaux bovins ovins caprins", actif: true },
  { codeSH: "0101", chapitre: "01", position: "0101", descriptionFr: "Chevaux, ânes, mulets et bardots, vivants", keywords: "chevaux ânes mulets", actif: true },
  { codeSH: "0102", chapitre: "01", position: "0102", descriptionFr: "Animaux vivants de l'espèce bovine", keywords: "bovins vaches taureaux veaux", controlesSanitaires: true, controlesVeterinaires: true, actif: true },
  { codeSH: "0103", chapitre: "01", position: "0103", descriptionFr: "Animaux vivants de l'espèce porcine", keywords: "porcs cochons", controlesSanitaires: true, controlesVeterinaires: true, actif: true },
  { codeSH: "0104", chapitre: "01", position: "0104", descriptionFr: "Animaux vivants des espèces ovine ou caprine", keywords: "moutons chèvres agneaux", controlesSanitaires: true, controlesVeterinaires: true, actif: true },
  { codeSH: "0105", chapitre: "01", position: "0105", descriptionFr: "Coqs, poules, canards, oies, dindons, dindes et pintades, vivants", keywords: "volailles poulets poules canards", controlesSanitaires: true, controlesVeterinaires: true, actif: true },
  
  // Chapitre 02 - Viandes et abats comestibles
  { codeSH: "02", chapitre: "02", descriptionFr: "Viandes et abats comestibles", keywords: "viande boeuf poulet agneau abats", controlesSanitaires: true, controlesVeterinaires: true, actif: true },
  { codeSH: "0201", chapitre: "02", position: "0201", descriptionFr: "Viandes des animaux de l'espèce bovine, fraîches ou réfrigérées", keywords: "boeuf veau frais réfrigéré", controlesSanitaires: true, controlesVeterinaires: true, actif: true },
  { codeSH: "0202", chapitre: "02", position: "0202", descriptionFr: "Viandes des animaux de l'espèce bovine, congelées", keywords: "boeuf veau congelé", controlesSanitaires: true, controlesVeterinaires: true, actif: true },
  { codeSH: "0203", chapitre: "02", position: "0203", descriptionFr: "Viandes des animaux de l'espèce porcine, fraîches, réfrigérées ou congelées", keywords: "porc jambon", controlesSanitaires: true, controlesVeterinaires: true, actif: true },
  { codeSH: "0204", chapitre: "02", position: "0204", descriptionFr: "Viandes des animaux des espèces ovine ou caprine", keywords: "mouton agneau chèvre", controlesSanitaires: true, controlesVeterinaires: true, actif: true },
  { codeSH: "0207", chapitre: "02", position: "0207", descriptionFr: "Viandes et abats comestibles des volailles", keywords: "poulet dinde canard volaille", controlesSanitaires: true, controlesVeterinaires: true, actif: true },
  
  // Chapitre 03 - Poissons et crustacés
  { codeSH: "03", chapitre: "03", descriptionFr: "Poissons et crustacés, mollusques et autres invertébrés aquatiques", keywords: "poisson fruits de mer crevettes homard", controlesSanitaires: true, actif: true },
  { codeSH: "0302", chapitre: "03", position: "0302", descriptionFr: "Poissons frais ou réfrigérés", keywords: "poisson frais", controlesSanitaires: true, actif: true },
  { codeSH: "0303", chapitre: "03", position: "0303", descriptionFr: "Poissons congelés", keywords: "poisson congelé", controlesSanitaires: true, actif: true },
  { codeSH: "0306", chapitre: "03", position: "0306", descriptionFr: "Crustacés, même décortiqués, vivants, frais, réfrigérés, congelés", keywords: "crevettes homard crabe langoustines", controlesSanitaires: true, actif: true },
  
  // Chapitre 04 - Lait et produits laitiers
  { codeSH: "04", chapitre: "04", descriptionFr: "Lait et produits de la laiterie; œufs d'oiseaux; miel naturel", keywords: "lait fromage beurre œufs miel", controlesSanitaires: true, actif: true },
  { codeSH: "0401", chapitre: "04", position: "0401", descriptionFr: "Lait et crème de lait, non concentrés ni additionnés de sucre", keywords: "lait frais crème", controlesSanitaires: true, actif: true },
  { codeSH: "0402", chapitre: "04", position: "0402", descriptionFr: "Lait et crème de lait, concentrés ou additionnés de sucre", keywords: "lait en poudre lait concentré", controlesSanitaires: true, actif: true },
  { codeSH: "0406", chapitre: "04", position: "0406", descriptionFr: "Fromages et caillebotte", keywords: "fromage cheddar emmental parmesan", controlesSanitaires: true, actif: true },
  { codeSH: "0409", chapitre: "04", position: "0409", descriptionFr: "Miel naturel", keywords: "miel", controlesSanitaires: true, actif: true },
  
  // ========== SECTION II - PRODUITS DU RÈGNE VÉGÉTAL ==========
  
  // Chapitre 07 - Légumes
  { codeSH: "07", chapitre: "07", descriptionFr: "Légumes, plantes, racines et tubercules alimentaires", keywords: "légumes pommes de terre tomates oignons", controlesPhytosanitaires: true, actif: true },
  { codeSH: "0701", chapitre: "07", position: "0701", descriptionFr: "Pommes de terre, fraîches ou réfrigérées", keywords: "pommes de terre patates", controlesPhytosanitaires: true, actif: true },
  { codeSH: "0702", chapitre: "07", position: "0702", descriptionFr: "Tomates, fraîches ou réfrigérées", keywords: "tomates", controlesPhytosanitaires: true, actif: true },
  { codeSH: "0703", chapitre: "07", position: "0703", descriptionFr: "Oignons, échalotes, aulx, poireaux", keywords: "oignons ail poireaux échalotes", controlesPhytosanitaires: true, actif: true },
  
  // Chapitre 08 - Fruits
  { codeSH: "08", chapitre: "08", descriptionFr: "Fruits comestibles; écorces d'agrumes ou de melons", keywords: "fruits oranges bananes pommes dattes", controlesPhytosanitaires: true, actif: true },
  { codeSH: "0803", chapitre: "08", position: "0803", descriptionFr: "Bananes, y compris les plantains, fraîches ou sèches", keywords: "bananes plantains", controlesPhytosanitaires: true, actif: true },
  { codeSH: "0804", chapitre: "08", position: "0804", descriptionFr: "Dattes, figues, ananas, avocats, goyaves, mangues", keywords: "dattes figues ananas avocats mangues", controlesPhytosanitaires: true, actif: true },
  { codeSH: "0805", chapitre: "08", position: "0805", descriptionFr: "Agrumes, frais ou secs", keywords: "oranges citrons mandarines pamplemousses", controlesPhytosanitaires: true, actif: true },
  { codeSH: "0808", chapitre: "08", position: "0808", descriptionFr: "Pommes, poires et coings, frais", keywords: "pommes poires coings", controlesPhytosanitaires: true, actif: true },
  
  // Chapitre 09 - Café, thé, épices
  { codeSH: "09", chapitre: "09", descriptionFr: "Café, thé, maté et épices", keywords: "café thé épices poivre cannelle", controlesPhytosanitaires: true, actif: true },
  { codeSH: "0901", chapitre: "09", position: "0901", descriptionFr: "Café, même torréfié ou décaféiné", keywords: "café arabica robusta", controlesPhytosanitaires: true, actif: true },
  { codeSH: "0902", chapitre: "09", position: "0902", descriptionFr: "Thé, même aromatisé", keywords: "thé vert thé noir", controlesPhytosanitaires: true, actif: true },
  { codeSH: "0904", chapitre: "09", position: "0904", descriptionFr: "Poivre du genre Piper; piments", keywords: "poivre piments", controlesPhytosanitaires: true, actif: true },
  
  // Chapitre 10 - Céréales
  { codeSH: "10", chapitre: "10", descriptionFr: "Céréales", keywords: "blé riz maïs orge avoine", controlesPhytosanitaires: true, actif: true },
  { codeSH: "1001", chapitre: "10", position: "1001", descriptionFr: "Froment (blé) et méteil", keywords: "blé froment", controlesPhytosanitaires: true, actif: true },
  { codeSH: "1005", chapitre: "10", position: "1005", descriptionFr: "Maïs", keywords: "maïs", controlesPhytosanitaires: true, actif: true },
  { codeSH: "1006", chapitre: "10", position: "1006", descriptionFr: "Riz", keywords: "riz basmati", controlesPhytosanitaires: true, actif: true },
  
  // ========== SECTION IV - PRODUITS DES INDUSTRIES ALIMENTAIRES ==========
  
  // Chapitre 15 - Huiles
  { codeSH: "15", chapitre: "15", descriptionFr: "Graisses et huiles animales ou végétales", keywords: "huile olive tournesol graisse", controlesQualite: true, actif: true },
  { codeSH: "1509", chapitre: "15", position: "1509", descriptionFr: "Huile d'olive et ses fractions", keywords: "huile olive vierge", controlesQualite: true, actif: true },
  { codeSH: "1512", chapitre: "15", position: "1512", descriptionFr: "Huiles de tournesol, de carthame ou de coton", keywords: "huile tournesol", controlesQualite: true, actif: true },
  
  // Chapitre 17 - Sucres
  { codeSH: "17", chapitre: "17", descriptionFr: "Sucres et sucreries", keywords: "sucre confiserie bonbons", controlesQualite: true, actif: true },
  { codeSH: "1701", chapitre: "17", position: "1701", descriptionFr: "Sucres de canne ou de betterave et saccharose chimiquement pur", keywords: "sucre canne betterave", controlesQualite: true, actif: true },
  
  // Chapitre 22 - Boissons
  { codeSH: "22", chapitre: "22", descriptionFr: "Boissons, liquides alcooliques et vinaigres", keywords: "eau vin bière alcool jus", controlesQualite: true, actif: true },
  { codeSH: "2201", chapitre: "22", position: "2201", descriptionFr: "Eaux, y compris les eaux minérales et les eaux gazéifiées", keywords: "eau minérale eau gazeuse", controlesQualite: true, actif: true },
  { codeSH: "2204", chapitre: "22", position: "2204", descriptionFr: "Vins de raisins frais", keywords: "vin rouge blanc rosé", licenceRequise: true, controlesQualite: true, actif: true },
  
  // ========== SECTION V - PRODUITS MINÉRAUX ==========
  
  // Chapitre 27 - Combustibles
  { codeSH: "27", chapitre: "27", descriptionFr: "Combustibles minéraux, huiles minérales et produits de leur distillation", keywords: "pétrole gaz charbon carburant", controlesQualite: true, actif: true },
  { codeSH: "2709", chapitre: "27", position: "2709", descriptionFr: "Huiles brutes de pétrole ou de minéraux bitumineux", keywords: "pétrole brut", controlesQualite: true, actif: true },
  { codeSH: "2710", chapitre: "27", position: "2710", descriptionFr: "Huiles de pétrole ou de minéraux bitumineux, autres que les huiles brutes", keywords: "essence diesel gasoil kérosène", controlesQualite: true, actif: true },
  { codeSH: "2711", chapitre: "27", position: "2711", descriptionFr: "Gaz de pétrole et autres hydrocarbures gazeux", keywords: "gaz GPL butane propane", controlesQualite: true, actif: true },
  
  // ========== SECTION VI - PRODUITS CHIMIQUES ==========
  
  // Chapitre 30 - Produits pharmaceutiques
  { codeSH: "30", chapitre: "30", descriptionFr: "Produits pharmaceutiques", keywords: "médicaments vaccins pharmacie", controlesSanitaires: true, licenceRequise: true, actif: true },
  { codeSH: "3003", chapitre: "30", position: "3003", descriptionFr: "Médicaments non conditionnés pour la vente au détail", keywords: "médicaments vrac", controlesSanitaires: true, licenceRequise: true, actif: true },
  { codeSH: "3004", chapitre: "30", position: "3004", descriptionFr: "Médicaments conditionnés pour la vente au détail", keywords: "médicaments pharmacie comprimés", controlesSanitaires: true, licenceRequise: true, actif: true },
  { codeSH: "3006", chapitre: "30", position: "3006", descriptionFr: "Préparations et articles pharmaceutiques", keywords: "pansements seringues", controlesSanitaires: true, actif: true },
  
  // Chapitre 33 - Parfumerie et cosmétiques
  { codeSH: "33", chapitre: "33", descriptionFr: "Huiles essentielles et résinoïdes; produits de parfumerie ou de toilette", keywords: "parfum cosmétiques savon shampoing", controlesQualite: true, actif: true },
  { codeSH: "3303", chapitre: "33", position: "3303", descriptionFr: "Parfums et eaux de toilette", keywords: "parfum eau de toilette", controlesQualite: true, actif: true },
  { codeSH: "3304", chapitre: "33", position: "3304", descriptionFr: "Produits de beauté ou de maquillage", keywords: "maquillage crème rouge à lèvres", controlesQualite: true, actif: true },
  { codeSH: "3305", chapitre: "33", position: "3305", descriptionFr: "Préparations capillaires", keywords: "shampoing après-shampoing gel", controlesQualite: true, actif: true },
  
  // ========== SECTION VII - PLASTIQUES ET CAOUTCHOUC ==========
  
  // Chapitre 39 - Matières plastiques
  { codeSH: "39", chapitre: "39", descriptionFr: "Matières plastiques et ouvrages en ces matières", keywords: "plastique PVC polyéthylène emballage", controlesQualite: true, actif: true },
  { codeSH: "3923", chapitre: "39", position: "3923", descriptionFr: "Articles de transport ou d'emballage, en matières plastiques", keywords: "bouteilles plastique emballages sacs", controlesQualite: true, actif: true },
  { codeSH: "3926", chapitre: "39", position: "3926", descriptionFr: "Autres ouvrages en matières plastiques", keywords: "articles plastique", controlesQualite: true, actif: true },
  
  // Chapitre 40 - Caoutchouc
  { codeSH: "40", chapitre: "40", descriptionFr: "Caoutchouc et ouvrages en caoutchouc", keywords: "caoutchouc pneus pneumatiques", controlesQualite: true, actif: true },
  { codeSH: "4011", chapitre: "40", position: "4011", descriptionFr: "Pneumatiques neufs, en caoutchouc", keywords: "pneus pneumatiques neufs", controlesQualite: true, actif: true },
  { codeSH: "4012", chapitre: "40", position: "4012", descriptionFr: "Pneumatiques rechapés ou usagés en caoutchouc", keywords: "pneus rechapés usagés", controlesQualite: true, actif: true },
  
  // ========== SECTION XI - TEXTILES ==========
  
  // Chapitre 61 - Vêtements en bonneterie
  { codeSH: "61", chapitre: "61", descriptionFr: "Vêtements et accessoires du vêtement, en bonneterie", keywords: "vêtements tricot t-shirts pulls", controlesQualite: true, actif: true },
  { codeSH: "6109", chapitre: "61", position: "6109", descriptionFr: "T-shirts et maillots de corps, en bonneterie", keywords: "t-shirts maillots", controlesQualite: true, actif: true },
  { codeSH: "6110", chapitre: "61", position: "6110", descriptionFr: "Chandails, pull-overs, cardigans, gilets", keywords: "pulls sweaters gilets", controlesQualite: true, actif: true },
  
  // Chapitre 62 - Vêtements autres qu'en bonneterie
  { codeSH: "62", chapitre: "62", descriptionFr: "Vêtements et accessoires du vêtement, autres qu'en bonneterie", keywords: "vêtements costumes robes chemises", controlesQualite: true, actif: true },
  { codeSH: "6203", chapitre: "62", position: "6203", descriptionFr: "Costumes, ensembles, vestons, pantalons pour hommes ou garçonnets", keywords: "costumes pantalons hommes", controlesQualite: true, actif: true },
  { codeSH: "6204", chapitre: "62", position: "6204", descriptionFr: "Costumes tailleurs, ensembles, vestes, robes pour femmes ou fillettes", keywords: "robes tailleurs femmes", controlesQualite: true, actif: true },
  
  // Chapitre 64 - Chaussures
  { codeSH: "64", chapitre: "64", descriptionFr: "Chaussures, guêtres et articles analogues; parties de ces objets", keywords: "chaussures bottes sandales baskets", controlesQualite: true, actif: true },
  { codeSH: "6402", chapitre: "64", position: "6402", descriptionFr: "Autres chaussures à semelles extérieures et dessus en caoutchouc ou en matière plastique", keywords: "chaussures plastique", controlesQualite: true, actif: true },
  { codeSH: "6403", chapitre: "64", position: "6403", descriptionFr: "Chaussures à semelles extérieures en caoutchouc, matière plastique, cuir", keywords: "chaussures cuir", controlesQualite: true, actif: true },
  { codeSH: "6404", chapitre: "64", position: "6404", descriptionFr: "Chaussures à semelles extérieures en caoutchouc, matière plastique, cuir et dessus en matières textiles", keywords: "baskets sneakers tennis", controlesQualite: true, actif: true },
  
  // ========== SECTION XVI - MACHINES ET APPAREILS ==========
  
  // Chapitre 84 - Machines et appareils mécaniques
  { codeSH: "84", chapitre: "84", descriptionFr: "Réacteurs nucléaires, chaudières, machines, appareils et engins mécaniques", keywords: "machines appareils mécaniques moteurs pompes", controlesQualite: true, actif: true },
  { codeSH: "8414", chapitre: "84", position: "8414", descriptionFr: "Pompes à air ou à vide, compresseurs et ventilateurs", keywords: "pompes compresseurs ventilateurs", controlesQualite: true, actif: true },
  { codeSH: "8418", chapitre: "84", position: "8418", descriptionFr: "Réfrigérateurs, congélateurs et autres matériel de production du froid", keywords: "réfrigérateurs congélateurs frigos", controlesQualite: true, actif: true },
  { codeSH: "8450", chapitre: "84", position: "8450", descriptionFr: "Machines à laver le linge", keywords: "machines à laver lave-linge", controlesQualite: true, actif: true },
  { codeSH: "8471", chapitre: "84", position: "8471", descriptionFr: "Machines automatiques de traitement de l'information et leurs unités", keywords: "ordinateurs PC serveurs laptops", controlesQualite: true, actif: true },
  
  // Chapitre 85 - Machines et appareils électriques
  { codeSH: "85", chapitre: "85", descriptionFr: "Machines, appareils et matériels électriques et leurs parties", keywords: "électrique électronique téléphones télévisions", controlesQualite: true, actif: true },
  { codeSH: "8517", chapitre: "85", position: "8517", descriptionFr: "Appareils électriques pour la téléphonie ou la télégraphie par fil", keywords: "téléphones smartphones mobiles", controlesQualite: true, actif: true },
  { codeSH: "8528", chapitre: "85", position: "8528", descriptionFr: "Moniteurs et projecteurs; appareils récepteurs de télévision", keywords: "télévisions moniteurs écrans TV", controlesQualite: true, actif: true },
  { codeSH: "8544", chapitre: "85", position: "8544", descriptionFr: "Fils, câbles et autres conducteurs isolés pour l'électricité", keywords: "câbles fils électriques", controlesQualite: true, actif: true },
  
  // ========== SECTION XVII - MATÉRIEL DE TRANSPORT ==========
  
  // Chapitre 87 - Véhicules
  { codeSH: "87", chapitre: "87", descriptionFr: "Voitures automobiles, tracteurs, cycles et autres véhicules terrestres", keywords: "voitures automobiles camions motos véhicules", controlesQualite: true, actif: true },
  { codeSH: "8703", chapitre: "87", position: "8703", descriptionFr: "Voitures de tourisme et autres véhicules automobiles principalement conçus pour le transport de personnes", keywords: "voitures automobiles berlines SUV", controlesQualite: true, actif: true },
  { codeSH: "8704", chapitre: "87", position: "8704", descriptionFr: "Véhicules automobiles pour le transport de marchandises", keywords: "camions camionnettes utilitaires", controlesQualite: true, actif: true },
  { codeSH: "8708", chapitre: "87", position: "8708", descriptionFr: "Parties et accessoires des véhicules automobiles", keywords: "pièces auto accessoires voiture", controlesQualite: true, actif: true },
  { codeSH: "8711", chapitre: "87", position: "8711", descriptionFr: "Motocycles et cycles équipés d'un moteur auxiliaire", keywords: "motos scooters motocyclettes", controlesQualite: true, actif: true },
  
  // ========== SECTION XX - MARCHANDISES ET PRODUITS DIVERS ==========
  
  // Chapitre 94 - Meubles
  { codeSH: "94", chapitre: "94", descriptionFr: "Meubles; mobilier médico-chirurgical; articles de literie", keywords: "meubles chaises tables lits matelas", controlesQualite: true, actif: true },
  { codeSH: "9401", chapitre: "94", position: "9401", descriptionFr: "Sièges, même transformables en lits, et leurs parties", keywords: "chaises fauteuils canapés sièges", controlesQualite: true, actif: true },
  { codeSH: "9403", chapitre: "94", position: "9403", descriptionFr: "Autres meubles et leurs parties", keywords: "meubles tables armoires bureaux", controlesQualite: true, actif: true },
  { codeSH: "9404", chapitre: "94", position: "9404", descriptionFr: "Sommiers; articles de literie et articles similaires", keywords: "matelas oreillers couettes sommiers", controlesQualite: true, actif: true },
  
  // Chapitre 95 - Jouets et articles de sport
  { codeSH: "95", chapitre: "95", descriptionFr: "Jouets, jeux, articles pour divertissements ou pour sports", keywords: "jouets jeux sport équipements", controlesQualite: true, actif: true },
  { codeSH: "9503", chapitre: "95", position: "9503", descriptionFr: "Tricycles, trottinettes, voitures à pédales et jouets à roues similaires", keywords: "jouets vélos enfants trottinettes", controlesQualite: true, actif: true },
  { codeSH: "9504", chapitre: "95", position: "9504", descriptionFr: "Articles pour jeux de société", keywords: "jeux de société cartes échecs", controlesQualite: true, actif: true },
  { codeSH: "9506", chapitre: "95", position: "9506", descriptionFr: "Articles et matériel pour la culture physique, la gymnastique, l'athlétisme", keywords: "équipements sportifs fitness gym", controlesQualite: true, actif: true },
];

// Règles de validation croisée par défaut
const crossValidationRulesData: schema.InsertCrossValidationRule[] = [
  // Interdictions sanitaires
  {
    ruleType: "interdit",
    codeSHPattern: "02*",
    paysGroupe: "SANCTIONS",
    description: "Importation de viandes interdite depuis les pays sous sanctions sanitaires",
    motifReglementaire: "Décision ONSSA - Mesures sanitaires",
    actif: true,
  },
  {
    ruleType: "restriction",
    codeSHPattern: "01*",
    description: "Animaux vivants soumis à certificat sanitaire et quarantaine obligatoire",
    motifReglementaire: "Loi 24-89 relative à la police sanitaire des animaux",
    actif: true,
  },
  {
    ruleType: "restriction",
    codeSHPattern: "30*",
    description: "Produits pharmaceutiques soumis à autorisation de mise sur le marché (AMM)",
    motifReglementaire: "Loi 17-04 portant code du médicament et de la pharmacie",
    actif: true,
  },
  {
    ruleType: "surveillance",
    codeSHPattern: "87*",
    description: "Véhicules automobiles soumis à homologation technique",
    motifReglementaire: "Décret 2-97-377 relatif à l'homologation des véhicules",
    actif: true,
  },
  {
    ruleType: "alerte",
    codeSHPattern: "22*",
    description: "Boissons alcoolisées soumises à licence d'importation",
    motifReglementaire: "Dahir du 15 novembre 1958",
    actif: true,
  },
];

async function seedNomenclature() {
  console.log("🌱 Démarrage du peuplement de la nomenclature douanière...");
  
  try {
    // Insérer la nomenclature
    console.log(`📦 Insertion de ${nomenclatureData.length} entrées de nomenclature...`);
    
    for (const entry of nomenclatureData) {
      try {
        await db.insert(schema.nomenclatureDouaniere).values(entry);
      } catch (err: any) {
        if (err.code === 'ER_DUP_ENTRY') {
          console.log(`  ⏭️ Code ${entry.codeSH} existe déjà, ignoré`);
        } else {
          throw err;
        }
      }
    }
    
    console.log("✅ Nomenclature insérée avec succès");
    
    // Insérer les règles de validation croisée
    console.log(`📋 Insertion de ${crossValidationRulesData.length} règles de validation croisée...`);
    
    for (const rule of crossValidationRulesData) {
      try {
        await db.insert(schema.crossValidationRules).values(rule);
      } catch (err: any) {
        console.log(`  ⚠️ Erreur lors de l'insertion de la règle: ${err.message}`);
      }
    }
    
    console.log("✅ Règles de validation croisée insérées avec succès");
    
    console.log("🎉 Peuplement terminé avec succès!");
    
  } catch (error) {
    console.error("❌ Erreur lors du peuplement:", error);
    throw error;
  }
}

// Exécuter le script
seedNomenclature()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));
