// Codes SH - Nomenclature du Système Harmonisé
// Structure: Chapitres (2 chiffres) et positions principales (4 chiffres)

export interface CodeSH {
  code: string;
  description: string;
  chapitre: string;
  keywords?: string[];
}

// Chapitres du Système Harmonisé (01-97)
export const chapitresSH: CodeSH[] = [
  // Section I - Animaux vivants et produits du règne animal
  { code: "01", description: "Animaux vivants", chapitre: "01", keywords: ["animaux", "bétail", "volaille"] },
  { code: "02", description: "Viandes et abats comestibles", chapitre: "02", keywords: ["viande", "boeuf", "poulet", "agneau"] },
  { code: "03", description: "Poissons et crustacés, mollusques", chapitre: "03", keywords: ["poisson", "fruits de mer", "crevettes"] },
  { code: "04", description: "Lait et produits de la laiterie; œufs; miel", chapitre: "04", keywords: ["lait", "fromage", "beurre", "œufs"] },
  { code: "05", description: "Autres produits d'origine animale", chapitre: "05", keywords: ["os", "cornes", "ivoire"] },
  
  // Section II - Produits du règne végétal
  { code: "06", description: "Plantes vivantes et produits de la floriculture", chapitre: "06", keywords: ["fleurs", "plantes", "bulbes"] },
  { code: "07", description: "Légumes, plantes, racines et tubercules alimentaires", chapitre: "07", keywords: ["légumes", "pommes de terre", "tomates"] },
  { code: "08", description: "Fruits comestibles; écorces d'agrumes ou de melons", chapitre: "08", keywords: ["fruits", "oranges", "bananes", "pommes"] },
  { code: "09", description: "Café, thé, maté et épices", chapitre: "09", keywords: ["café", "thé", "épices", "poivre"] },
  { code: "10", description: "Céréales", chapitre: "10", keywords: ["blé", "riz", "maïs", "orge"] },
  { code: "11", description: "Produits de la minoterie; malt; amidons et fécules", chapitre: "11", keywords: ["farine", "semoule", "amidon"] },
  { code: "12", description: "Graines et fruits oléagineux; plantes industrielles", chapitre: "12", keywords: ["soja", "tournesol", "colza"] },
  { code: "13", description: "Gommes, résines et autres sucs et extraits végétaux", chapitre: "13", keywords: ["gomme", "résine", "extraits"] },
  { code: "14", description: "Matières à tresser et autres produits d'origine végétale", chapitre: "14", keywords: ["osier", "rotin", "bambou"] },
  
  // Section III - Graisses et huiles
  { code: "15", description: "Graisses et huiles animales ou végétales", chapitre: "15", keywords: ["huile", "olive", "tournesol", "graisse"] },
  
  // Section IV - Produits des industries alimentaires
  { code: "16", description: "Préparations de viandes, de poissons ou de crustacés", chapitre: "16", keywords: ["conserves", "saucisses", "pâté"] },
  { code: "17", description: "Sucres et sucreries", chapitre: "17", keywords: ["sucre", "confiserie", "bonbons"] },
  { code: "18", description: "Cacao et ses préparations", chapitre: "18", keywords: ["cacao", "chocolat"] },
  { code: "19", description: "Préparations à base de céréales, de farines", chapitre: "19", keywords: ["pâtes", "biscuits", "pain"] },
  { code: "20", description: "Préparations de légumes, de fruits ou d'autres plantes", chapitre: "20", keywords: ["conserves", "confitures", "jus"] },
  { code: "21", description: "Préparations alimentaires diverses", chapitre: "21", keywords: ["sauces", "soupes", "levures"] },
  { code: "22", description: "Boissons, liquides alcooliques et vinaigres", chapitre: "22", keywords: ["vin", "bière", "eau", "alcool"] },
  { code: "23", description: "Résidus et déchets des industries alimentaires", chapitre: "23", keywords: ["tourteaux", "aliments animaux"] },
  { code: "24", description: "Tabacs et succédanés de tabac fabriqués", chapitre: "24", keywords: ["tabac", "cigarettes", "cigares"] },
  
  // Section V - Produits minéraux
  { code: "25", description: "Sel; soufre; terres et pierres; plâtres, chaux et ciments", chapitre: "25", keywords: ["sel", "ciment", "pierre", "sable"] },
  { code: "26", description: "Minerais, scories et cendres", chapitre: "26", keywords: ["minerai", "fer", "cuivre"] },
  { code: "27", description: "Combustibles minéraux, huiles minérales", chapitre: "27", keywords: ["pétrole", "gaz", "charbon", "carburant"] },
  
  // Section VI - Produits des industries chimiques
  { code: "28", description: "Produits chimiques inorganiques", chapitre: "28", keywords: ["acides", "oxydes", "sels"] },
  { code: "29", description: "Produits chimiques organiques", chapitre: "29", keywords: ["alcools", "acides organiques"] },
  { code: "30", description: "Produits pharmaceutiques", chapitre: "30", keywords: ["médicaments", "vaccins", "pharmacie"] },
  { code: "31", description: "Engrais", chapitre: "31", keywords: ["engrais", "fertilisants", "azote"] },
  { code: "32", description: "Extraits tannants ou tinctoriaux; tanins; pigments", chapitre: "32", keywords: ["peintures", "vernis", "colorants"] },
  { code: "33", description: "Huiles essentielles et résinoïdes; parfumerie, cosmétiques", chapitre: "33", keywords: ["parfum", "cosmétiques", "savon"] },
  { code: "34", description: "Savons, agents de surface organiques, cires", chapitre: "34", keywords: ["détergents", "savon", "cire"] },
  { code: "35", description: "Matières albuminoïdes; produits à base d'amidons", chapitre: "35", keywords: ["colles", "enzymes", "gélatine"] },
  { code: "36", description: "Poudres et explosifs; articles de pyrotechnie", chapitre: "36", keywords: ["explosifs", "allumettes", "feux d'artifice"] },
  { code: "37", description: "Produits photographiques ou cinématographiques", chapitre: "37", keywords: ["films", "pellicules", "photo"] },
  { code: "38", description: "Produits divers des industries chimiques", chapitre: "38", keywords: ["insecticides", "désinfectants"] },
  
  // Section VII - Matières plastiques et caoutchouc
  { code: "39", description: "Matières plastiques et ouvrages en ces matières", chapitre: "39", keywords: ["plastique", "PVC", "polyéthylène"] },
  { code: "40", description: "Caoutchouc et ouvrages en caoutchouc", chapitre: "40", keywords: ["caoutchouc", "pneus", "pneumatiques"] },
  
  // Section VIII - Peaux, cuirs, pelleteries
  { code: "41", description: "Peaux (autres que les pelleteries) et cuirs", chapitre: "41", keywords: ["cuir", "peaux", "tannerie"] },
  { code: "42", description: "Ouvrages en cuir; articles de sellerie", chapitre: "42", keywords: ["sacs", "valises", "maroquinerie"] },
  { code: "43", description: "Pelleteries et fourrures; pelleteries factices", chapitre: "43", keywords: ["fourrure", "pelleterie"] },
  
  // Section IX - Bois, charbon de bois, liège
  { code: "44", description: "Bois, charbon de bois et ouvrages en bois", chapitre: "44", keywords: ["bois", "planches", "contreplaqué"] },
  { code: "45", description: "Liège et ouvrages en liège", chapitre: "45", keywords: ["liège", "bouchons"] },
  { code: "46", description: "Ouvrages de sparterie ou de vannerie", chapitre: "46", keywords: ["vannerie", "paniers", "nattes"] },
  
  // Section X - Pâtes de bois, papier
  { code: "47", description: "Pâtes de bois ou d'autres matières fibreuses cellulosiques", chapitre: "47", keywords: ["pâte à papier", "cellulose"] },
  { code: "48", description: "Papiers et cartons; ouvrages en pâte de cellulose", chapitre: "48", keywords: ["papier", "carton", "emballage"] },
  { code: "49", description: "Produits de l'édition, de la presse; textes manuscrits", chapitre: "49", keywords: ["livres", "journaux", "imprimés"] },
  
  // Section XI - Matières textiles et ouvrages
  { code: "50", description: "Soie", chapitre: "50", keywords: ["soie", "fils de soie"] },
  { code: "51", description: "Laine, poils fins ou grossiers; fils et tissus de crin", chapitre: "51", keywords: ["laine", "mohair", "cachemire"] },
  { code: "52", description: "Coton", chapitre: "52", keywords: ["coton", "fils de coton"] },
  { code: "53", description: "Autres fibres textiles végétales; fils de papier", chapitre: "53", keywords: ["lin", "chanvre", "jute"] },
  { code: "54", description: "Filaments synthétiques ou artificiels", chapitre: "54", keywords: ["nylon", "polyester", "viscose"] },
  { code: "55", description: "Fibres synthétiques ou artificielles discontinues", chapitre: "55", keywords: ["fibres synthétiques", "acrylique"] },
  { code: "56", description: "Ouates, feutres et nontissés; fils spéciaux", chapitre: "56", keywords: ["ouate", "feutre", "cordages"] },
  { code: "57", description: "Tapis et autres revêtements de sol en matières textiles", chapitre: "57", keywords: ["tapis", "moquette"] },
  { code: "58", description: "Tissus spéciaux; surfaces textiles touffetées", chapitre: "58", keywords: ["velours", "broderies", "dentelles"] },
  { code: "59", description: "Tissus imprégnés, enduits, recouverts ou stratifiés", chapitre: "59", keywords: ["tissus techniques", "bâches"] },
  { code: "60", description: "Étoffes de bonneterie", chapitre: "60", keywords: ["tricot", "jersey", "maille"] },
  { code: "61", description: "Vêtements et accessoires du vêtement, en bonneterie", chapitre: "61", keywords: ["t-shirts", "pulls", "chaussettes"] },
  { code: "62", description: "Vêtements et accessoires du vêtement, autres qu'en bonneterie", chapitre: "62", keywords: ["costumes", "robes", "chemises"] },
  { code: "63", description: "Autres articles textiles confectionnés", chapitre: "63", keywords: ["draps", "couvertures", "rideaux"] },
  
  // Section XII - Chaussures, coiffures, parapluies
  { code: "64", description: "Chaussures, guêtres et articles analogues", chapitre: "64", keywords: ["chaussures", "bottes", "sandales"] },
  { code: "65", description: "Coiffures et parties de coiffures", chapitre: "65", keywords: ["chapeaux", "casquettes", "bérets"] },
  { code: "66", description: "Parapluies, ombrelles, cannes, fouets", chapitre: "66", keywords: ["parapluies", "cannes", "ombrelles"] },
  { code: "67", description: "Plumes et duvet apprêtés; fleurs artificielles", chapitre: "67", keywords: ["plumes", "fleurs artificielles", "perruques"] },
  
  // Section XIII - Ouvrages en pierres, céramiques, verre
  { code: "68", description: "Ouvrages en pierres, plâtre, ciment, amiante", chapitre: "68", keywords: ["pierre", "marbre", "granit"] },
  { code: "69", description: "Produits céramiques", chapitre: "69", keywords: ["céramique", "carrelage", "porcelaine"] },
  { code: "70", description: "Verre et ouvrages en verre", chapitre: "70", keywords: ["verre", "bouteilles", "vitrage"] },
  
  // Section XIV - Perles, pierres précieuses, métaux précieux
  { code: "71", description: "Perles fines, pierres gemmes, métaux précieux", chapitre: "71", keywords: ["or", "argent", "diamants", "bijoux"] },
  
  // Section XV - Métaux communs et ouvrages
  { code: "72", description: "Fonte, fer et acier", chapitre: "72", keywords: ["acier", "fer", "fonte"] },
  { code: "73", description: "Ouvrages en fonte, fer ou acier", chapitre: "73", keywords: ["tubes", "tuyaux", "constructions"] },
  { code: "74", description: "Cuivre et ouvrages en cuivre", chapitre: "74", keywords: ["cuivre", "laiton", "bronze"] },
  { code: "75", description: "Nickel et ouvrages en nickel", chapitre: "75", keywords: ["nickel"] },
  { code: "76", description: "Aluminium et ouvrages en aluminium", chapitre: "76", keywords: ["aluminium", "alu"] },
  { code: "78", description: "Plomb et ouvrages en plomb", chapitre: "78", keywords: ["plomb"] },
  { code: "79", description: "Zinc et ouvrages en zinc", chapitre: "79", keywords: ["zinc", "galvanisé"] },
  { code: "80", description: "Étain et ouvrages en étain", chapitre: "80", keywords: ["étain"] },
  { code: "81", description: "Autres métaux communs; cermets; ouvrages en ces matières", chapitre: "81", keywords: ["tungstène", "molybdène", "titane"] },
  { code: "82", description: "Outils et outillage, articles de coutellerie", chapitre: "82", keywords: ["outils", "couteaux", "ciseaux"] },
  { code: "83", description: "Ouvrages divers en métaux communs", chapitre: "83", keywords: ["serrures", "coffres-forts", "cadres"] },
  
  // Section XVI - Machines et appareils
  { code: "84", description: "Réacteurs nucléaires, chaudières, machines", chapitre: "84", keywords: ["machines", "moteurs", "pompes", "ordinateurs"] },
  { code: "85", description: "Machines et appareils électriques", chapitre: "85", keywords: ["électronique", "téléphones", "télévisions", "câbles"] },
  
  // Section XVII - Matériel de transport
  { code: "86", description: "Véhicules et matériel pour voies ferrées", chapitre: "86", keywords: ["trains", "locomotives", "wagons"] },
  { code: "87", description: "Voitures automobiles, tracteurs, cycles", chapitre: "87", keywords: ["voitures", "camions", "motos", "vélos"] },
  { code: "88", description: "Navigation aérienne ou spatiale", chapitre: "88", keywords: ["avions", "hélicoptères", "drones"] },
  { code: "89", description: "Navigation maritime ou fluviale", chapitre: "89", keywords: ["bateaux", "navires", "yachts"] },
  
  // Section XVIII - Instruments et appareils
  { code: "90", description: "Instruments et appareils d'optique, de photographie", chapitre: "90", keywords: ["optique", "médical", "mesure", "caméras"] },
  { code: "91", description: "Horlogerie", chapitre: "91", keywords: ["montres", "horloges", "réveils"] },
  { code: "92", description: "Instruments de musique", chapitre: "92", keywords: ["guitares", "pianos", "instruments"] },
  
  // Section XIX - Armes et munitions
  { code: "93", description: "Armes, munitions et leurs parties et accessoires", chapitre: "93", keywords: ["armes", "munitions", "fusils"] },
  
  // Section XX - Marchandises et produits divers
  { code: "94", description: "Meubles; mobilier médico-chirurgical; literie", chapitre: "94", keywords: ["meubles", "matelas", "lampes"] },
  { code: "95", description: "Jouets, jeux, articles pour divertissements ou sports", chapitre: "95", keywords: ["jouets", "jeux", "sport"] },
  { code: "96", description: "Ouvrages divers", chapitre: "96", keywords: ["brosses", "stylos", "briquets"] },
  
  // Section XXI - Objets d'art, de collection
  { code: "97", description: "Objets d'art, de collection ou d'antiquité", chapitre: "97", keywords: ["antiquités", "art", "collections"] },
];

