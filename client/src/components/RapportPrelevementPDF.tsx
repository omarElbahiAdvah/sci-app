import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { FileText, Download, Printer, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface Echantillon {
  id: number;
  numeroEchantillon: string;
  typeAnalyse: string;
  statut: string;
  resultat?: string;
  laboratoireNom?: string;
  datePrelevement?: string;
  dateResultat?: string;
  observations?: string;
}

interface DUMInfo {
  numeroDUM: string;
  importateurNom: string;
  importateurICE?: string;
  descriptionMarchandise: string;
  paysOrigine?: string;
  valeurDeclaree?: number;
  dateReception: string;
}

interface ControleurInfo {
  nom: string;
  matricule: string;
  grade?: string;
  organisme?: string;
}

interface RapportPrelevementPDFProps {
  dum: DUMInfo;
  echantillons: Echantillon[];
  controleur?: ControleurInfo;
}

export function RapportPrelevementPDF({ dum, echantillons, controleur }: RapportPrelevementPDFProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const generatePDF = async () => {
    setIsGenerating(true);
    try {
      // Créer le contenu HTML du rapport
      const htmlContent = generateReportHTML(dum, echantillons, controleur);
      
      // Ouvrir dans une nouvelle fenêtre pour impression
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(htmlContent);
        printWindow.document.close();
        printWindow.focus();
        
        // Attendre que le contenu soit chargé puis imprimer
        setTimeout(() => {
          printWindow.print();
        }, 500);
      }
      
      toast.success("Rapport généré avec succès");
    } catch (error) {
      toast.error("Erreur lors de la génération du rapport");
      console.error(error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePreview = () => {
    setShowPreview(true);
  };

  return (
    <>
      <div className="flex gap-2">
        <Button variant="outline" onClick={handlePreview}>
          <FileText className="h-4 w-4 mr-2" />
          Aperçu
        </Button>
        <Button onClick={generatePDF} disabled={isGenerating}>
          {isGenerating ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Printer className="h-4 w-4 mr-2" />
          )}
          Imprimer PDF
        </Button>
      </div>

      {/* Dialog d'aperçu */}
      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Aperçu du Rapport de Prélèvement</DialogTitle>
            <DialogDescription>
              Rapport officiel pour la DUM {dum.numeroDUM}
            </DialogDescription>
          </DialogHeader>
          
          <div 
            className="bg-white text-black p-8 border rounded-lg"
            dangerouslySetInnerHTML={{ __html: generateReportContent(dum, echantillons, controleur) }}
          />
          
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setShowPreview(false)}>
              Fermer
            </Button>
            <Button onClick={generatePDF} disabled={isGenerating}>
              {isGenerating ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Download className="h-4 w-4 mr-2" />
              )}
              Télécharger PDF
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

function generateReportContent(dum: DUMInfo, echantillons: Echantillon[], controleur?: ControleurInfo): string {
  const dateGeneration = new Date().toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const echantillonsHTML = echantillons.map((e, index) => `
    <tr style="border-bottom: 1px solid #e5e7eb;">
      <td style="padding: 12px; text-align: center;">${index + 1}</td>
      <td style="padding: 12px; font-weight: 600;">${e.numeroEchantillon}</td>
      <td style="padding: 12px;">${e.typeAnalyse}</td>
      <td style="padding: 12px;">${e.laboratoireNom || 'Non affecté'}</td>
      <td style="padding: 12px;">${e.datePrelevement ? new Date(e.datePrelevement).toLocaleDateString('fr-FR') : '-'}</td>
      <td style="padding: 12px; text-align: center;">
        <span style="
          padding: 4px 12px;
          border-radius: 9999px;
          font-size: 12px;
          font-weight: 600;
          ${e.resultat === 'conforme' 
            ? 'background-color: #dcfce7; color: #166534;' 
            : e.resultat === 'non_conforme'
            ? 'background-color: #fee2e2; color: #991b1b;'
            : 'background-color: #fef3c7; color: #92400e;'
          }
        ">
          ${e.resultat === 'conforme' ? 'CONFORME' : e.resultat === 'non_conforme' ? 'NON CONFORME' : 'EN COURS'}
        </span>
      </td>
    </tr>
    ${e.observations ? `
    <tr style="background-color: #f9fafb;">
      <td colspan="6" style="padding: 8px 12px; font-size: 13px; color: #6b7280;">
        <strong>Observations:</strong> ${e.observations}
      </td>
    </tr>
    ` : ''}
  `).join('');

  // Calculer les statistiques
  const totalEchantillons = echantillons.length;
  const conformes = echantillons.filter(e => e.resultat === 'conforme').length;
  const nonConformes = echantillons.filter(e => e.resultat === 'non_conforme').length;
  const enCours = echantillons.filter(e => !e.resultat).length;

  return `
    <div style="font-family: 'Times New Roman', serif;">
      <!-- En-tête officiel -->
      <div style="text-align: center; margin-bottom: 30px; border-bottom: 3px double #1e3a5f; padding-bottom: 20px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;">
          <div style="text-align: left;">
            <div style="font-size: 12px; color: #666;">المملكة المغربية</div>
            <div style="font-size: 11px; color: #666;">وزارة الصناعة والتجارة</div>
          </div>
          <div style="text-align: center;">
            <div style="font-size: 24px; font-weight: bold; color: #1e3a5f;">🏛️</div>
          </div>
          <div style="text-align: right;">
            <div style="font-size: 12px; color: #666;">Royaume du Maroc</div>
            <div style="font-size: 11px; color: #666;">Ministère de l'Industrie et du Commerce</div>
          </div>
        </div>
        <h1 style="font-size: 22px; font-weight: bold; color: #1e3a5f; margin: 15px 0;">
          RAPPORT DE PRÉLÈVEMENT ET D'ANALYSE
        </h1>
        <div style="font-size: 14px; color: #666;">
          Système de Contrôle à l'Importation (SCI)
        </div>
      </div>

      <!-- Informations de la DUM -->
      <div style="margin-bottom: 25px; padding: 20px; background-color: #f8fafc; border-radius: 8px; border: 1px solid #e2e8f0;">
        <h2 style="font-size: 16px; font-weight: bold; color: #1e3a5f; margin-bottom: 15px; border-bottom: 2px solid #1e3a5f; padding-bottom: 8px;">
          📋 INFORMATIONS DE LA DÉCLARATION
        </h2>
        <table style="width: 100%; font-size: 14px;">
          <tr>
            <td style="padding: 8px 0; width: 30%; color: #64748b;">Numéro DUM:</td>
            <td style="padding: 8px 0; font-weight: 600;">${dum.numeroDUM}</td>
            <td style="padding: 8px 0; width: 30%; color: #64748b;">Date de réception:</td>
            <td style="padding: 8px 0; font-weight: 600;">${new Date(dum.dateReception).toLocaleDateString('fr-FR')}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #64748b;">Importateur:</td>
            <td style="padding: 8px 0; font-weight: 600;">${dum.importateurNom}</td>
            <td style="padding: 8px 0; color: #64748b;">ICE:</td>
            <td style="padding: 8px 0; font-weight: 600;">${dum.importateurICE || 'N/A'}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #64748b;">Marchandise:</td>
            <td colspan="3" style="padding: 8px 0; font-weight: 600;">${dum.descriptionMarchandise}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #64748b;">Pays d'origine:</td>
            <td style="padding: 8px 0; font-weight: 600;">${dum.paysOrigine || 'N/A'}</td>
            <td style="padding: 8px 0; color: #64748b;">Valeur déclarée:</td>
            <td style="padding: 8px 0; font-weight: 600;">${dum.valeurDeclaree ? dum.valeurDeclaree.toLocaleString('fr-FR') + ' MAD' : 'N/A'}</td>
          </tr>
        </table>
      </div>

      ${controleur ? `
      <!-- Informations du contrôleur -->
      <div style="margin-bottom: 25px; padding: 20px; background-color: #eff6ff; border-radius: 8px; border: 1px solid #bfdbfe;">
        <h2 style="font-size: 16px; font-weight: bold; color: #1e3a5f; margin-bottom: 15px; border-bottom: 2px solid #1e3a5f; padding-bottom: 8px;">
          👤 CONTRÔLEUR ASSIGNÉ
        </h2>
        <table style="width: 100%; font-size: 14px;">
          <tr>
            <td style="padding: 8px 0; width: 30%; color: #64748b;">Nom:</td>
            <td style="padding: 8px 0; font-weight: 600;">${controleur.nom}</td>
            <td style="padding: 8px 0; width: 30%; color: #64748b;">Matricule:</td>
            <td style="padding: 8px 0; font-weight: 600;">${controleur.matricule}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #64748b;">Grade:</td>
            <td style="padding: 8px 0; font-weight: 600;">${controleur.grade || 'N/A'}</td>
            <td style="padding: 8px 0; color: #64748b;">Organisme:</td>
            <td style="padding: 8px 0; font-weight: 600;">${controleur.organisme || 'N/A'}</td>
          </tr>
        </table>
      </div>
      ` : ''}

      <!-- Statistiques -->
      <div style="margin-bottom: 25px; display: flex; gap: 15px;">
        <div style="flex: 1; padding: 15px; background-color: #f0fdf4; border-radius: 8px; text-align: center; border: 1px solid #bbf7d0;">
          <div style="font-size: 28px; font-weight: bold; color: #166534;">${conformes}</div>
          <div style="font-size: 12px; color: #166534;">Conformes</div>
        </div>
        <div style="flex: 1; padding: 15px; background-color: #fef2f2; border-radius: 8px; text-align: center; border: 1px solid #fecaca;">
          <div style="font-size: 28px; font-weight: bold; color: #991b1b;">${nonConformes}</div>
          <div style="font-size: 12px; color: #991b1b;">Non conformes</div>
        </div>
        <div style="flex: 1; padding: 15px; background-color: #fffbeb; border-radius: 8px; text-align: center; border: 1px solid #fde68a;">
          <div style="font-size: 28px; font-weight: bold; color: #92400e;">${enCours}</div>
          <div style="font-size: 12px; color: #92400e;">En cours</div>
        </div>
        <div style="flex: 1; padding: 15px; background-color: #f1f5f9; border-radius: 8px; text-align: center; border: 1px solid #cbd5e1;">
          <div style="font-size: 28px; font-weight: bold; color: #475569;">${totalEchantillons}</div>
          <div style="font-size: 12px; color: #475569;">Total</div>
        </div>
      </div>

      <!-- Tableau des échantillons -->
      <div style="margin-bottom: 25px;">
        <h2 style="font-size: 16px; font-weight: bold; color: #1e3a5f; margin-bottom: 15px; border-bottom: 2px solid #1e3a5f; padding-bottom: 8px;">
          🔬 DÉTAIL DES ÉCHANTILLONS
        </h2>
        <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
          <thead>
            <tr style="background-color: #1e3a5f; color: white;">
              <th style="padding: 12px; text-align: center; width: 5%;">#</th>
              <th style="padding: 12px; text-align: left;">N° Échantillon</th>
              <th style="padding: 12px; text-align: left;">Type d'analyse</th>
              <th style="padding: 12px; text-align: left;">Laboratoire</th>
              <th style="padding: 12px; text-align: left;">Date prélèvement</th>
              <th style="padding: 12px; text-align: center;">Résultat</th>
            </tr>
          </thead>
          <tbody>
            ${echantillonsHTML}
          </tbody>
        </table>
      </div>

      <!-- Conclusion -->
      <div style="margin-bottom: 25px; padding: 20px; background-color: ${nonConformes > 0 ? '#fef2f2' : '#f0fdf4'}; border-radius: 8px; border: 2px solid ${nonConformes > 0 ? '#fecaca' : '#bbf7d0'};">
        <h2 style="font-size: 16px; font-weight: bold; color: ${nonConformes > 0 ? '#991b1b' : '#166534'}; margin-bottom: 10px;">
          📊 CONCLUSION
        </h2>
        <p style="font-size: 14px; color: #374151; margin: 0;">
          ${nonConformes > 0 
            ? `Sur ${totalEchantillons} échantillon(s) analysé(s), ${nonConformes} présente(nt) des non-conformités. Des mesures correctives sont requises avant la mise en libre pratique de la marchandise.`
            : enCours > 0
            ? `Sur ${totalEchantillons} échantillon(s), ${conformes} est/sont conforme(s) et ${enCours} est/sont en cours d'analyse.`
            : `Tous les échantillons analysés (${totalEchantillons}) sont conformes aux normes en vigueur. La marchandise peut être mise en libre pratique.`
          }
        </p>
      </div>

      <!-- Pied de page -->
      <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e7eb; font-size: 11px; color: #6b7280;">
        <div style="display: flex; justify-content: space-between;">
          <div>
            <strong>Document généré le:</strong> ${dateGeneration}
          </div>
          <div>
            <strong>Réf:</strong> RPT-${dum.numeroDUM}-${Date.now().toString(36).toUpperCase()}
          </div>
        </div>
        <div style="text-align: center; margin-top: 15px;">
          <em>Ce document est généré automatiquement par le Système de Contrôle à l'Importation (SCI)</em>
        </div>
      </div>
    </div>
  `;
}

function generateReportHTML(dum: DUMInfo, echantillons: Echantillon[], controleur?: ControleurInfo): string {
  return `
    <!DOCTYPE html>
    <html lang="fr">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Rapport de Prélèvement - ${dum.numeroDUM}</title>
      <style>
        @media print {
          body { margin: 0; padding: 20px; }
          @page { margin: 15mm; }
        }
        body {
          font-family: 'Times New Roman', serif;
          line-height: 1.5;
          color: #1f2937;
          background: white;
          padding: 40px;
        }
      </style>
    </head>
    <body>
      ${generateReportContent(dum, echantillons, controleur)}
    </body>
    </html>
  `;
}

export default RapportPrelevementPDF;
