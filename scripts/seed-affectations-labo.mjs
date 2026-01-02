import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

async function seedAffectationsLabo() {
  const connection = await mysql.createConnection(process.env.DATABASE_URL);
  
  console.log('Récupération des DUM et laboratoires existants...');
  
  // Récupérer les DUM existantes
  const [dums] = await connection.execute('SELECT id, numeroDUM, importateurNom FROM dums LIMIT 10');
  console.log(`${dums.length} DUM trouvées`);
  
  // Récupérer les laboratoires existants
  const [labos] = await connection.execute('SELECT id, code, nom, specialites FROM laboratoires_agrees');
  console.log(`${labos.length} laboratoires trouvés`);
  
  if (dums.length === 0 || labos.length === 0) {
    console.log('Pas assez de données pour créer des affectations');
    await connection.end();
    return;
  }

  const statuts = ['affecte', 'en_cours', 'termine', 'resultat_disponible'];
  const resultats = ['conforme', 'non_conforme', 'en_attente'];
  const typesAnalyse = ['Microbiologie', 'Chimie', 'Toxicologie', 'Agroalimentaire', 'Textile'];
  
  console.log('Insertion des affectations laboratoires...');
  
  for (let i = 0; i < Math.min(dums.length, 8); i++) {
    const dum = dums[i];
    const labo = labos[i % labos.length];
    const statut = statuts[i % statuts.length];
    const resultat = statut === 'resultat_disponible' || statut === 'termine' ? resultats[i % 2] : null;
    const typeAnalyse = typesAnalyse[i % typesAnalyse.length];
    
    const numeroEchantillon = `ECH-2026-${String(i + 1).padStart(4, '0')}`;
    const dateAffectation = new Date(Date.now() - (i * 2 * 24 * 60 * 60 * 1000)); // i*2 jours avant
    const dateReception = statut !== 'affecte' ? new Date(dateAffectation.getTime() + 24 * 60 * 60 * 1000) : null;
    const dateDebutAnalyse = statut === 'en_cours' || statut === 'termine' || statut === 'resultat_disponible' 
      ? new Date(dateAffectation.getTime() + 2 * 24 * 60 * 60 * 1000) : null;
    const dateFinAnalyse = statut === 'termine' || statut === 'resultat_disponible'
      ? new Date(dateAffectation.getTime() + 5 * 24 * 60 * 60 * 1000) : null;
    
    try {
      await connection.execute(
        `INSERT INTO affectations_laboratoires 
         (dumId, laboratoireId, numeroEchantillon, typeAnalyse, statut, resultat,
          dateAffectation, dateReceptionLabo, dateDebutAnalyse, dateResultat,
          urgence, modeAffectation, observations, affectePar)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          dum.id, labo.id, numeroEchantillon, typeAnalyse, statut, resultat,
          dateAffectation, dateReception, dateDebutAnalyse, dateFinAnalyse,
          i % 3 === 0, // urgence pour 1/3 des affectations
          i % 2 === 0 ? 'automatique' : 'manuel',
          `Analyse ${typeAnalyse} pour ${dum.importateurNom}`,
          1 // affectePar (admin)
        ]
      );
      console.log(`✓ Affectation ${numeroEchantillon} créée: DUM ${dum.numeroDUM} → ${labo.nom} (${statut})`);
    } catch (error) {
      console.error(`✗ Erreur pour ${numeroEchantillon}:`, error.message);
    }
  }
  
  // Mettre à jour la charge des laboratoires
  console.log('Mise à jour de la charge des laboratoires...');
  await connection.execute(`
    UPDATE laboratoires_agrees l
    SET chargeActuelle = (
      SELECT COUNT(*) FROM affectations_laboratoires a 
      WHERE a.laboratoireId = l.id AND a.statut IN ('affecte', 'en_cours')
    )
  `);
  
  await connection.end();
  console.log('Terminé !');
}

seedAffectationsLabo().catch(console.error);