// Positions principales (4 chiffres) - Sélection des plus courantes
export const positionsSH: CodeSH[] = [
  // Produits alimentaires courants
  { code: "0201", description: "Viandes des animaux de l'espèce bovine, fraîches ou réfrigérées", chapitre: "02", keywords: ["boeuf", "veau"] },
  { code: "0207", description: "Viandes et abats comestibles de volailles", chapitre: "02", keywords: ["poulet", "dinde", "canard"] },
  { code: "0302", description: "Poissons frais ou réfrigérés", chapitre: "03", keywords: ["poisson frais"] },
  { code: "0401", description: "Lait et crème de lait, non concentrés", chapitre: "04", keywords: ["lait frais", "crème"] },
  { code: "0402", description: "Lait et crème de lait, concentrés ou sucrés", chapitre: "04", keywords: ["lait en poudre", "lait concentré"] },
  { code: "0406", description: "Fromages et caillebotte", chapitre: "04", keywords: ["fromage", "cheddar", "emmental"] },
  { code: "0701", description: "Pommes de terre, fraîches ou réfrigérées", chapitre: "07", keywords: ["pommes de terre", "patates"] },
  { code: "0702", description: "Tomates, fraîches ou réfrigérées", chapitre: "07", keywords: ["tomates"] },
  { code: "0805", description: "Agrumes, frais ou secs", chapitre: "08", keywords: ["oranges", "citrons", "mandarines"] },
  { code: "0901", description: "Café, même torréfié ou décaféiné", chapitre: "09", keywords: ["café"] },
  { code: "0902", description: "Thé, même aromatisé", chapitre: "09", keywords: ["thé"] },
  { code: "1001", description: "Froment (blé) et méteil", chapitre: "10", keywords: ["blé", "froment"] },
  { code: "1006", description: "Riz", chapitre: "10", keywords: ["riz"] },
  { code: "1507", description: "Huile de soja et ses fractions", chapitre: "15", keywords: ["huile de soja"] },
  { code: "1509", description: "Huile d'olive et ses fractions", chapitre: "15", keywords: ["huile d'olive"] },
  { code: "1512", description: "Huiles de tournesol, de carthame ou de coton", chapitre: "15", keywords: ["huile de tournesol"] },
  { code: "1701", description: "Sucres de canne ou de betterave", chapitre: "17", keywords: ["sucre"] },
  { code: "1806", description: "Chocolat et autres préparations alimentaires contenant du cacao", chapitre: "18", keywords: ["chocolat"] },
  { code: "1905", description: "Produits de la boulangerie, pâtisserie", chapitre: "19", keywords: ["pain", "biscuits", "gâteaux"] },
  { code: "2009", description: "Jus de fruits ou de légumes", chapitre: "20", keywords: ["jus de fruits", "jus d'orange"] },
  { code: "2201", description: "Eaux, y compris les eaux minérales", chapitre: "22", keywords: ["eau minérale", "eau gazeuse"] },
  { code: "2204", description: "Vins de raisins frais", chapitre: "22", keywords: ["vin"] },
  
  // Produits industriels courants
  { code: "2709", description: "Huiles brutes de pétrole ou de minéraux bitumineux", chapitre: "27", keywords: ["pétrole brut"] },
  { code: "2710", description: "Huiles de pétrole ou de minéraux bitumineux", chapitre: "27", keywords: ["essence", "diesel", "gasoil"] },
  { code: "2711", description: "Gaz de pétrole et autres hydrocarbures gazeux", chapitre: "27", keywords: ["gaz", "GPL", "butane"] },
  { code: "3004", description: "Médicaments pour la médecine humaine ou vétérinaire", chapitre: "30", keywords: ["médicaments", "pharmacie"] },
  { code: "3304", description: "Produits de beauté ou de maquillage", chapitre: "33", keywords: ["cosmétiques", "maquillage"] },
  { code: "3305", description: "Préparations capillaires", chapitre: "33", keywords: ["shampooing", "après-shampooing"] },
  { code: "3401", description: "Savons; produits et préparations organiques tensioactifs", chapitre: "34", keywords: ["savon", "détergent"] },
  { code: "3923", description: "Articles de transport ou d'emballage, en matières plastiques", chapitre: "39", keywords: ["emballages plastiques", "bouteilles"] },
  { code: "4011", description: "Pneumatiques neufs, en caoutchouc", chapitre: "40", keywords: ["pneus", "pneumatiques"] },
  { code: "4202", description: "Malles, valises, sacs à main", chapitre: "42", keywords: ["valises", "sacs", "bagages"] },
  { code: "4407", description: "Bois sciés ou dédossés longitudinalement", chapitre: "44", keywords: ["bois scié", "planches"] },
  { code: "4802", description: "Papiers et cartons non couchés", chapitre: "48", keywords: ["papier", "carton"] },
  { code: "4819", description: "Boîtes, sacs, pochettes, en papier ou carton", chapitre: "48", keywords: ["cartons d'emballage", "boîtes"] },
  
  // Textiles et vêtements
  { code: "5208", description: "Tissus de coton, contenant au moins 85% de coton", chapitre: "52", keywords: ["tissu coton"] },
  { code: "6109", description: "T-shirts et maillots de corps, en bonneterie", chapitre: "61", keywords: ["t-shirts", "maillots"] },
  { code: "6110", description: "Chandails, pull-overs, cardigans, gilets", chapitre: "61", keywords: ["pulls", "sweaters", "gilets"] },
  { code: "6203", description: "Costumes, ensembles, vestons, pantalons pour hommes", chapitre: "62", keywords: ["costumes", "pantalons hommes"] },
  { code: "6204", description: "Costumes tailleurs, ensembles, robes pour femmes", chapitre: "62", keywords: ["robes", "tailleurs femmes"] },
  { code: "6402", description: "Autres chaussures à semelles et dessus en caoutchouc ou plastique", chapitre: "64", keywords: ["chaussures plastique"] },
  { code: "6403", description: "Chaussures à semelles en caoutchouc, plastique, cuir", chapitre: "64", keywords: ["chaussures cuir"] },
  { code: "6404", description: "Chaussures à semelles en caoutchouc, plastique, cuir et dessus en matières textiles", chapitre: "64", keywords: ["baskets", "sneakers"] },
  
  // Métaux et machines
  { code: "7210", description: "Produits laminés plats, en fer ou en aciers non alliés", chapitre: "72", keywords: ["tôles", "acier laminé"] },
  { code: "7304", description: "Tubes et tuyaux en fer ou en acier", chapitre: "73", keywords: ["tubes acier", "tuyaux"] },
  { code: "7606", description: "Tôles et bandes en aluminium", chapitre: "76", keywords: ["aluminium", "tôles alu"] },
  { code: "8414", description: "Pompes à air ou à vide, compresseurs", chapitre: "84", keywords: ["pompes", "compresseurs"] },
  { code: "8418", description: "Réfrigérateurs, congélateurs", chapitre: "84", keywords: ["réfrigérateurs", "congélateurs"] },
  { code: "8450", description: "Machines à laver le linge", chapitre: "84", keywords: ["machines à laver", "lave-linge"] },
  { code: "8471", description: "Machines automatiques de traitement de l'information", chapitre: "84", keywords: ["ordinateurs", "PC", "serveurs"] },
  { code: "8473", description: "Parties et accessoires de machines du n° 8471", chapitre: "84", keywords: ["pièces ordinateurs", "composants"] },
  { code: "8517", description: "Appareils électriques pour la téléphonie", chapitre: "85", keywords: ["téléphones", "smartphones"] },
  { code: "8521", description: "Appareils d'enregistrement ou de reproduction vidéo", chapitre: "85", keywords: ["lecteurs DVD", "enregistreurs"] },
  { code: "8528", description: "Moniteurs et projecteurs; appareils récepteurs de télévision", chapitre: "85", keywords: ["télévisions", "moniteurs", "écrans"] },
  { code: "8544", description: "Fils, câbles et autres conducteurs isolés", chapitre: "85", keywords: ["câbles", "fils électriques"] },
  
  // Véhicules
  { code: "8703", description: "Voitures de tourisme et autres véhicules automobiles", chapitre: "87", keywords: ["voitures", "automobiles"] },
  { code: "8704", description: "Véhicules automobiles pour le transport de marchandises", chapitre: "87", keywords: ["camions", "camionnettes"] },
  { code: "8708", description: "Parties et accessoires des véhicules automobiles", chapitre: "87", keywords: ["pièces auto", "accessoires voiture"] },
  { code: "8711", description: "Motocycles et cycles équipés d'un moteur auxiliaire", chapitre: "87", keywords: ["motos", "scooters"] },
  
  // Meubles et divers
  { code: "9401", description: "Sièges, même transformables en lits", chapitre: "94", keywords: ["chaises", "fauteuils", "canapés"] },
  { code: "9403", description: "Autres meubles et leurs parties", chapitre: "94", keywords: ["meubles", "tables", "armoires"] },
  { code: "9404", description: "Sommiers; articles de literie", chapitre: "94", keywords: ["matelas", "oreillers", "couettes"] },
  { code: "9503", description: "Tricycles, trottinettes, voitures à pédales et jouets similaires", chapitre: "95", keywords: ["jouets", "jeux"] },
  { code: "9504", description: "Articles pour jeux de société", chapitre: "95", keywords: ["jeux de société", "cartes"] },
  { code: "9506", description: "Articles et matériel pour la culture physique, le sport", chapitre: "95", keywords: ["équipements sportifs", "fitness"] },
];

// Fonction de recherche combinée
export function searchCodesSH(query: string, limit: number = 10): CodeSH[] {
  const normalizedQuery = query.toLowerCase().trim();
  
  if (!normalizedQuery) {
    return [];
  }
  
  const allCodes = [...chapitresSH, ...positionsSH];
  
  // Recherche par code exact ou préfixe
  const codeMatches = allCodes.filter(item => 
    item.code.startsWith(normalizedQuery)
  );
  
  // Recherche par description ou mots-clés
  const descriptionMatches = allCodes.filter(item => {
    if (codeMatches.includes(item)) return false;
    
    const searchText = `${item.description} ${item.keywords?.join(' ') || ''}`.toLowerCase();
    return searchText.includes(normalizedQuery) ||
           normalizedQuery.split(' ').every(word => searchText.includes(word));
  });
  
  // Combiner et limiter les résultats
  return [...codeMatches, ...descriptionMatches].slice(0, limit);
}
