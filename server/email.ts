import { notifyOwner } from "./_core/notification";

/**
 * Envoie un email de notification lors de l'affectation d'une DUM à un organisme
 */
export async function envoyerEmailAffectation(dum: any, organisme: any) {
  const subject = `[SCI] Affectation DUM ${dum.numeroDUM}`;
  const message = `
📋 **Nouvelle affectation de DUM**

**Numéro DUM:** ${dum.numeroDUM}
**Importateur:** ${dum.importateurNom}
**ICE:** ${dum.importateurICE || 'N/A'}
**Email:** ${dum.importateurEmail || 'N/A'}

**Marchandise:** ${dum.descriptionMarchandise}
**Pays d'origine:** ${dum.paysOrigine}
**Valeur:** ${dum.valeurMarchandise} ${dum.devise}

**Organisme affecté:** ${organisme.nom} (${organisme.code})
**Domaine:** ${organisme.domaine}

La DUM a été affectée à votre organisme pour contrôle selon le scénario d'affectation automatique.

---
*Système de Contrôle à l'Importation - Royaume du Maroc*
  `.trim();

  // Envoyer la notification au propriétaire du système
  await notifyOwner({
    title: subject,
    content: message,
  });

  // Note: Pour envoyer des emails réels aux importateurs, il faudrait :
  // 1. Intégrer un service d'envoi d'emails (SendGrid, AWS SES, etc.)
  // 2. Configurer les templates d'emails
  // 3. Gérer les préférences de notification des utilisateurs
  
  return { success: true };
}

/**
 * Envoie un email de notification lors du résultat d'un contrôle
 */
export async function envoyerEmailResultatControle(dum: any, typeControle: string, resultat: string, observations?: string) {
  const resultatEmoji = resultat === 'conforme' ? '✅' : resultat === 'non_conforme' ? '❌' : '⚠️';
  const subject = `[SCI] Résultat ${typeControle} - DUM ${dum.numeroDUM}`;
  
  const message = `
${resultatEmoji} **Résultat de ${typeControle}**

**Numéro DUM:** ${dum.numeroDUM}
**Importateur:** ${dum.importateurNom}
**Email:** ${dum.importateurEmail || 'N/A'}

**Marchandise:** ${dum.descriptionMarchandise}

**Type de contrôle:** ${typeControle}
**Résultat:** ${resultat.toUpperCase()}

${observations ? `**Observations:**\n${observations}` : ''}

${resultat === 'conforme' 
  ? '✅ Votre marchandise est conforme aux normes. Vous pouvez procéder à la mainlevée.' 
  : resultat === 'non_conforme'
  ? '❌ Des non-conformités ont été détectées. Une mise en conformité est requise.'
  : '⚠️ Le contrôle nécessite des vérifications supplémentaires.'}

---
*Système de Contrôle à l'Importation - Royaume du Maroc*
  `.trim();

  await notifyOwner({
    title: subject,
    content: message,
  });

  return { success: true };
}

/**
 * Envoie un email de notification lors d'une mise en conformité requise
 */
export async function envoyerEmailMiseEnConformite(dum: any, miseEnConformite: any) {
  const subject = `[SCI] Mise en conformité requise - DUM ${dum.numeroDUM}`;
  
  const graviteEmoji = miseEnConformite.gravite === 'critique' ? '🔴' : miseEnConformite.gravite === 'majeure' ? '🟠' : '🟡';
  
  const message = `
⚠️ **Mise en conformité requise**

**Numéro DUM:** ${dum.numeroDUM}
**Importateur:** ${dum.importateurNom}
**Email:** ${dum.importateurEmail || 'N/A'}

**Marchandise:** ${dum.descriptionMarchandise}

${graviteEmoji} **Gravité:** ${miseEnConformite.gravite.toUpperCase()}
**Type de non-conformité:** ${miseEnConformite.typeNonConformite}

**Description:**
${miseEnConformite.descriptionNonConformite}

**Actions correctives requises:**
${miseEnConformite.actionsCorrectives}

**Délai de mise en conformité:** ${miseEnConformite.delaiConformite ? new Date(miseEnConformite.delaiConformite).toLocaleDateString('fr-FR') : 'À définir'}

⚠️ **Important:** Vous devez corriger ces non-conformités dans les délais impartis pour obtenir la mainlevée de votre marchandise.

---
*Système de Contrôle à l'Importation - Royaume du Maroc*
  `.trim();

  await notifyOwner({
    title: subject,
    content: message,
  });

  return { success: true };
}

/**
 * Envoie un email de notification lors de la validation d'une mise en conformité
 */
export async function envoyerEmailValidationConformite(dum: any, miseEnConformite: any) {
  const subject = `[SCI] Validation de conformité - DUM ${dum.numeroDUM}`;
  
  const message = `
✅ **Mise en conformité validée**

**Numéro DUM:** ${dum.numeroDUM}
**Importateur:** ${dum.importateurNom}
**Email:** ${dum.importateurEmail || 'N/A'}

**Marchandise:** ${dum.descriptionMarchandise}

**Type de non-conformité corrigée:** ${miseEnConformite.typeNonConformite}

**Date de vérification:** ${miseEnConformite.dateVerification ? new Date(miseEnConformite.dateVerification).toLocaleDateString('fr-FR') : 'N/A'}

${miseEnConformite.observationsVerification ? `**Observations:**\n${miseEnConformite.observationsVerification}` : ''}

✅ **Félicitations !** Les actions correctives ont été validées. Votre marchandise est maintenant conforme et vous pouvez procéder à la mainlevée.

---
*Système de Contrôle à l'Importation - Royaume du Maroc*
  `.trim();

  await notifyOwner({
    title: subject,
    content: message,
  });

  return { success: true };
}
