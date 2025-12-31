import { jsPDF } from "jspdf";
import QRCode from "qrcode";

interface DUMData {
  numeroDUM: string;
  importateurNom: string;
  importateurICE?: string;
  descriptionMarchandise: string;
  codeSH: string;
  paysOrigine: string;
  valeurDouaniere?: number;
  poids?: number;
  unite?: string;
  statut: string;
  dateReception: Date;
  organisme?: {
    nom: string;
    code: string;
  };
  controles?: {
    type: string;
    resultat: string;
    date: Date;
    controleur?: string;
  }[];
}

export async function generateCertificatConformite(dum: DUMData): Promise<void> {
  const doc = new jsPDF();
  
  // En-tête officiel
  doc.setFillColor(41, 128, 185);
  doc.rect(0, 0, 210, 40, "F");
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.setFont("helvetica", "bold");
  doc.text("CERTIFICAT DE CONFORMITÉ", 105, 20, { align: "center" });
  
  doc.setFontSize(12);
  doc.setFont("helvetica", "normal");
  doc.text("Système de Contrôle à l'Importation (SCI)", 105, 30, { align: "center" });
  
  // Numéro de certificat et date
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(10);
  const certNumber = `CERT-${dum.numeroDUM}-${new Date().getTime()}`;
  doc.text(`Certificat N°: ${certNumber}`, 20, 50);
  doc.text(`Date d'émission: ${new Date().toLocaleDateString("fr-FR")}`, 20, 56);
  
  // QR Code
  try {
    const qrDataUrl = await QRCode.toDataURL(certNumber, { width: 80 });
    doc.addImage(qrDataUrl, "PNG", 160, 45, 30, 30);
  } catch (error) {
    console.error("Erreur génération QR code:", error);
  }
  
  // Ligne de séparation
  doc.setDrawColor(41, 128, 185);
  doc.setLineWidth(0.5);
  doc.line(20, 80, 190, 80);
  
  // Informations DUM
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("DÉCLARATION UNIQUE DE MARCHANDISES", 20, 90);
  
  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  let y = 100;
  
  doc.text(`Numéro DUM: ${dum.numeroDUM}`, 20, y);
  y += 7;
  doc.text(`Date de réception: ${new Date(dum.dateReception).toLocaleDateString("fr-FR")}`, 20, y);
  y += 10;
  
  // Informations importateur
  doc.setFont("helvetica", "bold");
  doc.text("IMPORTATEUR", 20, y);
  y += 7;
  doc.setFont("helvetica", "normal");
  doc.text(`Nom: ${dum.importateurNom}`, 20, y);
  y += 6;
  if (dum.importateurICE) {
    doc.text(`ICE: ${dum.importateurICE}`, 20, y);
    y += 10;
  } else {
    y += 4;
  }
  
  // Informations marchandise
  doc.setFont("helvetica", "bold");
  doc.text("MARCHANDISE", 20, y);
  y += 7;
  doc.setFont("helvetica", "normal");
  doc.text(`Description: ${dum.descriptionMarchandise}`, 20, y);
  y += 6;
  doc.text(`Code SH: ${dum.codeSH}`, 20, y);
  y += 6;
  doc.text(`Pays d'origine: ${dum.paysOrigine}`, 20, y);
  y += 6;
  if (dum.valeurDouaniere) {
    doc.text(`Valeur douanière: ${dum.valeurDouaniere.toLocaleString("fr-FR")} MAD`, 20, y);
    y += 6;
  }
  if (dum.poids) {
    doc.text(`Poids: ${dum.poids} ${dum.unite || "kg"}`, 20, y);
    y += 10;
  } else {
    y += 4;
  }
  
  // Organisme de contrôle
  if (dum.organisme) {
    doc.setFont("helvetica", "bold");
    doc.text("ORGANISME DE CONTRÔLE", 20, y);
    y += 7;
    doc.setFont("helvetica", "normal");
    doc.text(`${dum.organisme.nom} (${dum.organisme.code})`, 20, y);
    y += 10;
  }
  
  // Résultats des contrôles
  if (dum.controles && dum.controles.length > 0) {
    doc.setFont("helvetica", "bold");
    doc.text("RÉSULTATS DES CONTRÔLES", 20, y);
    y += 7;
    doc.setFont("helvetica", "normal");
    
    dum.controles.forEach((controle) => {
      doc.text(`• ${controle.type}: ${controle.resultat}`, 25, y);
      y += 6;
      if (controle.controleur) {
        doc.setFontSize(9);
        doc.text(`  Contrôleur: ${controle.controleur} - ${new Date(controle.date).toLocaleDateString("fr-FR")}`, 25, y);
        doc.setFontSize(11);
        y += 6;
      }
    });
    y += 4;
  }
  
  // Décision finale
  doc.setFillColor(46, 204, 113);
  doc.rect(20, y, 170, 20, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("MARCHANDISE CONFORME", 105, y + 13, { align: "center" });
  
  // Pied de page
  y = 270;
  doc.setTextColor(100, 100, 100);
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.text("Ce certificat atteste de la conformité de la marchandise aux normes en vigueur.", 105, y, { align: "center" });
  doc.text("Document généré électroniquement - Valide sans signature physique", 105, y + 5, { align: "center" });
  doc.text(`Système de Contrôle à l'Importation (SCI) - ${new Date().getFullYear()}`, 105, y + 10, { align: "center" });
  
  // Télécharger le PDF
  doc.save(`Certificat_Conformite_${dum.numeroDUM}.pdf`);
}

export async function generateRapportControle(dum: DUMData): Promise<void> {
  const doc = new jsPDF();
  
  // En-tête
  doc.setFillColor(52, 73, 94);
  doc.rect(0, 0, 210, 35, "F");
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont("helvetica", "bold");
  doc.text("RAPPORT DE CONTRÔLE", 105, 18, { align: "center" });
  
  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  doc.text("Système de Contrôle à l'Importation", 105, 27, { align: "center" });
  
  // Informations générales
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(10);
  const rapportNumber = `RPT-${dum.numeroDUM}-${new Date().getTime()}`;
  doc.text(`Rapport N°: ${rapportNumber}`, 20, 45);
  doc.text(`Date: ${new Date().toLocaleDateString("fr-FR")}`, 20, 51);
  
  // QR Code
  try {
    const qrDataUrl = await QRCode.toDataURL(rapportNumber, { width: 70 });
    doc.addImage(qrDataUrl, "PNG", 165, 40, 25, 25);
  } catch (error) {
    console.error("Erreur génération QR code:", error);
  }
  
  // Ligne de séparation
  doc.setDrawColor(52, 73, 94);
  doc.line(20, 70, 190, 70);
  
  // Contenu du rapport
  let y = 80;
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("1. IDENTIFICATION DE LA DÉCLARATION", 20, y);
  y += 8;
  
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(`DUM N°: ${dum.numeroDUM}`, 25, y);
  y += 6;
  doc.text(`Importateur: ${dum.importateurNom}`, 25, y);
  y += 6;
  doc.text(`Marchandise: ${dum.descriptionMarchandise}`, 25, y);
  y += 6;
  doc.text(`Code SH: ${dum.codeSH}`, 25, y);
  y += 12;
  
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("2. ORGANISME DE CONTRÔLE", 20, y);
  y += 8;
  
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  if (dum.organisme) {
    doc.text(`Organisme: ${dum.organisme.nom}`, 25, y);
    y += 6;
    doc.text(`Code: ${dum.organisme.code}`, 25, y);
    y += 12;
  } else {
    doc.text("Non affecté", 25, y);
    y += 12;
  }
  
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("3. CONTRÔLES EFFECTUÉS", 20, y);
  y += 8;
  
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  if (dum.controles && dum.controles.length > 0) {
    dum.controles.forEach((controle, index) => {
      doc.setFont("helvetica", "bold");
      doc.text(`${index + 1}. ${controle.type}`, 25, y);
      y += 6;
      doc.setFont("helvetica", "normal");
      doc.text(`Résultat: ${controle.resultat}`, 30, y);
      y += 6;
      doc.text(`Date: ${new Date(controle.date).toLocaleDateString("fr-FR")}`, 30, y);
      y += 6;
      if (controle.controleur) {
        doc.text(`Contrôleur: ${controle.controleur}`, 30, y);
        y += 8;
      } else {
        y += 2;
      }
    });
  } else {
    doc.text("Aucun contrôle effectué", 25, y);
    y += 12;
  }
  
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("4. DÉCISION FINALE", 20, y);
  y += 8;
  
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  const statutColor = dum.statut === "conforme" ? [46, 204, 113] : [231, 76, 60];
  doc.setTextColor(statutColor[0], statutColor[1], statutColor[2]);
  doc.setFont("helvetica", "bold");
  doc.text(`Statut: ${dum.statut.toUpperCase()}`, 25, y);
  
  // Pied de page
  doc.setTextColor(100, 100, 100);
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  const footerY = 280;
  doc.text("Document officiel généré par le Système de Contrôle à l'Importation", 105, footerY, { align: "center" });
  doc.text(`© ${new Date().getFullYear()} - Tous droits réservés`, 105, footerY + 5, { align: "center" });
  
  // Télécharger
  doc.save(`Rapport_Controle_${dum.numeroDUM}.pdf`);
}
