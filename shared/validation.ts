/**
 * Module de Validation Métier pour le Système de Contrôle à l'Importation (SCI)
 * Règles de validation spécifiques au contexte douanier marocain
 */

// Types pour les résultats de validation
export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
}

export interface ValidationError {
  field: string;
  code: string;
  message: string;
  suggestion?: string;
}

export interface ValidationWarning {
  field: string;
  code: string;
  message: string;
}

// ============================================
// VALIDATION ICE (Identifiant Commun de l'Entreprise)
// ============================================

/**
 * Valide le format ICE marocain
 * Format: 15 chiffres exactement
 * Structure: RRRRRRRRR-SSSSS (9 chiffres registre + 5 chiffres séquence)
 */
export function validateICE(ice: string): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: ValidationWarning[] = [];
  
  if (!ice || ice.trim() === '') {
    errors.push({
      field: 'ice',
      code: 'ICE_REQUIRED',
      message: "L'ICE est obligatoire pour toute déclaration d'importation.",
      suggestion: "Veuillez saisir l'Identifiant Commun de l'Entreprise (15 chiffres)."
    });
    return { isValid: false, errors, warnings };
  }

  // Nettoyer l'ICE (enlever espaces et tirets)
  const cleanICE = ice.replace(/[\s-]/g, '');

  // Vérifier que c'est uniquement des chiffres
  if (!/^\d+$/.test(cleanICE)) {
    errors.push({
      field: 'ice',
      code: 'ICE_INVALID_CHARS',
      message: "L'ICE ne doit contenir que des chiffres.",
      suggestion: "Retirez les lettres et caractères spéciaux. Format attendu: 15 chiffres."
    });
  }

  // Vérifier la longueur
  if (cleanICE.length !== 15) {
    errors.push({
      field: 'ice',
      code: 'ICE_INVALID_LENGTH',
      message: `L'ICE doit contenir exactement 15 chiffres. Vous avez saisi ${cleanICE.length} chiffres.`,
      suggestion: "Vérifiez le numéro ICE sur le certificat d'immatriculation de l'entreprise."
    });
  }

  // Vérifier que l'ICE ne commence pas par 0
  if (cleanICE.startsWith('0')) {
    warnings.push({
      field: 'ice',
      code: 'ICE_STARTS_WITH_ZERO',
      message: "L'ICE commence par 0, ce qui est inhabituel. Veuillez vérifier."
    });
  }

  return { isValid: errors.length === 0, errors, warnings };
}

// ============================================
// VALIDATION CODE SH (Système Harmonisé)
// ============================================

// Préfixes de chapitres SH valides (01-99)
const VALID_SH_CHAPTERS = Array.from({ length: 99 }, (_, i) => String(i + 1).padStart(2, '0'));

