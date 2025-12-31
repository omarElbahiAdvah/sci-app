import { jsPDF } from "jspdf";
import QRCode from "qrcode";

/**
 * Génère un rapport PDF pour un contrôle documentaire
 */
export async function generateControleDocumentairePDF(controle: any, dum: any) {
  const doc = new jsPDF();
  
  // En-tête officiel
  doc.setFillColor(41, 128, 185);
  doc.rect(0, 0, 210, 40, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.text("Royaume du Maroc", 105, 15, { align: "center" });
  doc.setFontSize(16);
  doc.text("Système de Contrôle à l'Importation", 105, 25, { align: "center" });
  doc.setFontSize(12);
  doc.text("RAPPORT DE CONTRÔLE DOCUMENTAIRE", 105, 35, { align: "center" });
  
  // QR Code de vérification
  const qrCodeData = `SCI-DOC-${controle.id}-${Date.now()}`;
  const qrCodeDataURL = await QRCode.toDataURL(qrCodeData, { width: 80 });
  doc.addImage(qrCodeDataURL, 'PNG', 170, 45, 30, 30);
  
  // Informations du contrôle
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(10);
  let y = 50;
  
  doc.setFont('helvetica', 'bold');
  doc.text("Informations générales", 20, y);
  y += 7;
  
  doc.setFont('helvetica', 'normal');
  doc.text(`Numéro de contrôle : ${controle.id}`, 20, y);
  y += 6;
  doc.text(`Date de début : ${new Date(controle.dateDebut).toLocaleDateString('fr-FR')}`, 20, y);
  y += 6;
  if (controle.dateFin) {
    doc.text(`Date de fin : ${new Date(controle.dateFin).toLocaleDateString('fr-FR')}`, 20, y);
    y += 6;
  }
  doc.text(`Statut : ${controle.statut}`, 20, y);
  y += 10;
  
  // Informations DUM
  doc.setFont('helvetica', 'bold');
  doc.text("Déclaration Unique de Marchandise (DUM)", 20, y);
  y += 7;
  
  doc.setFont('helvetica', 'normal');
  doc.text(`Numéro DUM : ${dum.numeroDUM}`, 20, y);
  y += 6;
  doc.text(`Importateur : ${dum.importateurNom}`, 20, y);
  y += 6;
  doc.text(`ICE : ${dum.importateurICE || 'N/A'}`, 20, y);
  y += 6;
  const descLines = doc.splitTextToSize(dum.descriptionMarchandise || 'N/A', 170);
  doc.text(descLines, 20, y);
  y += (descLines.length - 1) * 6;
  y += 6;
  doc.text(`Pays d'origine : ${dum.paysOrigine}`, 20, y);
  y += 10;
  
  // Vérifications effectuées
  doc.setFont('helvetica', 'bold');
  doc.text("Vérifications effectuées", 20, y);
  y += 7;
  
  doc.setFont('helvetica', 'normal');
  doc.text(`☐ Certificat d'origine : ${controle.certificatOrigine ? '✓ Vérifié' : '✗ Non vérifié'}`, 20, y);
  y += 6;
  doc.text(`☐ Facture commerciale : ${controle.factureCommerciale ? '✓ Vérifié' : '✗ Non vérifié'}`, 20, y);
  y += 6;
  doc.text(`☐ Liste de colisage : ${controle.listeColisage ? '✓ Vérifié' : '✗ Non vérifié'}`, 20, y);
  y += 6;
  doc.text(`☐ Certificat de conformité : ${controle.certificatConformite ? '✓ Vérifié' : '✗ Non vérifié'}`, 20, y);
  y += 10;
  
  // Résultat
  if (controle.resultat) {
    doc.setFont('helvetica', 'bold');
    doc.text("Résultat du contrôle", 20, y);
    y += 7;
    
    doc.setFont('helvetica', 'normal');
    const resultatColor: [number, number, number] = controle.resultat === 'conforme' ? [34, 197, 94] : [239, 68, 68];
    doc.setTextColor(resultatColor[0], resultatColor[1], resultatColor[2]);
    doc.text(`Résultat : ${controle.resultat.toUpperCase()}`, 20, y);
    doc.setTextColor(0, 0, 0);
    y += 10;
  }
  
  // Observations
  if (controle.observations) {
    doc.setFont('helvetica', 'bold');
    doc.text("Observations", 20, y);
    y += 7;
    
    doc.setFont('helvetica', 'normal');
    const lines = doc.splitTextToSize(controle.observations, 170);
    doc.text(lines, 20, y);
    y += lines.length * 6 + 10;
  }
  
  // Pied de page
  const pageHeight = doc.internal.pageSize.height;
  doc.setFontSize(8);
  doc.setTextColor(128, 128, 128);
  doc.text(`Généré le ${new Date().toLocaleString('fr-FR')}`, 20, pageHeight - 10);
  doc.text(`Code de vérification : ${qrCodeData}`, 105, pageHeight - 10, { align: "center" });
  
  return doc.output('arraybuffer');
}

/**
 * Génère un rapport PDF pour un contrôle physique
 */
export async function generateControlePhysiquePDF(controle: any, dum: any) {
  const doc = new jsPDF();
  
  // En-tête officiel
  doc.setFillColor(142, 68, 173);
  doc.rect(0, 0, 210, 40, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.text("Royaume du Maroc", 105, 15, { align: "center" });
  doc.setFontSize(16);
  doc.text("Système de Contrôle à l'Importation", 105, 25, { align: "center" });
  doc.setFontSize(12);
  doc.text("RAPPORT DE CONTRÔLE PHYSIQUE", 105, 35, { align: "center" });
  
  // QR Code
  const qrCodeData = `SCI-PHYS-${controle.id}-${Date.now()}`;
  const qrCodeDataURL = await QRCode.toDataURL(qrCodeData, { width: 80 });
  doc.addImage(qrCodeDataURL, 'PNG', 170, 45, 30, 30);
  
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(10);
  let y = 50;
  
  // Informations générales
  doc.setFont('helvetica', 'bold');
  doc.text("Informations générales", 20, y);
  y += 7;
  
  doc.setFont('helvetica', 'normal');
  doc.text(`Numéro de contrôle : ${controle.id}`, 20, y);
  y += 6;
  doc.text(`Date planifiée : ${new Date(controle.datePlanifiee).toLocaleDateString('fr-FR')}`, 20, y);
  y += 6;
  if (controle.dateRealisation) {
    doc.text(`Date de réalisation : ${new Date(controle.dateRealisation).toLocaleDateString('fr-FR')}`, 20, y);
    y += 6;
  }
  doc.text(`Lieu de visite : ${controle.lieuVisite}`, 20, y);
  y += 6;
  doc.text(`Statut : ${controle.statut}`, 20, y);
  y += 10;
  
  // Informations DUM
  doc.setFont('helvetica', 'bold');
  doc.text("Déclaration Unique de Marchandise (DUM)", 20, y);
  y += 7;
  
  doc.setFont('helvetica', 'normal');
  doc.text(`Numéro DUM : ${dum.numeroDUM}`, 20, y);
  y += 6;
  doc.text(`Importateur : ${dum.importateurNom}`, 20, y);
  y += 6;
  const descLines = doc.splitTextToSize(dum.descriptionMarchandise || 'N/A', 170);
  doc.text(descLines, 20, y);
  y += (descLines.length - 1) * 6;
  y += 10;
  
  // Prélèvement d'échantillons
  doc.setFont('helvetica', 'bold');
  doc.text("Prélèvement d'échantillons", 20, y);
  y += 7;
  
  doc.setFont('helvetica', 'normal');
  doc.text(`Échantillons prélevés : ${controle.echantillonsPrelevement ? 'Oui' : 'Non'}`, 20, y);
  y += 6;
  if (controle.echantillonsPrelevement) {
    doc.text(`Nombre d'échantillons : ${controle.nombreEchantillons || 'N/A'}`, 20, y);
    y += 6;
    if (controle.typeEchantillons) {
      doc.text(`Type d'échantillons : ${controle.typeEchantillons}`, 20, y);
      y += 6;
    }
  }
  y += 4;
  
  // Résultat
  if (controle.resultat) {
    doc.setFont('helvetica', 'bold');
    doc.text("Résultat du contrôle", 20, y);
    y += 7;
    
    doc.setFont('helvetica', 'normal');
    const resultatColor: [number, number, number] = controle.resultat === 'conforme' ? [34, 197, 94] : [239, 68, 68];
    doc.setTextColor(resultatColor[0], resultatColor[1], resultatColor[2]);
    doc.text(`Résultat : ${controle.resultat.toUpperCase()}`, 20, y);
    doc.setTextColor(0, 0, 0);
    y += 10;
  }
  
  // Observations
  if (controle.observations) {
    doc.setFont('helvetica', 'bold');
    doc.text("Observations", 20, y);
    y += 7;
    
    doc.setFont('helvetica', 'normal');
    const lines = doc.splitTextToSize(controle.observations, 170);
    doc.text(lines, 20, y);
  }
  
  // Pied de page
  const pageHeight = doc.internal.pageSize.height;
  doc.setFontSize(8);
  doc.setTextColor(128, 128, 128);
  doc.text(`Généré le ${new Date().toLocaleString('fr-FR')}`, 20, pageHeight - 10);
  doc.text(`Code de vérification : ${qrCodeData}`, 105, pageHeight - 10, { align: "center" });
  
  return doc.output('arraybuffer');
}

/**
 * Génère un rapport PDF pour une analyse en laboratoire
 */
export async function generateControleAnalysePDF(controle: any, dum: any) {
  const doc = new jsPDF();
  
  // En-tête officiel
  doc.setFillColor(236, 72, 153);
  doc.rect(0, 0, 210, 40, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.text("Royaume du Maroc", 105, 15, { align: "center" });
  doc.setFontSize(16);
  doc.text("Système de Contrôle à l'Importation", 105, 25, { align: "center" });
  doc.setFontSize(12);
  doc.text("RAPPORT D'ANALYSE EN LABORATOIRE", 105, 35, { align: "center" });
  
  // QR Code
  const qrCodeData = `SCI-ANAL-${controle.id}-${Date.now()}`;
  const qrCodeDataURL = await QRCode.toDataURL(qrCodeData, { width: 80 });
  doc.addImage(qrCodeDataURL, 'PNG', 170, 45, 30, 30);
  
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(10);
  let y = 50;
  
  // Informations générales
  doc.setFont('helvetica', 'bold');
  doc.text("Informations générales", 20, y);
  y += 7;
  
  doc.setFont('helvetica', 'normal');
  doc.text(`Numéro d'analyse : ${controle.id}`, 20, y);
  y += 6;
  doc.text(`Date de réception : ${new Date(controle.dateReception).toLocaleDateString('fr-FR')}`, 20, y);
  y += 6;
  if (controle.dateResultat) {
    doc.text(`Date de résultat : ${new Date(controle.dateResultat).toLocaleDateString('fr-FR')}`, 20, y);
    y += 6;
  }
  doc.text(`Laboratoire : ${controle.laboratoire || 'N/A'}`, 20, y);
  y += 6;
  doc.text(`Statut : ${controle.statut}`, 20, y);
  y += 10;
  
  // Informations DUM
  doc.setFont('helvetica', 'bold');
  doc.text("Déclaration Unique de Marchandise (DUM)", 20, y);
  y += 7;
  
  doc.setFont('helvetica', 'normal');
  doc.text(`Numéro DUM : ${dum.numeroDUM}`, 20, y);
  y += 6;
  doc.text(`Importateur : ${dum.importateurNom}`, 20, y);
  y += 6;
  const descLines = doc.splitTextToSize(dum.descriptionMarchandise || 'N/A', 170);
  doc.text(descLines, 20, y);
  y += (descLines.length - 1) * 6;
  y += 10;
  
  // Échantillons
  doc.setFont('helvetica', 'bold');
  doc.text("Échantillons analysés", 20, y);
  y += 7;
  
  doc.setFont('helvetica', 'normal');
  doc.text(`Nombre d'échantillons : ${controle.nombreEchantillons || 'N/A'}`, 20, y);
  y += 6;
  if (controle.typeEchantillons) {
    doc.text(`Type d'échantillons : ${controle.typeEchantillons}`, 20, y);
    y += 6;
  }
  if (controle.parametresAnalyses) {
    doc.text(`Paramètres analysés : ${controle.parametresAnalyses}`, 20, y);
    y += 6;
  }
  y += 4;
  
  // Résultat
  if (controle.resultat) {
    doc.setFont('helvetica', 'bold');
    doc.text("Résultat de l'analyse", 20, y);
    y += 7;
    
    doc.setFont('helvetica', 'normal');
    const resultatColor: [number, number, number] = controle.resultat === 'conforme' ? [34, 197, 94] : [239, 68, 68];
    doc.setTextColor(resultatColor[0], resultatColor[1], resultatColor[2]);
    doc.text(`Résultat : ${controle.resultat.toUpperCase()}`, 20, y);
    doc.setTextColor(0, 0, 0);
    y += 10;
  }
  
  // Observations
  if (controle.observations) {
    doc.setFont('helvetica', 'bold');
    doc.text("Observations", 20, y);
    y += 7;
    
    doc.setFont('helvetica', 'normal');
    const lines = doc.splitTextToSize(controle.observations, 170);
    doc.text(lines, 20, y);
  }
  
  // Pied de page
  const pageHeight = doc.internal.pageSize.height;
  doc.setFontSize(8);
  doc.setTextColor(128, 128, 128);
  doc.text(`Généré le ${new Date().toLocaleString('fr-FR')}`, 20, pageHeight - 10);
  doc.text(`Code de vérification : ${qrCodeData}`, 105, pageHeight - 10, { align: "center" });
  
  return doc.output('arraybuffer');
}
