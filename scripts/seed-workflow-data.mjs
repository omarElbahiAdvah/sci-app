import 'dotenv/config';
import mysql from 'mysql2/promise';

const DATABASE_URL = process.env.DATABASE_URL;

async function main() {
  const url = new URL(DATABASE_URL);
  const connection = await mysql.createConnection({
    host: url.hostname,
    port: url.port || 3306,
    user: url.username,
    password: url.password,
    database: url.pathname.slice(1).split('?')[0],
    ssl: { rejectUnauthorized: true }
  });

  console.log('Connexion à la base de données...');

  // 1. Créer un utilisateur de test pour le contrôleur
  console.log('\n1. Création d\'un utilisateur contrôleur...');
  
  let controleurUserId;
  const [existingUser] = await connection.execute(
    `SELECT id FROM users WHERE email = 'controleur.test@onssa.gov.ma'`
  );
  
  if (existingUser.length === 0) {
    const [userResult] = await connection.execute(
      `INSERT INTO users (openId, name, email, role, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, NOW(), NOW())`,
      ['ctrl-test-001', 'Ahmed BENALI', 'controleur.test@onssa.gov.ma', 'user']
    );
    controleurUserId = userResult.insertId;
    console.log(`✓ Utilisateur créé avec ID: ${controleurUserId}`);
  } else {
    controleurUserId = existingUser[0].id;
    console.log(`✓ Utilisateur existant avec ID: ${controleurUserId}`);
  }

  // 2. Créer le profil contrôleur
  console.log('\n2. Création du profil contrôleur...');
  
  const [existingControleur] = await connection.execute(
    `SELECT id FROM controleurs WHERE matricule = 'CTRL-ONSSA-2024-001'`
  );
  
  let controleurId;
  if (existingControleur.length === 0) {
    // Récupérer l'ID de l'organisme ONSSA
    const [organismes] = await connection.execute(
      `SELECT id FROM organismes WHERE code = 'ONSSA' LIMIT 1`
    );
    const organismeId = organismes.length > 0 ? organismes[0].id : 1;
    
    const [ctrlResult] = await connection.execute(
      `INSERT INTO controleurs 
       (userId, matricule, grade, organismeId, bureauDouane, zone, 
        chargeActuelle, chargeMaximale, nombreControlesTotal, nombreControlesMois,
        tauxConformite, delaiMoyenTraitement, notePerformance, disponible, actif, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
      [
        controleurUserId,
        'CTRL-ONSSA-2024-001',
        'Inspecteur Principal',
        organismeId,
        '300 - Casablanca Port',
        'Grand Casablanca',
        5,  // chargeActuelle
        20, // chargeMaximale
        156, // nombreControlesTotal
        12,  // nombreControlesMois
        92.50, // tauxConformite
        48, // delaiMoyenTraitement (heures)
        4.5, // notePerformance
        true, // disponible
        true  // actif
      ]
    );
    controleurId = ctrlResult.insertId;
    console.log(`✓ Contrôleur créé avec ID: ${controleurId}`);
  } else {
    controleurId = existingControleur[0].id;
    console.log(`✓ Contrôleur existant avec ID: ${controleurId}`);
  }

  // 3. Assigner le contrôleur à la DUM 60037
  console.log('\n3. Assignation du contrôleur à la DUM...');
  
  await connection.execute(
    `UPDATE dums SET controleurId = ? WHERE id = 60037`,
    [controleurId]
  );
  console.log(`✓ Contrôleur ${controleurId} assigné à la DUM 60037`);

  // 4. Récupérer les DUM et laboratoires pour créer des affectations variées
  console.log('\n4. Création d\'affectations laboratoires variées...');
  
  const [dums] = await connection.execute(
    `SELECT id, numeroDUM, importateurNom FROM dums WHERE id IN (60037, 60036, 60035, 60034) ORDER BY id DESC`
  );
  
  const [labos] = await connection.execute(
    `SELECT id, nom, delaiMoyenJours FROM laboratoires_agrees WHERE actif = true LIMIT 4`
  );

  if (dums.length === 0 || labos.length === 0) {
    console.log('Pas assez de données pour créer des affectations');
    await connection.end();
    return;
  }

  // Supprimer les anciennes affectations pour ces DUM
  await connection.execute(
    `DELETE FROM affectations_laboratoires WHERE dumId IN (60037, 60036, 60035, 60034)`
  );

  // Créer des affectations avec différents statuts
  const affectations = [
    // DUM 60037 - 3 échantillons avec différents statuts
    {
      dumId: 60037,
      laboId: labos[0].id,
      numero: 'ECH-2026-0101',
      type: 'Analyse microbiologique',
      statut: 'termine',
      resultat: 'conforme',
      mode: 'automatique',
      urgence: false,
      dateAff: new Date('2025-12-20'),
      dateRecep: new Date('2025-12-21'),
      dateDebut: new Date('2025-12-22'),
      dateResultat: new Date('2025-12-26'),
      obs: 'Analyse des paramètres microbiologiques - Résultats conformes aux normes'
    },
    {
      dumId: 60037,
      laboId: labos[1].id,
      numero: 'ECH-2026-0102',
      type: 'Analyse physico-chimique',
      statut: 'analyse_en_cours',
      resultat: null,
      mode: 'automatique',
      urgence: true,
      dateAff: new Date('2025-12-28'),
      dateRecep: new Date('2025-12-29'),
      dateDebut: new Date('2025-12-30'),
      dateResultat: null,
      obs: 'Analyse en cours - Vérification des paramètres physico-chimiques'
    },
    {
      dumId: 60037,
      laboId: labos[2].id,
      numero: 'ECH-2026-0103',
      type: 'Analyse organoleptique',
      statut: 'recu_labo',
      resultat: null,
      mode: 'manuel',
      urgence: false,
      dateAff: new Date('2025-12-30'),
      dateRecep: new Date('2025-12-31'),
      dateDebut: null,
      dateResultat: null,
      obs: 'Échantillon reçu au laboratoire - En attente de traitement'
    },
    // DUM 60036 - 2 échantillons
    {
      dumId: 60036,
      laboId: labos[0].id,
      numero: 'ECH-2026-0104',
      type: 'Analyse de conformité',
      statut: 'termine',
      resultat: 'non_conforme',
      mode: 'automatique',
      urgence: true,
      dateAff: new Date('2025-12-15'),
      dateRecep: new Date('2025-12-16'),
      dateDebut: new Date('2025-12-17'),
      dateResultat: new Date('2025-12-22'),
      obs: 'Non-conformité détectée - Taux de métaux lourds supérieur aux normes'
    },
    {
      dumId: 60036,
      laboId: labos[1].id,
      numero: 'ECH-2026-0105',
      type: 'Contre-analyse',
      statut: 'analyse_en_cours',
      resultat: null,
      mode: 'manuel',
      urgence: true,
      dateAff: new Date('2025-12-23'),
      dateRecep: new Date('2025-12-24'),
      dateDebut: new Date('2025-12-26'),
      dateResultat: null,
      obs: 'Contre-analyse demandée suite à non-conformité'
    },
    // DUM 60035 - 1 échantillon terminé conforme
    {
      dumId: 60035,
      laboId: labos[2].id,
      numero: 'ECH-2026-0106',
      type: 'Analyse complète',
      statut: 'termine',
      resultat: 'conforme',
      mode: 'automatique',
      urgence: false,
      dateAff: new Date('2025-12-10'),
      dateRecep: new Date('2025-12-11'),
      dateDebut: new Date('2025-12-12'),
      dateResultat: new Date('2025-12-18'),
      obs: 'Tous les paramètres conformes - Produit validé'
    }
  ];

  for (const aff of affectations) {
    try {
      await connection.execute(
        `INSERT INTO affectations_laboratoires 
         (dumId, laboratoireId, numeroEchantillon, typeAnalyse, statut, resultat,
          dateAffectation, dateReceptionLabo, dateDebutAnalyse, dateResultat,
          urgence, modeAffectation, observations, affectePar, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
        [
          aff.dumId, aff.laboId, aff.numero, aff.type, aff.statut, aff.resultat,
          aff.dateAff, aff.dateRecep, aff.dateDebut, aff.dateResultat,
          aff.urgence, aff.mode, aff.obs, 1
        ]
      );
      console.log(`✓ Affectation ${aff.numero} créée: ${aff.type} (${aff.statut})`);
    } catch (error) {
      console.error(`✗ Erreur pour ${aff.numero}:`, error.message);
    }
  }

  // 5. Mettre à jour la charge des laboratoires
  console.log('\n5. Mise à jour de la charge des laboratoires...');
  for (const labo of labos) {
    const [count] = await connection.execute(
      `SELECT COUNT(*) as cnt FROM affectations_laboratoires 
       WHERE laboratoireId = ? AND statut NOT IN ('termine', 'annule')`,
      [labo.id]
    );
    await connection.execute(
      `UPDATE laboratoires_agrees SET chargeActuelle = ? WHERE id = ?`,
      [count[0].cnt, labo.id]
    );
  }

  console.log('\n✓ Données enrichies avec succès !');
  console.log('\nRésumé:');
  console.log('- 1 contrôleur créé et assigné à la DUM 60037');
  console.log('- 6 affectations laboratoires créées avec différents statuts');
  console.log('  - 2 terminées conformes');
  console.log('  - 1 terminée non conforme');
  console.log('  - 2 en cours d\'analyse');
  console.log('  - 1 reçue au laboratoire');

  await connection.end();
}

main().catch(console.error);