// Catégories de produits par chapitre SH
const SH_CATEGORIES: Record<string, string> = {
  '01': 'Animaux vivants',
  '02': 'Viandes et abats comestibles',
  '03': 'Poissons et crustacés',
  '04': 'Produits laitiers, œufs, miel',
  '05': 'Autres produits d\'origine animale',
  '06': 'Plantes vivantes et floriculture',
  '07': 'Légumes, plantes, racines',
  '08': 'Fruits comestibles',
  '09': 'Café, thé, épices',
  '10': 'Céréales',
  '11': 'Produits de la minoterie',
  '12': 'Graines et fruits oléagineux',
  '15': 'Graisses et huiles',
  '16': 'Préparations de viandes',
  '17': 'Sucres et sucreries',
  '18': 'Cacao et préparations',
  '19': 'Préparations de céréales',
  '20': 'Préparations de légumes/fruits',
  '21': 'Préparations alimentaires diverses',
  '22': 'Boissons, liquides alcooliques',
  '23': 'Résidus industries alimentaires',
  '24': 'Tabacs',
  '25': 'Sel, soufre, terres, pierres',
  '27': 'Combustibles minéraux, huiles',
  '28': 'Produits chimiques inorganiques',
  '29': 'Produits chimiques organiques',
  '30': 'Produits pharmaceutiques',
  '31': 'Engrais',
  '32': 'Extraits tannants, colorants',
  '33': 'Huiles essentielles, parfumerie',
  '34': 'Savons, préparations lubrifiantes',
  '35': 'Matières albuminoïdes, colles',
  '38': 'Produits chimiques divers',
  '39': 'Matières plastiques',
  '40': 'Caoutchouc',
  '42': 'Ouvrages en cuir',
  '44': 'Bois et ouvrages en bois',
  '48': 'Papiers et cartons',
  '49': 'Produits de l\'édition',
  '50': 'Soie',
  '51': 'Laine',
  '52': 'Coton',
  '54': 'Filaments synthétiques',
  '55': 'Fibres synthétiques discontinues',
  '61': 'Vêtements en bonneterie',
  '62': 'Vêtements autres qu\'en bonneterie',
  '63': 'Autres articles textiles',
  '64': 'Chaussures',
  '68': 'Ouvrages en pierres',
  '69': 'Produits céramiques',
  '70': 'Verre et ouvrages en verre',
  '71': 'Perles, pierres précieuses',
  '72': 'Fonte, fer et acier',
  '73': 'Ouvrages en fonte, fer, acier',
  '74': 'Cuivre et ouvrages en cuivre',
  '76': 'Aluminium et ouvrages',
  '82': 'Outils et articles de coutellerie',
  '83': 'Ouvrages divers en métaux',
  '84': 'Machines et appareils mécaniques',
  '85': 'Machines et appareils électriques',
  '87': 'Véhicules automobiles',
  '88': 'Navigation aérienne',
  '89': 'Navigation maritime',
  '90': 'Instruments optiques, médicaux',
  '91': 'Horlogerie',
  '94': 'Meubles, literie',
  '95': 'Jouets, jeux, articles de sport',
  '96': 'Ouvrages divers',
};

/**
 * Valide le code SH (Système Harmonisé)
 * Format: 4 à 10 chiffres
 */
export function validateCodeSH(codeSH: string): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: ValidationWarning[] = [];

  if (!codeSH || codeSH.trim() === '') {
    errors.push({
      field: 'codeSH',
      code: 'SH_REQUIRED',
      message: "Le code SH est obligatoire pour identifier la marchandise.",
      suggestion: "Consultez la nomenclature douanière pour trouver le code approprié."
    });
    return { isValid: false, errors, warnings };
  }

  // Nettoyer le code (enlever espaces et points)
  const cleanCode = codeSH.replace(/[\s.]/g, '');

  // Vérifier que c'est uniquement des chiffres
  if (!/^\d+$/.test(cleanCode)) {
    errors.push({
      field: 'codeSH',
      code: 'SH_INVALID_CHARS',
      message: "Le code SH ne doit contenir que des chiffres.",
      suggestion: "Format attendu: 4 à 10 chiffres (ex: 8471.30.00)"
    });
    return { isValid: false, errors, warnings };
  }

  // Vérifier la longueur (4 à 10 chiffres)
  if (cleanCode.length < 4) {
    errors.push({
      field: 'codeSH',
      code: 'SH_TOO_SHORT',
      message: "Le code SH doit contenir au minimum 4 chiffres (chapitre + position).",
      suggestion: "Précisez le code SH avec au moins 4 chiffres."
    });
  } else if (cleanCode.length > 10) {
    errors.push({
      field: 'codeSH',
      code: 'SH_TOO_LONG',
      message: "Le code SH ne peut pas dépasser 10 chiffres.",
      suggestion: "Vérifiez le code SH dans la nomenclature douanière."
    });
  }

  // Vérifier le chapitre (2 premiers chiffres)
  const chapter = cleanCode.substring(0, 2);
  if (!VALID_SH_CHAPTERS.includes(chapter)) {
    errors.push({
      field: 'codeSH',
      code: 'SH_INVALID_CHAPTER',
      message: `Le chapitre "${chapter}" n'est pas valide. Les chapitres vont de 01 à 99.`,
      suggestion: "Vérifiez les deux premiers chiffres du code SH."
    });
  } else {
    // Ajouter une info sur la catégorie si connue
    const category = SH_CATEGORIES[chapter];
    if (category) {
      warnings.push({
        field: 'codeSH',
        code: 'SH_CATEGORY_INFO',
        message: `Catégorie détectée: ${category}`
      });
    }
  }

  // Vérifier que le code n'est pas trop générique
  if (cleanCode.length === 4) {
    warnings.push({
      field: 'codeSH',
      code: 'SH_TOO_GENERIC',
      message: "Le code SH à 4 chiffres est très générique. Un code plus précis (6-10 chiffres) est recommandé."
    });
  }

  return { isValid: errors.length === 0, errors, warnings };
}

