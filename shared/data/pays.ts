// Pays - Codes ISO 3166-1 alpha-2 avec noms en français

export interface Pays {
  code: string;
  nom: string;
  nomComplet?: string;
  region?: string;
  keywords?: string[];
}

// Liste complète des pays avec codes ISO
export const listePays: Pays[] = [
  // Afrique
  { code: "DZ", nom: "Algérie", region: "Afrique", keywords: ["algerie", "alger"] },
  { code: "AO", nom: "Angola", region: "Afrique" },
  { code: "BJ", nom: "Bénin", region: "Afrique", keywords: ["benin"] },
  { code: "BW", nom: "Botswana", region: "Afrique" },
  { code: "BF", nom: "Burkina Faso", region: "Afrique" },
  { code: "BI", nom: "Burundi", region: "Afrique" },
  { code: "CV", nom: "Cap-Vert", region: "Afrique", keywords: ["cabo verde"] },
  { code: "CM", nom: "Cameroun", region: "Afrique" },
  { code: "CF", nom: "République centrafricaine", region: "Afrique", keywords: ["centrafrique"] },
  { code: "TD", nom: "Tchad", region: "Afrique" },
  { code: "KM", nom: "Comores", region: "Afrique" },
  { code: "CG", nom: "Congo", region: "Afrique", keywords: ["congo brazzaville"] },
  { code: "CD", nom: "République démocratique du Congo", region: "Afrique", keywords: ["rdc", "congo kinshasa"] },
  { code: "CI", nom: "Côte d'Ivoire", region: "Afrique", keywords: ["cote ivoire", "ivory coast"] },
  { code: "DJ", nom: "Djibouti", region: "Afrique" },
  { code: "EG", nom: "Égypte", region: "Afrique", keywords: ["egypte", "egypt"] },
  { code: "GQ", nom: "Guinée équatoriale", region: "Afrique" },
  { code: "ER", nom: "Érythrée", region: "Afrique", keywords: ["erythree"] },
  { code: "SZ", nom: "Eswatini", region: "Afrique", keywords: ["swaziland"] },
  { code: "ET", nom: "Éthiopie", region: "Afrique", keywords: ["ethiopie"] },
  { code: "GA", nom: "Gabon", region: "Afrique" },
  { code: "GM", nom: "Gambie", region: "Afrique" },
  { code: "GH", nom: "Ghana", region: "Afrique" },
  { code: "GN", nom: "Guinée", region: "Afrique", keywords: ["guinee conakry"] },
  { code: "GW", nom: "Guinée-Bissau", region: "Afrique" },
  { code: "KE", nom: "Kenya", region: "Afrique" },
  { code: "LS", nom: "Lesotho", region: "Afrique" },
  { code: "LR", nom: "Libéria", region: "Afrique", keywords: ["liberia"] },
  { code: "LY", nom: "Libye", region: "Afrique" },
  { code: "MG", nom: "Madagascar", region: "Afrique" },
  { code: "MW", nom: "Malawi", region: "Afrique" },
  { code: "ML", nom: "Mali", region: "Afrique" },
  { code: "MR", nom: "Mauritanie", region: "Afrique" },
  { code: "MU", nom: "Maurice", region: "Afrique", keywords: ["ile maurice"] },
  { code: "MA", nom: "Maroc", region: "Afrique", keywords: ["morocco"] },
  { code: "MZ", nom: "Mozambique", region: "Afrique" },
  { code: "NA", nom: "Namibie", region: "Afrique" },
  { code: "NE", nom: "Niger", region: "Afrique" },
  { code: "NG", nom: "Nigéria", region: "Afrique", keywords: ["nigeria"] },
  { code: "RW", nom: "Rwanda", region: "Afrique" },
  { code: "ST", nom: "Sao Tomé-et-Príncipe", region: "Afrique" },
  { code: "SN", nom: "Sénégal", region: "Afrique", keywords: ["senegal"] },
  { code: "SC", nom: "Seychelles", region: "Afrique" },
  { code: "SL", nom: "Sierra Leone", region: "Afrique" },
  { code: "SO", nom: "Somalie", region: "Afrique" },
  { code: "ZA", nom: "Afrique du Sud", region: "Afrique", keywords: ["south africa"] },
  { code: "SS", nom: "Soudan du Sud", region: "Afrique" },
  { code: "SD", nom: "Soudan", region: "Afrique" },
  { code: "TZ", nom: "Tanzanie", region: "Afrique" },
  { code: "TG", nom: "Togo", region: "Afrique" },
  { code: "TN", nom: "Tunisie", region: "Afrique" },
  { code: "UG", nom: "Ouganda", region: "Afrique" },
  { code: "ZM", nom: "Zambie", region: "Afrique" },
  { code: "ZW", nom: "Zimbabwe", region: "Afrique" },
  
  // Europe
  { code: "AL", nom: "Albanie", region: "Europe" },
  { code: "AD", nom: "Andorre", region: "Europe" },
  { code: "AT", nom: "Autriche", region: "Europe", keywords: ["austria"] },
  { code: "BY", nom: "Biélorussie", region: "Europe", keywords: ["belarus"] },
  { code: "BE", nom: "Belgique", region: "Europe", keywords: ["belgium"] },
  { code: "BA", nom: "Bosnie-Herzégovine", region: "Europe" },
  { code: "BG", nom: "Bulgarie", region: "Europe" },
  { code: "HR", nom: "Croatie", region: "Europe" },
  { code: "CY", nom: "Chypre", region: "Europe", keywords: ["cyprus"] },
  { code: "CZ", nom: "Tchéquie", region: "Europe", keywords: ["czech republic", "republique tcheque"] },
  { code: "DK", nom: "Danemark", region: "Europe", keywords: ["denmark"] },
  { code: "EE", nom: "Estonie", region: "Europe" },
  { code: "FI", nom: "Finlande", region: "Europe", keywords: ["finland"] },
  { code: "FR", nom: "France", region: "Europe" },
  { code: "DE", nom: "Allemagne", region: "Europe", keywords: ["germany"] },
  { code: "GR", nom: "Grèce", region: "Europe", keywords: ["greece", "grece"] },
  { code: "HU", nom: "Hongrie", region: "Europe", keywords: ["hungary"] },
  { code: "IS", nom: "Islande", region: "Europe", keywords: ["iceland"] },
  { code: "IE", nom: "Irlande", region: "Europe", keywords: ["ireland"] },
  { code: "IT", nom: "Italie", region: "Europe", keywords: ["italy"] },
  { code: "XK", nom: "Kosovo", region: "Europe" },
  { code: "LV", nom: "Lettonie", region: "Europe" },
  { code: "LI", nom: "Liechtenstein", region: "Europe" },
  { code: "LT", nom: "Lituanie", region: "Europe" },
  { code: "LU", nom: "Luxembourg", region: "Europe" },
  { code: "MT", nom: "Malte", region: "Europe" },
  { code: "MD", nom: "Moldavie", region: "Europe" },
  { code: "MC", nom: "Monaco", region: "Europe" },
  { code: "ME", nom: "Monténégro", region: "Europe", keywords: ["montenegro"] },
  { code: "NL", nom: "Pays-Bas", region: "Europe", keywords: ["netherlands", "hollande"] },
  { code: "MK", nom: "Macédoine du Nord", region: "Europe" },
  { code: "NO", nom: "Norvège", region: "Europe", keywords: ["norway"] },
  { code: "PL", nom: "Pologne", region: "Europe", keywords: ["poland"] },
  { code: "PT", nom: "Portugal", region: "Europe" },
  { code: "RO", nom: "Roumanie", region: "Europe", keywords: ["romania"] },
  { code: "RU", nom: "Russie", region: "Europe", keywords: ["russia"] },
  { code: "SM", nom: "Saint-Marin", region: "Europe" },
  { code: "RS", nom: "Serbie", region: "Europe" },
  { code: "SK", nom: "Slovaquie", region: "Europe" },
  { code: "SI", nom: "Slovénie", region: "Europe" },
  { code: "ES", nom: "Espagne", region: "Europe", keywords: ["spain"] },
  { code: "SE", nom: "Suède", region: "Europe", keywords: ["sweden"] },
  { code: "CH", nom: "Suisse", region: "Europe", keywords: ["switzerland"] },
  { code: "UA", nom: "Ukraine", region: "Europe" },
  { code: "GB", nom: "Royaume-Uni", region: "Europe", keywords: ["uk", "united kingdom", "angleterre", "england"] },
  { code: "VA", nom: "Vatican", region: "Europe" },
  
  // Asie
  { code: "AF", nom: "Afghanistan", region: "Asie" },
  { code: "AM", nom: "Arménie", region: "Asie", keywords: ["armenie"] },
  { code: "AZ", nom: "Azerbaïdjan", region: "Asie" },
  { code: "BH", nom: "Bahreïn", region: "Asie", keywords: ["bahrein"] },
  { code: "BD", nom: "Bangladesh", region: "Asie" },
  { code: "BT", nom: "Bhoutan", region: "Asie" },
  { code: "BN", nom: "Brunei", region: "Asie" },
  { code: "KH", nom: "Cambodge", region: "Asie" },
  { code: "CN", nom: "Chine", region: "Asie", keywords: ["china"] },
  { code: "GE", nom: "Géorgie", region: "Asie" },
  { code: "IN", nom: "Inde", region: "Asie", keywords: ["india"] },
  { code: "ID", nom: "Indonésie", region: "Asie", keywords: ["indonesia"] },
  { code: "IR", nom: "Iran", region: "Asie" },
  { code: "IQ", nom: "Irak", region: "Asie", keywords: ["iraq"] },
  { code: "IL", nom: "Israël", region: "Asie", keywords: ["israel"] },
  { code: "JP", nom: "Japon", region: "Asie", keywords: ["japan"] },
  { code: "JO", nom: "Jordanie", region: "Asie" },
  { code: "KZ", nom: "Kazakhstan", region: "Asie" },
  { code: "KW", nom: "Koweït", region: "Asie", keywords: ["koweit", "kuwait"] },
  { code: "KG", nom: "Kirghizistan", region: "Asie" },
  { code: "LA", nom: "Laos", region: "Asie" },
  { code: "LB", nom: "Liban", region: "Asie" },
  { code: "MY", nom: "Malaisie", region: "Asie", keywords: ["malaysia"] },
  { code: "MV", nom: "Maldives", region: "Asie" },
  { code: "MN", nom: "Mongolie", region: "Asie" },
  { code: "MM", nom: "Myanmar", region: "Asie", keywords: ["birmanie", "burma"] },
  { code: "NP", nom: "Népal", region: "Asie", keywords: ["nepal"] },
  { code: "KP", nom: "Corée du Nord", region: "Asie", keywords: ["north korea"] },
  { code: "OM", nom: "Oman", region: "Asie" },
  { code: "PK", nom: "Pakistan", region: "Asie" },
  { code: "PS", nom: "Palestine", region: "Asie" },
  { code: "PH", nom: "Philippines", region: "Asie" },
  { code: "QA", nom: "Qatar", region: "Asie" },
  { code: "SA", nom: "Arabie saoudite", region: "Asie", keywords: ["saudi arabia"] },
  { code: "SG", nom: "Singapour", region: "Asie", keywords: ["singapore"] },
  { code: "KR", nom: "Corée du Sud", region: "Asie", keywords: ["south korea"] },
  { code: "LK", nom: "Sri Lanka", region: "Asie" },
  { code: "SY", nom: "Syrie", region: "Asie" },
  { code: "TW", nom: "Taïwan", region: "Asie", keywords: ["taiwan"] },
  { code: "TJ", nom: "Tadjikistan", region: "Asie" },
  { code: "TH", nom: "Thaïlande", region: "Asie", keywords: ["thailand"] },
  { code: "TL", nom: "Timor oriental", region: "Asie" },
  { code: "TR", nom: "Turquie", region: "Asie", keywords: ["turkey"] },
  { code: "TM", nom: "Turkménistan", region: "Asie" },
  { code: "AE", nom: "Émirats arabes unis", region: "Asie", keywords: ["uae", "emirates", "dubai"] },
  { code: "UZ", nom: "Ouzbékistan", region: "Asie" },
  { code: "VN", nom: "Viêt Nam", region: "Asie", keywords: ["vietnam"] },
  { code: "YE", nom: "Yémen", region: "Asie", keywords: ["yemen"] },
  
  // Amérique du Nord
  { code: "CA", nom: "Canada", region: "Amérique du Nord" },
  { code: "MX", nom: "Mexique", region: "Amérique du Nord", keywords: ["mexico"] },
  { code: "US", nom: "États-Unis", region: "Amérique du Nord", keywords: ["usa", "united states", "amerique"] },
  
  // Amérique centrale et Caraïbes
  { code: "AG", nom: "Antigua-et-Barbuda", region: "Caraïbes" },
  { code: "BS", nom: "Bahamas", region: "Caraïbes" },
  { code: "BB", nom: "Barbade", region: "Caraïbes" },
  { code: "BZ", nom: "Belize", region: "Amérique centrale" },
  { code: "CR", nom: "Costa Rica", region: "Amérique centrale" },
  { code: "CU", nom: "Cuba", region: "Caraïbes" },
  { code: "DM", nom: "Dominique", region: "Caraïbes" },
  { code: "DO", nom: "République dominicaine", region: "Caraïbes" },
  { code: "SV", nom: "Salvador", region: "Amérique centrale" },
  { code: "GD", nom: "Grenade", region: "Caraïbes" },
  { code: "GT", nom: "Guatemala", region: "Amérique centrale" },
  { code: "HT", nom: "Haïti", region: "Caraïbes", keywords: ["haiti"] },
  { code: "HN", nom: "Honduras", region: "Amérique centrale" },
  { code: "JM", nom: "Jamaïque", region: "Caraïbes", keywords: ["jamaique"] },
  { code: "NI", nom: "Nicaragua", region: "Amérique centrale" },
  { code: "PA", nom: "Panama", region: "Amérique centrale" },
  { code: "KN", nom: "Saint-Kitts-et-Nevis", region: "Caraïbes" },
  { code: "LC", nom: "Sainte-Lucie", region: "Caraïbes" },
  { code: "VC", nom: "Saint-Vincent-et-les-Grenadines", region: "Caraïbes" },
  { code: "TT", nom: "Trinité-et-Tobago", region: "Caraïbes" },
  
  // Amérique du Sud
  { code: "AR", nom: "Argentine", region: "Amérique du Sud" },
  { code: "BO", nom: "Bolivie", region: "Amérique du Sud" },
  { code: "BR", nom: "Brésil", region: "Amérique du Sud", keywords: ["brazil"] },
  { code: "CL", nom: "Chili", region: "Amérique du Sud" },
  { code: "CO", nom: "Colombie", region: "Amérique du Sud" },
  { code: "EC", nom: "Équateur", region: "Amérique du Sud", keywords: ["ecuador"] },
  { code: "GY", nom: "Guyana", region: "Amérique du Sud" },
  { code: "PY", nom: "Paraguay", region: "Amérique du Sud" },
  { code: "PE", nom: "Pérou", region: "Amérique du Sud", keywords: ["peru"] },
  { code: "SR", nom: "Suriname", region: "Amérique du Sud" },
  { code: "UY", nom: "Uruguay", region: "Amérique du Sud" },
  { code: "VE", nom: "Venezuela", region: "Amérique du Sud" },
  
  // Océanie
  { code: "AU", nom: "Australie", region: "Océanie", keywords: ["australia"] },
  { code: "FJ", nom: "Fidji", region: "Océanie" },
  { code: "KI", nom: "Kiribati", region: "Océanie" },
  { code: "MH", nom: "Îles Marshall", region: "Océanie" },
  { code: "FM", nom: "Micronésie", region: "Océanie" },
  { code: "NR", nom: "Nauru", region: "Océanie" },
  { code: "NZ", nom: "Nouvelle-Zélande", region: "Océanie", keywords: ["new zealand"] },
  { code: "PW", nom: "Palaos", region: "Océanie" },
  { code: "PG", nom: "Papouasie-Nouvelle-Guinée", region: "Océanie" },
  { code: "WS", nom: "Samoa", region: "Océanie" },
  { code: "SB", nom: "Îles Salomon", region: "Océanie" },
  { code: "TO", nom: "Tonga", region: "Océanie" },
  { code: "TV", nom: "Tuvalu", region: "Océanie" },
  { code: "VU", nom: "Vanuatu", region: "Océanie" },
];

