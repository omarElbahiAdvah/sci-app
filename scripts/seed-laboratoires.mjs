import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const laboratoires = [
  {
    code: 'LPEE',
    nom: 'Laboratoire Public d\'Essais et d\'Études',
    adresse: 'Avenue Hassan II, Casablanca',
    ville: 'Casablanca',
    region: 'Casablanca-Settat',
    telephone: '+212 522 547 800',
    email: 'contact@lpee.ma',
    numeroAgrement: 'AGR-2024-001',
    specialites: JSON.stringify(['Chimie', 'Matériaux', 'Environnement', 'Agroalimentaire']),
    capaciteJournaliere: 100,
    delaiMoyenJours: 5,
    delaiUrgenceJours: 2,
    tarifBase: '800',
    noteQualite: '4.5',
    tauxConformite: '94.5',
    nombreAnalysesMois: 45,
  },
  {
    code: 'ONSSA-LAB',
    nom: 'Laboratoire Officiel d\'Analyses et de Recherches Chimiques',
    adresse: 'Km 2, Route de Casablanca',
    ville: 'Rabat',
    region: 'Rabat-Salé-Kénitra',
    telephone: '+212 537 778 200',
    email: 'labo@onssa.gov.ma',
    numeroAgrement: 'AGR-2024-002',
    specialites: JSON.stringify(['Agroalimentaire', 'Phytosanitaire', 'Vétérinaire']),
    capaciteJournaliere: 80,
    delaiMoyenJours: 4,
    delaiUrgenceJours: 1,
    tarifBase: '600',
    noteQualite: '4.8',
    tauxConformite: '96.2',
    nombreAnalysesMois: 62,
  },
  {
    code: 'IMANOR-LAB',
    nom: 'Laboratoire IMANOR - Institut Marocain de Normalisation',
    adresse: 'Angle Avenue Kamal Zebdi et Rue Dadi Secteur 21',
    ville: 'Rabat',
    region: 'Rabat-Salé-Kénitra',
    telephone: '+212 537 576 688',
    email: 'labo@imanor.gov.ma',
    numeroAgrement: 'AGR-2024-003',
    specialites: JSON.stringify(['Métrologie', 'Électricité', 'Mécanique', 'Textile']),
    capaciteJournaliere: 60,
    delaiMoyenJours: 6,
    delaiUrgenceJours: 3,
    tarifBase: '750',
    noteQualite: '4.6',
    tauxConformite: '93.8',
    nombreAnalysesMois: 38,
  },
  {
    code: 'LOARC',
    nom: 'Laboratoire Officiel d\'Analyses et de Recherches Chimiques de Casablanca',
    adresse: '25, Rue Nichakra Rahal',
    ville: 'Casablanca',
    region: 'Casablanca-Settat',
    telephone: '+212 522 302 197',
    email: 'loarc@onssa.gov.ma',
    numeroAgrement: 'AGR-2024-004',
    specialites: JSON.stringify(['Chimie', 'Toxicologie', 'Microbiologie']),
    capaciteJournaliere: 70,
    delaiMoyenJours: 5,
    delaiUrgenceJours: 2,
    tarifBase: '700',
    noteQualite: '4.4',
    tauxConformite: '92.1',
    nombreAnalysesMois: 51,
  },
  {
    code: 'CNRST-LAB',
    nom: 'Centre National pour la Recherche Scientifique et Technique',
    adresse: 'Angle Avenue Allal El Fassi et Avenue des FAR',
    ville: 'Rabat',
    region: 'Rabat-Salé-Kénitra',
    telephone: '+212 537 712 930',
    email: 'labo@cnrst.ma',
    numeroAgrement: 'AGR-2024-005',
    specialites: JSON.stringify(['Biotechnologie', 'Nanotechnologie', 'Recherche avancée']),
    capaciteJournaliere: 40,
    delaiMoyenJours: 8,
    delaiUrgenceJours: 4,
    tarifBase: '1200',
    noteQualite: '4.9',
    tauxConformite: '98.5',
    nombreAnalysesMois: 22,
  },
  {
    code: 'LAB-TANGER',
    nom: 'Laboratoire Régional d\'Analyses de Tanger',
    adresse: 'Zone Franche de Tanger',
    ville: 'Tanger',
    region: 'Tanger-Tétouan-Al Hoceïma',
    telephone: '+212 539 393 939',
    email: 'labo.tanger@onssa.gov.ma',
    numeroAgrement: 'AGR-2024-006',
    specialites: JSON.stringify(['Textile', 'Cuir', 'Agroalimentaire']),
    capaciteJournaliere: 50,
    delaiMoyenJours: 4,
    delaiUrgenceJours: 2,
    tarifBase: '550',
    noteQualite: '4.3',
    tauxConformite: '91.5',
    nombreAnalysesMois: 35,
  },
];

async function seedLaboratoires() {
  const connection = await mysql.createConnection(process.env.DATABASE_URL);
  
  console.log('Insertion des laboratoires agréés...');
  
  for (const labo of laboratoires) {
    try {
      await connection.execute(
        `INSERT INTO laboratoires_agrees 
         (code, nom, adresse, ville, region, telephone, email, numeroAgrement, dateAgrement, 
          specialites, capaciteJournaliere, delaiMoyenJours, delaiUrgenceJours, tarifBase,
          noteQualite, tauxConformite, nombreAnalysesMois, actif, disponible)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), ?, ?, ?, ?, ?, ?, ?, ?, true, true)
         ON DUPLICATE KEY UPDATE nom = VALUES(nom)`,
        [
          labo.code, labo.nom, labo.adresse, labo.ville, labo.region, 
          labo.telephone, labo.email, labo.numeroAgrement,
          labo.specialites, labo.capaciteJournaliere, labo.delaiMoyenJours, 
          labo.delaiUrgenceJours, labo.tarifBase, labo.noteQualite, 
          labo.tauxConformite, labo.nombreAnalysesMois
        ]
      );
      console.log(`✓ Laboratoire ${labo.nom} inséré`);
    } catch (error) {
      console.error(`✗ Erreur pour ${labo.nom}:`, error.message);
    }
  }
  
  await connection.end();
  console.log('Terminé !');
}

seedLaboratoires().catch(console.error);