/**
 * Obtient la catégorie de produit à partir du code SH
 */
export function getSHCategory(codeSH: string): string | null {
  const cleanCode = codeSH.replace(/[\s.]/g, '');
  if (cleanCode.length >= 2) {
    return SH_CATEGORIES[cleanCode.substring(0, 2)] || null;
  }
  return null;
}

// ============================================
// VALIDATION POIDS / VALEUR
// ============================================

// Ratios poids/valeur typiques par catégorie (USD/kg)
const TYPICAL_VALUE_PER_KG: Record<string, { min: number; max: number; typical: number }> = {
  'alimentaire': { min: 0.5, max: 50, typical: 5 },
  'textile': { min: 5, max: 200, typical: 30 },
  'electronique': { min: 50, max: 5000, typical: 500 },
  'pharmaceutique': { min: 100, max: 10000, typical: 1000 },
  'chimique': { min: 1, max: 100, typical: 10 },
  'mecanique': { min: 5, max: 500, typical: 50 },
  'vehicule': { min: 10, max: 100, typical: 30 },
  'meuble': { min: 2, max: 50, typical: 15 },
  'default': { min: 0.1, max: 10000, typical: 50 }
};

/**
 * Détermine la catégorie de produit à partir du code SH
 */
function getCategoryFromSH(codeSH: string): string {
  const chapter = codeSH.substring(0, 2);
  const chapterNum = parseInt(chapter, 10);
  
  if (chapterNum >= 1 && chapterNum <= 24) return 'alimentaire';
  if (chapterNum >= 50 && chapterNum <= 63) return 'textile';
  if (chapterNum === 84 || chapterNum === 85) return 'electronique';
  if (chapterNum === 30) return 'pharmaceutique';
  if (chapterNum >= 28 && chapterNum <= 38) return 'chimique';
  if (chapterNum === 84 || chapterNum === 87) return 'mecanique';
  if (chapterNum === 87) return 'vehicule';
  if (chapterNum === 94) return 'meuble';
  
  return 'default';
}

/**
 * Valide la cohérence entre le poids et la valeur
 */
