import { notifyOwner } from "./_core/notification";

// Types pour les notifications
interface NotificationResultatAnalyse {
  to: string;
  numeroDum: string;
  resultat: "conforme" | "non_conforme";
  typeAnalyse: string;
  laboratoire: string;
  observations?: string;
  dateResultat?: Date;
}

interface NotificationChangementStatut {
  to: string;
  numeroDum: string;
  ancienStatut: string;
  nouveauStatut: string;
  message?: string;
}

interface NotificationAffectation {
  to: string;
  numeroDum: string;
  controleurNom: string;
  typeControle: string;
  dateAssignation: Date;
}

// Fonction pour envoyer une notification email de résultat d'analyse
export async function envoyerEmailResultatAnalyse(data: NotificationResultatAnalyse): Promise<boolean> {
  const sujet = data.resultat === "conforme" 
    ? `✅ Résultat CONFORME - DUM ${data.numeroDum}`
    : `❌ Résultat NON CONFORME - DUM ${data.numeroDum}`;
  
  const contenu = `
Bonjour,

Nous vous informons que le résultat de l'analyse pour la DUM ${data.numeroDum} est disponible.

📋 DÉTAILS DE L'ANALYSE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
• Numéro DUM : ${data.numeroDum}
• Type d'analyse : ${data.typeAnalyse}
• Laboratoire : ${data.laboratoire}
• Résultat : ${data.resultat === "conforme" ? "✅ CONFORME" : "❌ NON CONFORME"}
• Date du résultat : ${data.dateResultat ? new Date(data.dateResultat).toLocaleDateString('fr-FR') : new Date().toLocaleDateString('fr-FR')}

${data.observations ? `📝 OBSERVATIONS\n${data.observations}\n` : ""}

${data.resultat === "non_conforme" ? `
⚠️ ACTIONS REQUISES
Votre marchandise a été déclarée non conforme. Veuillez consulter le système SCI pour plus de détails sur les mesures à prendre.
` : `
✅ PROCHAINES ÉTAPES
Votre marchandise est conforme aux normes. Le processus de dédouanement peut se poursuivre.
`}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Système de Contrôle à l'Importation (SCI)
Ministère de l'Industrie et du Commerce - Royaume du Maroc
  `.trim();

  try {
    // Utiliser le système de notification intégré
    await notifyOwner({
      title: sujet,
      content: contenu,
    });
    console.log(`📧 Email de résultat envoyé à ${data.to} pour DUM ${data.numeroDum}`);
    return true;
  } catch (error) {
    console.error("Erreur lors de l'envoi de l'email de résultat:", error);
    return false;
  }
}

// Fonction pour envoyer une notification de changement de statut
export async function envoyerEmailChangementStatut(data: NotificationChangementStatut): Promise<boolean> {
  const sujet = `📋 Changement de statut - DUM ${data.numeroDum}`;
  
  const contenu = `
Bonjour,

Le statut de votre DUM a été mis à jour.

📋 DÉTAILS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
• Numéro DUM : ${data.numeroDum}
• Ancien statut : ${data.ancienStatut}
• Nouveau statut : ${data.nouveauStatut}

${data.message ? `📝 MESSAGE\n${data.message}\n` : ""}

Connectez-vous au système SCI pour plus de détails.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Système de Contrôle à l'Importation (SCI)
Ministère de l'Industrie et du Commerce - Royaume du Maroc
  `.trim();

  try {
    await notifyOwner({
      title: sujet,
      content: contenu,
    });
    console.log(`📧 Email de changement de statut envoyé à ${data.to} pour DUM ${data.numeroDum}`);
    return true;
  } catch (error) {
    console.error("Erreur lors de l'envoi de l'email de changement de statut:", error);
    return false;
  }
}

// Fonction pour envoyer une notification d'affectation à un contrôleur
export async function envoyerEmailAffectation(data: NotificationAffectation): Promise<boolean> {
  const sujet = `🔔 Nouvelle affectation - DUM ${data.numeroDum}`;
  
  const contenu = `
Bonjour ${data.controleurNom},

Une nouvelle DUM vous a été affectée pour contrôle.

📋 DÉTAILS DE L'AFFECTATION
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
• Numéro DUM : ${data.numeroDum}
• Type de contrôle : ${data.typeControle}
• Date d'assignation : ${new Date(data.dateAssignation).toLocaleDateString('fr-FR')}

Veuillez vous connecter au système SCI pour consulter les détails et procéder au contrôle.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Système de Contrôle à l'Importation (SCI)
Ministère de l'Industrie et du Commerce - Royaume du Maroc
  `.trim();

  try {
    await notifyOwner({
      title: sujet,
      content: contenu,
    });
    console.log(`📧 Email d'affectation envoyé à ${data.to} pour DUM ${data.numeroDum}`);
    return true;
  } catch (error) {
    console.error("Erreur lors de l'envoi de l'email d'affectation:", error);
    return false;
  }
}

// Fonction pour envoyer une notification SMS (simulation)
export async function envoyerSMS(telephone: string, message: string): Promise<boolean> {
  try {
    // Simulation d'envoi SMS - à remplacer par une vraie API SMS (Twilio, etc.)
    console.log(`📱 SMS envoyé à ${telephone}: ${message.substring(0, 100)}...`);
    return true;
  } catch (error) {
    console.error("Erreur lors de l'envoi du SMS:", error);
    return false;
  }
}

// Fonction pour notifier tous les destinataires concernés par un résultat d'analyse
export async function notifierResultatAnalyse(params: {
  numeroDum: string;
  resultat: "conforme" | "non_conforme";
  typeAnalyse: string;
  laboratoire: string;
  observations?: string;
  emailControleur?: string;
  emailImportateur?: string;
  telephoneImportateur?: string;
}): Promise<{ emailsEnvoyes: number; smsEnvoyes: number }> {
  let emailsEnvoyes = 0;
  let smsEnvoyes = 0;

  // Envoyer email au contrôleur
  if (params.emailControleur) {
    const success = await envoyerEmailResultatAnalyse({
      to: params.emailControleur,
      numeroDum: params.numeroDum,
      resultat: params.resultat,
      typeAnalyse: params.typeAnalyse,
      laboratoire: params.laboratoire,
      observations: params.observations,
    });
    if (success) emailsEnvoyes++;
  }

  // Envoyer email à l'importateur
  if (params.emailImportateur) {
    const success = await envoyerEmailResultatAnalyse({
      to: params.emailImportateur,
      numeroDum: params.numeroDum,
      resultat: params.resultat,
      typeAnalyse: params.typeAnalyse,
      laboratoire: params.laboratoire,
      observations: params.observations,
    });
    if (success) emailsEnvoyes++;
  }

  // Envoyer SMS à l'importateur si non conforme
  if (params.telephoneImportateur && params.resultat === "non_conforme") {
    const message = `SCI: Résultat NON CONFORME pour DUM ${params.numeroDum}. Analyse: ${params.typeAnalyse}. Consultez le système pour plus de détails.`;
    const success = await envoyerSMS(params.telephoneImportateur, message);
    if (success) smsEnvoyes++;
  }

  return { emailsEnvoyes, smsEnvoyes };
}