// Pays les plus fréquents pour le commerce marocain (priorité dans les suggestions)
export const paysFrequents: string[] = [
  "FR", "ES", "DE", "IT", "CN", "US", "TR", "NL", "BE", "GB",
  "SA", "AE", "DZ", "TN", "EG", "SN", "CI", "IN", "BR", "PT"
];

// Fonction de recherche des pays
export function searchPays(query: string, limit: number = 10): Pays[] {
  const normalizedQuery = query.toLowerCase().trim();
  
  if (!normalizedQuery) {
    // Retourner les pays fréquents si pas de recherche
    return listePays
      .filter(p => paysFrequents.includes(p.code))
      .slice(0, limit);
  }
  
  // Recherche par code exact
  const codeMatch = listePays.find(p => p.code.toLowerCase() === normalizedQuery);
  if (codeMatch) {
    return [codeMatch];
  }
  
  // Recherche par nom ou mots-clés
  const matches = listePays.filter(p => {
    const searchText = `${p.nom} ${p.code} ${p.keywords?.join(' ') || ''}`.toLowerCase();
    return searchText.includes(normalizedQuery);
  });
  
  // Trier: pays fréquents en premier, puis par pertinence
  matches.sort((a, b) => {
    const aFrequent = paysFrequents.includes(a.code) ? 0 : 1;
    const bFrequent = paysFrequents.includes(b.code) ? 0 : 1;
    if (aFrequent !== bFrequent) return aFrequent - bFrequent;
    
    // Priorité aux correspondances exactes au début du nom
    const aStartsWith = a.nom.toLowerCase().startsWith(normalizedQuery) ? 0 : 1;
    const bStartsWith = b.nom.toLowerCase().startsWith(normalizedQuery) ? 0 : 1;
    return aStartsWith - bStartsWith;
  });
  
  return matches.slice(0, limit);
}

// Obtenir un pays par son code
export function getPays(code: string): Pays | undefined {
  return listePays.find(p => p.code.toUpperCase() === code.toUpperCase());
}