export function validatePoidsValeur(
  poidsBrut: number,
  poidsNet: number,
  valeurFOB: number,
  codeSH?: string
): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: ValidationWarning[] = [];

  // Validation des valeurs positives
  if (poidsBrut <= 0) {
    errors.push({
      field: 'poidsBrut',
      code: 'POIDS_BRUT_INVALID',
      message: "Le poids brut doit être supérieur à 0.",
      suggestion: "Vérifiez le poids total de la marchandise avec emballage."
    });
  }

  if (poidsNet <= 0) {
    errors.push({
      field: 'poidsNet',
      code: 'POIDS_NET_INVALID',
      message: "Le poids net doit être supérieur à 0.",
      suggestion: "Vérifiez le poids de la marchandise sans emballage."
    });
  }

  if (valeurFOB <= 0) {
    errors.push({
      field: 'valeurFOB',
      code: 'VALEUR_INVALID',
      message: "La valeur FOB doit être supérieure à 0.",
      suggestion: "Indiquez la valeur de la marchandise en devise."
    });
  }

  // Vérifier que le poids net <= poids brut
  if (poidsNet > poidsBrut) {
    errors.push({
      field: 'poidsNet',
      code: 'POIDS_NET_SUPERIEUR',
      message: "Le poids net ne peut pas être supérieur au poids brut.",
      suggestion: "Le poids net (sans emballage) doit être inférieur ou égal au poids brut (avec emballage)."
    });
  }

  // Vérifier le ratio emballage (typiquement 5-30% du poids brut)
  if (poidsBrut > 0 && poidsNet > 0) {
    const ratioEmballage = ((poidsBrut - poidsNet) / poidsBrut) * 100;
    
    if (ratioEmballage < 1 && poidsBrut > 100) {
      warnings.push({
        field: 'poidsBrut',
        code: 'EMBALLAGE_TROP_LEGER',
        message: `Le ratio d'emballage (${ratioEmballage.toFixed(1)}%) semble très faible. Vérifiez les poids.`
      });
    }
    
    if (ratioEmballage > 50) {
      warnings.push({
        field: 'poidsBrut',
        code: 'EMBALLAGE_TROP_LOURD',
        message: `Le ratio d'emballage (${ratioEmballage.toFixed(1)}%) semble élevé. L'emballage représente plus de la moitié du poids.`
      });
    }
  }

  // Vérifier le ratio valeur/poids
  if (poidsNet > 0 && valeurFOB > 0) {
    const valeurParKg = valeurFOB / poidsNet;
    const category = codeSH ? getCategoryFromSH(codeSH) : 'default';
    const ratios = TYPICAL_VALUE_PER_KG[category] || TYPICAL_VALUE_PER_KG['default'];

    if (valeurParKg < ratios.min) {
      warnings.push({
        field: 'valeurFOB',
        code: 'VALEUR_TROP_BASSE',
        message: `La valeur par kg (${valeurParKg.toFixed(2)} USD/kg) semble très basse pour cette catégorie de produits. Valeur typique: ${ratios.typical} USD/kg.`
      });
    }

    if (valeurParKg > ratios.max) {
      warnings.push({
        field: 'valeurFOB',
        code: 'VALEUR_TROP_HAUTE',
        message: `La valeur par kg (${valeurParKg.toFixed(2)} USD/kg) semble très élevée pour cette catégorie de produits. Valeur typique: ${ratios.typical} USD/kg.`
      });
    }
  }

  return { isValid: errors.length === 0, errors, warnings };
}

// ============================================
// VALIDATION DES DATES
// ============================================

/**
 * Valide les dates de la déclaration
 */
export function validateDates(
  dateEmbarquement?: Date | string,
  dateArrivee?: Date | string,
  dateDeclaration?: Date | string
): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: ValidationWarning[] = [];
  
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  // Convertir les dates si nécessaire
  const embarquement = dateEmbarquement ? new Date(dateEmbarquement) : null;
  const arrivee = dateArrivee ? new Date(dateArrivee) : null;
  const declaration = dateDeclaration ? new Date(dateDeclaration) : null;

  // Vérifier que la date d'embarquement n'est pas dans le futur lointain
  if (embarquement) {
    const maxFuture = new Date(today);
    maxFuture.setDate(maxFuture.getDate() + 90); // Max 90 jours dans le futur
    
    if (embarquement > maxFuture) {
      errors.push({
        field: 'dateEmbarquement',
        code: 'DATE_EMBARQUEMENT_TROP_FUTURE',
        message: "La date d'embarquement ne peut pas être à plus de 90 jours dans le futur.",
        suggestion: "Vérifiez la date d'embarquement prévue."
      });
    }

    // Vérifier que la date n'est pas trop ancienne
    const minPast = new Date(today);
    minPast.setFullYear(minPast.getFullYear() - 1); // Max 1 an dans le passé
    
    if (embarquement < minPast) {
      warnings.push({
        field: 'dateEmbarquement',
        code: 'DATE_EMBARQUEMENT_ANCIENNE',
        message: "La date d'embarquement est antérieure à un an. Vérifiez cette information."
      });
    }
  }

  // Vérifier la cohérence embarquement < arrivée
  if (embarquement && arrivee) {
    if (arrivee < embarquement) {
      errors.push({
        field: 'dateArrivee',
        code: 'DATE_ARRIVEE_AVANT_EMBARQUEMENT',
        message: "La date d'arrivée ne peut pas être antérieure à la date d'embarquement.",
        suggestion: "Vérifiez l'ordre des dates: embarquement puis arrivée."
      });
    }

    // Vérifier un délai de transit réaliste
    const delaiJours = Math.floor((arrivee.getTime() - embarquement.getTime()) / (1000 * 60 * 60 * 24));
    
    if (delaiJours > 120) {
      warnings.push({
        field: 'dateArrivee',
        code: 'DELAI_TRANSIT_LONG',
        message: `Le délai de transit (${delaiJours} jours) semble très long. Vérifiez les dates.`
      });
    }

    if (delaiJours === 0 && embarquement.getTime() !== arrivee.getTime()) {
      warnings.push({
        field: 'dateArrivee',
        code: 'MEME_JOUR',
        message: "L'embarquement et l'arrivée sont le même jour. Est-ce correct?"
      });
    }
  }

  // Vérifier que la déclaration n'est pas trop en avance
  if (declaration && arrivee) {
    const avanceJours = Math.floor((arrivee.getTime() - declaration.getTime()) / (1000 * 60 * 60 * 24));
    
    if (avanceJours > 30) {
      warnings.push({
        field: 'dateDeclaration',
        code: 'DECLARATION_TROP_ANTICIPEE',
        message: `La déclaration est faite ${avanceJours} jours avant l'arrivée prévue. C'est inhabituel.`
      });
    }
  }

  return { isValid: errors.length === 0, errors, warnings };
}

// ============================================
// VALIDATION DES CODES PAYS ISO
// ============================================

// Liste des codes pays ISO 3166-1 alpha-2 courants
const VALID_COUNTRY_CODES: Record<string, string> = {
  'MA': 'Maroc',
  'FR': 'France',
  'ES': 'Espagne',
  'DE': 'Allemagne',
  'IT': 'Italie',
  'GB': 'Royaume-Uni',
  'US': 'États-Unis',
  'CN': 'Chine',
  'JP': 'Japon',
  'KR': 'Corée du Sud',
  'IN': 'Inde',
  'TR': 'Turquie',
  'AE': 'Émirats Arabes Unis',
  'SA': 'Arabie Saoudite',
  'EG': 'Égypte',
  'TN': 'Tunisie',
  'DZ': 'Algérie',
  'PT': 'Portugal',
  'NL': 'Pays-Bas',
  'BE': 'Belgique',
  'CH': 'Suisse',
  'AT': 'Autriche',
  'PL': 'Pologne',
  'CZ': 'République Tchèque',
  'RU': 'Russie',
  'BR': 'Brésil',
  'MX': 'Mexique',
  'AR': 'Argentine',
  'CL': 'Chili',
  'AU': 'Australie',
  'NZ': 'Nouvelle-Zélande',
  'ZA': 'Afrique du Sud',
  'NG': 'Nigeria',
  'SN': 'Sénégal',
  'CI': 'Côte d\'Ivoire',
  'TH': 'Thaïlande',
  'VN': 'Vietnam',
  'MY': 'Malaisie',
  'SG': 'Singapour',
  'ID': 'Indonésie',
  'PH': 'Philippines',
  'PK': 'Pakistan',
  'BD': 'Bangladesh',
  'UA': 'Ukraine',
  'RO': 'Roumanie',
  'HU': 'Hongrie',
  'GR': 'Grèce',
  'SE': 'Suède',
  'NO': 'Norvège',
  'DK': 'Danemark',
  'FI': 'Finlande',
  'IE': 'Irlande',
};

/**
 * Valide un code pays ISO
 */
export function validateCodePays(codePays: string): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: ValidationWarning[] = [];

  if (!codePays || codePays.trim() === '') {
    errors.push({
      field: 'paysOrigine',
      code: 'PAYS_REQUIRED',
      message: "Le pays d'origine est obligatoire.",
      suggestion: "Sélectionnez le pays d'origine de la marchandise."
    });
    return { isValid: false, errors, warnings };
  }

  const code = codePays.toUpperCase().trim();

  // Vérifier le format (2 lettres)
  if (!/^[A-Z]{2}$/.test(code)) {
    errors.push({
      field: 'paysOrigine',
      code: 'PAYS_FORMAT_INVALID',
      message: "Le code pays doit être au format ISO (2 lettres).",
      suggestion: "Exemple: FR pour France, CN pour Chine, US pour États-Unis."
    });
    return { isValid: false, errors, warnings };
  }

  // Vérifier si le code est connu
  if (!VALID_COUNTRY_CODES[code]) {
    warnings.push({
      field: 'paysOrigine',
      code: 'PAYS_INCONNU',
      message: `Le code pays "${code}" n'est pas dans notre liste. Vérifiez qu'il est correct.`
    });
  }

  // Avertir si le pays d'origine est le Maroc
  if (code === 'MA') {
    warnings.push({
      field: 'paysOrigine',
      code: 'PAYS_ORIGINE_MAROC',
      message: "Le pays d'origine est le Maroc. S'agit-il bien d'une importation?"
    });
  }

  return { isValid: errors.length === 0, errors, warnings };
}

/**
 * Obtient le nom du pays à partir du code
 */
export function getCountryName(codePays: string): string | null {
  return VALID_COUNTRY_CODES[codePays.toUpperCase()] || null;
}

// ============================================
// VALIDATION DES RÈGLES DOUANIÈRES
// ============================================

// Régimes douaniers valides au Maroc
const VALID_REGIMES: Record<string, string> = {
  'MEC': 'Mise à la consommation',
  'AT': 'Admission temporaire',
  'ATN': 'Admission temporaire normale',
  'ATS': 'Admission temporaire spéciale',
  'TIR': 'Transit international routier',
  'ENT': 'Entrepôt',
  'ENTF': 'Entrepôt fictif',
  'ENTP': 'Entrepôt privé',
  'ENTA': 'Entrepôt public (A)',
  'ENTB': 'Entrepôt public (B)',
  'DRAW': 'Drawback',
  'PERF': 'Perfectionnement actif',
  'PERP': 'Perfectionnement passif',
  'ZF': 'Zone franche',
  'REIM': 'Réimportation',
  'REEX': 'Réexportation',
  'TRAN': 'Transit',
};

// Incoterms valides (2020)
const VALID_INCOTERMS: Record<string, { name: string; type: string }> = {
  'EXW': { name: 'Ex Works', type: 'all' },
  'FCA': { name: 'Free Carrier', type: 'all' },
  'CPT': { name: 'Carriage Paid To', type: 'all' },
  'CIP': { name: 'Carriage and Insurance Paid To', type: 'all' },
  'DAP': { name: 'Delivered at Place', type: 'all' },
  'DPU': { name: 'Delivered at Place Unloaded', type: 'all' },
  'DDP': { name: 'Delivered Duty Paid', type: 'all' },
  'FAS': { name: 'Free Alongside Ship', type: 'sea' },
  'FOB': { name: 'Free on Board', type: 'sea' },
  'CFR': { name: 'Cost and Freight', type: 'sea' },
  'CIF': { name: 'Cost, Insurance and Freight', type: 'sea' },
};

/**
 * Valide le régime douanier
 */
export function validateRegimeDouanier(regime: string): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: ValidationWarning[] = [];

  if (!regime || regime.trim() === '') {
    errors.push({
      field: 'regimeDouanier',
      code: 'REGIME_REQUIRED',
      message: "Le régime douanier est obligatoire.",
      suggestion: "Sélectionnez le régime douanier applicable (ex: MEC pour mise à la consommation)."
    });
    return { isValid: false, errors, warnings };
  }

  const code = regime.toUpperCase().trim();

  if (!VALID_REGIMES[code]) {
    errors.push({
      field: 'regimeDouanier',
      code: 'REGIME_INVALID',
      message: `Le régime douanier "${code}" n'est pas reconnu.`,
      suggestion: `Régimes valides: ${Object.keys(VALID_REGIMES).join(', ')}`
    });
  }

  return { isValid: errors.length === 0, errors, warnings };
}

/**
 * Valide l'incoterm
 */
export function validateIncoterm(incoterm: string, modeTransport?: string): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: ValidationWarning[] = [];

  if (!incoterm || incoterm.trim() === '') {
    errors.push({
      field: 'incoterm',
      code: 'INCOTERM_REQUIRED',
      message: "L'incoterm est obligatoire pour définir les responsabilités.",
      suggestion: "Sélectionnez l'incoterm convenu avec le fournisseur (ex: FOB, CIF, DAP)."
    });
    return { isValid: false, errors, warnings };
  }

  const code = incoterm.toUpperCase().trim();
  const incotermInfo = VALID_INCOTERMS[code];

  if (!incotermInfo) {
    errors.push({
      field: 'incoterm',
      code: 'INCOTERM_INVALID',
      message: `L'incoterm "${code}" n'est pas valide selon les règles Incoterms 2020.`,
      suggestion: `Incoterms valides: ${Object.keys(VALID_INCOTERMS).join(', ')}`
    });
    return { isValid: false, errors, warnings };
  }

  // Vérifier la compatibilité avec le mode de transport
  if (modeTransport && incotermInfo.type === 'sea') {
    const isSeaTransport = ['maritime', 'mer', 'sea', 'bateau', 'navire'].some(
      t => modeTransport.toLowerCase().includes(t)
    );
    
    if (!isSeaTransport) {
      warnings.push({
        field: 'incoterm',
        code: 'INCOTERM_TRANSPORT_MISMATCH',
        message: `L'incoterm ${code} (${incotermInfo.name}) est réservé au transport maritime. Vous avez indiqué: ${modeTransport}.`
      });
    }
  }

  return { isValid: errors.length === 0, errors, warnings };
}

// ============================================
// VALIDATION COMPLÈTE D'UNE DUM
// ============================================

export interface DUMValidationData {
  numeroDum?: string;
  ice?: string;
  codeSH?: string;
  poidsBrut?: number;
  poidsNet?: number;
  valeurFOB?: number;
  paysOrigine?: string;
  regimeDouanier?: string;
  incoterm?: string;
  modeTransport?: string;
  dateEmbarquement?: Date | string;
  dateArrivee?: Date | string;
  dateDeclaration?: Date | string;
}

/**
 * Valide une DUM complète
 */
export function validateDUM(data: DUMValidationData): ValidationResult {
  const allErrors: ValidationError[] = [];
  const allWarnings: ValidationWarning[] = [];

  // Validation du numéro DUM
  if (!data.numeroDum || data.numeroDum.trim() === '') {
    allErrors.push({
      field: 'numeroDum',
      code: 'NUMERO_DUM_REQUIRED',
      message: "Le numéro de DUM est obligatoire.",
      suggestion: "Format attendu: DUM-AAAA-NNNNNN"
    });
  } else if (!/^DUM-\d{4}-\d{6}$/.test(data.numeroDum)) {
    allWarnings.push({
      field: 'numeroDum',
      code: 'NUMERO_DUM_FORMAT',
      message: "Le format du numéro DUM est inhabituel. Format recommandé: DUM-AAAA-NNNNNN"
    });
  }

  // Validation ICE
  if (data.ice) {
    const iceResult = validateICE(data.ice);
    allErrors.push(...iceResult.errors);
    allWarnings.push(...iceResult.warnings);
  }

  // Validation Code SH
  if (data.codeSH) {
    const shResult = validateCodeSH(data.codeSH);
    allErrors.push(...shResult.errors);
    allWarnings.push(...shResult.warnings);
  }

  // Validation Poids/Valeur
  if (data.poidsBrut !== undefined && data.poidsNet !== undefined && data.valeurFOB !== undefined) {
    const poidsResult = validatePoidsValeur(
      data.poidsBrut,
      data.poidsNet,
      data.valeurFOB,
      data.codeSH
    );
    allErrors.push(...poidsResult.errors);
    allWarnings.push(...poidsResult.warnings);
  }

  // Validation Pays
  if (data.paysOrigine) {
    const paysResult = validateCodePays(data.paysOrigine);
    allErrors.push(...paysResult.errors);
    allWarnings.push(...paysResult.warnings);
  }

  // Validation Régime douanier
  if (data.regimeDouanier) {
    const regimeResult = validateRegimeDouanier(data.regimeDouanier);
    allErrors.push(...regimeResult.errors);
    allWarnings.push(...regimeResult.warnings);
  }

  // Validation Incoterm
  if (data.incoterm) {
    const incotermResult = validateIncoterm(data.incoterm, data.modeTransport);
    allErrors.push(...incotermResult.errors);
    allWarnings.push(...incotermResult.warnings);
  }

  // Validation Dates
  const datesResult = validateDates(
    data.dateEmbarquement,
    data.dateArrivee,
    data.dateDeclaration
  );
  allErrors.push(...datesResult.errors);
  allWarnings.push(...datesResult.warnings);

  return {
    isValid: allErrors.length === 0,
    errors: allErrors,
    warnings: allWarnings
  };
}

// ============================================
// UTILITAIRES
// ============================================

/**
 * Formate un ICE pour l'affichage
 */
export function formatICE(ice: string): string {
  const clean = ice.replace(/[\s-]/g, '');
  if (clean.length === 15) {
    return `${clean.substring(0, 9)}-${clean.substring(9)}`;
  }
  return ice;
}

/**
 * Formate un code SH pour l'affichage
 */
export function formatCodeSH(codeSH: string): string {
  const clean = codeSH.replace(/[\s.]/g, '');
  if (clean.length >= 6) {
    return `${clean.substring(0, 4)}.${clean.substring(4, 6)}${clean.length > 6 ? '.' + clean.substring(6) : ''}`;
  }
  return codeSH;
}

/**
 * Liste des régimes douaniers pour les sélecteurs
 */
export function getRegimesList(): Array<{ code: string; name: string }> {
  return Object.entries(VALID_REGIMES).map(([code, name]) => ({ code, name }));
}

/**
 * Liste des incoterms pour les sélecteurs
 */
export function getIncotermsList(): Array<{ code: string; name: string; type: string }> {
  return Object.entries(VALID_INCOTERMS).map(([code, info]) => ({ 
    code, 
    name: info.name,
    type: info.type 
  }));
}

/**
 * Liste des pays pour les sélecteurs
 */
export function getCountriesList(): Array<{ code: string; name: string }> {
  return Object.entries(VALID_COUNTRY_CODES)
    .map(([code, name]) => ({ code, name }))
    .sort((a, b) => a.name.localeCompare(b.name, 'fr'));
}
