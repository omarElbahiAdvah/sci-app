import { useRoute } from "wouter";
import React from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { 
  ArrowLeft, 
  FileText, 
  Building2, 
  MapPin, 
  Calendar, 
  DollarSign, 
  Weight,
  CheckCircle,
  Clock,
  AlertCircle,
  XCircle,
  Download,
  Package,
  History,
  Printer
} from "lucide-react";
import { Link } from "wouter";
import ImportateurLayout from "@/components/ImportateurLayout";
import { toast } from "sonner";

const statusConfig: Record<string, { label: string; color: string; bgColor: string; icon: any; description: string }> = {
  en_attente: { 
    label: "En attente", 
    color: "text-yellow-700", 
    bgColor: "bg-yellow-100", 
    icon: Clock,
    description: "Votre déclaration est en attente d'affectation à un organisme de contrôle."
  },
  affectee: { 
    label: "Affectée", 
    color: "text-blue-700", 
    bgColor: "bg-blue-100", 
    icon: Clock,
    description: "Votre déclaration a été affectée à un organisme de contrôle."
  },
  controle_documentaire: { 
    label: "Contrôle documentaire", 
    color: "text-purple-700", 
    bgColor: "bg-purple-100", 
    icon: FileText,
    description: "Les documents de votre déclaration sont en cours de vérification."
  },
  controle_physique: { 
    label: "Contrôle physique", 
    color: "text-indigo-700", 
    bgColor: "bg-indigo-100", 
    icon: Package,
    description: "Une inspection physique de la marchandise est en cours."
  },
  controle_analyse: { 
    label: "Analyse en cours", 
    color: "text-pink-700", 
    bgColor: "bg-pink-100", 
    icon: FileText,
    description: "Des échantillons sont en cours d'analyse en laboratoire."
  },
  mise_en_conformite: { 
    label: "Mise en conformité", 
    color: "text-orange-700", 
    bgColor: "bg-orange-100", 
    icon: AlertCircle,
    description: "Des non-conformités ont été détectées. Veuillez prendre les mesures correctives nécessaires."
  },
  conforme: { 
    label: "Conforme", 
    color: "text-green-700", 
    bgColor: "bg-green-100", 
    icon: CheckCircle,
    description: "Votre déclaration est conforme. Vous pouvez procéder à l'enlèvement de la marchandise."
  },
  non_conforme: { 
    label: "Non conforme", 
    color: "text-red-700", 
    bgColor: "bg-red-100", 
    icon: XCircle,
    description: "Votre déclaration n'est pas conforme aux réglementations en vigueur."
  },
  enlevement_conditionne: { 
    label: "Enlèvement conditionné", 
    color: "text-amber-700", 
    bgColor: "bg-amber-100", 
    icon: AlertCircle,
    description: "L'enlèvement est autorisé sous conditions. Veuillez respecter les conditions spécifiées."
  },
};

export default function PortailDUMDetail() {
  const [, params] = useRoute("/portail/dum/:id");
  const dumId = params?.id ? parseInt(params.id) : 0;

  const { data: dum, isLoading } = trpc.dums.getById.useQuery({ id: dumId });
  const { data: historique } = trpc.dums.historique.useQuery({ dumId });
  const { data: organismes } = trpc.organismes.list.useQuery();

  const organisme = dum?.organismeId ? organismes?.find(o => o.id === dum.organismeId) : null;

  const dumHistorique = historique?.sort((a: any, b: any) => 
    new Date(b.dateAction).getTime() - new Date(a.dateAction).getTime()
  );

  const handleDownloadPDF = () => {
    toast.success("Téléchargement en cours", {
      description: "Le certificat sera téléchargé dans quelques instants."
    });
    // Simuler le téléchargement
    setTimeout(() => {
      toast.success("Téléchargement terminé", {
        description: "Le certificat a été téléchargé avec succès."
      });
    }, 2000);
  };

  if (isLoading) {
    return (
      <ImportateurLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <Clock className="h-12 w-12 animate-spin mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">Chargement...</p>
          </div>
        </div>
      </ImportateurLayout>
    );
  }

  if (!dum) {
    return (
      <ImportateurLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <XCircle className="h-12 w-12 mx-auto mb-4 text-destructive" />
            <p className="text-xl font-semibold mb-2">DUM non trouvée</p>
            <Link href="/portail/mes-dum">
              <Button variant="outline">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Retour à mes DUM
              </Button>
            </Link>
          </div>
        </div>
      </ImportateurLayout>
    );
  }

  const status = statusConfig[dum.statut] || statusConfig.en_attente;
  const StatusIcon = status.icon;

  return (
    <ImportateurLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link href="/portail/mes-dum">
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Retour
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold">{dum.numeroDUM}</h1>
              <p className="text-muted-foreground">Détails de votre déclaration</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {dum.statut === 'conforme' && (
              <Button onClick={handleDownloadPDF}>
                <Download className="h-4 w-4 mr-2" />
                Télécharger le certificat
              </Button>
            )}
            <Button variant="outline" onClick={() => window.print()}>
              <Printer className="h-4 w-4 mr-2" />
              Imprimer
            </Button>
          </div>
        </div>

        {/* Status banner */}
        <Card className={`${status.bgColor} border-none`}>
          <CardContent className="p-4">
            <div className="flex items-start gap-4">
              <div className={`h-12 w-12 rounded-full bg-white flex items-center justify-center flex-shrink-0`}>
                <StatusIcon className={`h-6 w-6 ${status.color}`} />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h3 className={`font-semibold ${status.color}`}>{status.label}</h3>
                </div>
                <p className={`text-sm ${status.color} opacity-80`}>{status.description}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Informations principales */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Informations générales</CardTitle>
                <CardDescription>Détails de la déclaration d'importation</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                      <Building2 className="h-4 w-4" />
                      Importateur
                    </div>
                    <div className="font-semibold">{dum.importateurNom}</div>
                    <div className="text-sm text-muted-foreground">ICE: {dum.importateurICE || 'N/A'}</div>
                  </div>
                  <div className="p-4 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                      <Package className="h-4 w-4" />
                      Marchandise
                    </div>
                    <div className="font-semibold">{dum.descriptionMarchandise}</div>
                    <div className="text-sm text-muted-foreground">Code SH: {dum.codeSH}</div>
                  </div>
                </div>

                <Separator />

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                      <MapPin className="h-4 w-4" />
                      Origine
                    </div>
                    <div className="font-semibold">{dum.paysOrigine}</div>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                      <Calendar className="h-4 w-4" />
                      Date réception
                    </div>
                    <div className="font-semibold">
                      {new Date(dum.dateReception).toLocaleDateString('fr-FR')}
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                      <DollarSign className="h-4 w-4" />
                      Valeur
                    </div>
                    <div className="font-semibold">
                      {(dum as any).valeurDeclaree?.toLocaleString('fr-FR') || 'N/A'} MAD
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                      <Weight className="h-4 w-4" />
                      Poids
                    </div>
                    <div className="font-semibold">{(dum as any).poidsBrut || (dum as any).quantite || 'N/A'} kg</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Timeline */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <History className="h-5 w-5" />
                  Suivi de votre déclaration
                </CardTitle>
                <CardDescription>Historique des étapes de traitement</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="relative">
                  <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-border" />
                  
                  <div className="space-y-6">
                    {dumHistorique && dumHistorique.length > 0 ? (
                      dumHistorique.map((action: any, index: number) => {
                        const actionStatus = statusConfig[action.nouveauStatut] || statusConfig.en_attente;
                        const ActionIcon = actionStatus.icon;
                        
                        return (
                          <div key={action.id} className="relative flex gap-4">
                            <div className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full ${actionStatus.bgColor}`}>
                              <ActionIcon className={`h-4 w-4 ${actionStatus.color}`} />
                            </div>
                            
                            <div className="flex-1 pb-2">
                              <div className="flex items-start justify-between mb-1">
                                <div>
                                  <div className="font-semibold">{action.action}</div>
                                  <div className="text-sm text-muted-foreground">
                                    {actionStatus.label}
                                  </div>
                                </div>
                                <div className="text-right text-sm text-muted-foreground">
                                  <div>
                                    {new Date(action.dateAction).toLocaleDateString('fr-FR')}
                                  </div>
                                  <div className="text-xs">
                                    {new Date(action.dateAction).toLocaleTimeString('fr-FR', {
                                      hour: '2-digit',
                                      minute: '2-digit'
                                    })}
                                  </div>
                                </div>
                              </div>
                              {action.details && (
                                <div className="text-sm text-muted-foreground mt-1 bg-muted/50 p-2 rounded">
                                  {action.details}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="text-center py-8 text-muted-foreground">
                        <History className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p>Aucun historique disponible</p>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Organisme */}
            {organisme && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Organisme de contrôle</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <Building2 className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <div className="font-medium">{organisme.nom}</div>
                      <div className="text-sm text-muted-foreground">{organisme.code}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Documents disponibles */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Documents disponibles</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {dum.statut === 'conforme' ? (
                  <>
                    <Button variant="outline" className="w-full justify-start" onClick={handleDownloadPDF}>
                      <Download className="h-4 w-4 mr-2" />
                      Certificat de conformité
                    </Button>
                    <Button variant="outline" className="w-full justify-start" onClick={handleDownloadPDF}>
                      <Download className="h-4 w-4 mr-2" />
                      Rapport de contrôle
                    </Button>
                  </>
                ) : (
                  <div className="text-center py-4 text-muted-foreground">
                    <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">Les documents seront disponibles une fois le contrôle terminé</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Aide */}
            <Card className="bg-blue-50 border-blue-200">
              <CardContent className="p-4">
                <h4 className="font-medium text-blue-900 mb-2">Besoin d'aide ?</h4>
                <p className="text-sm text-blue-700 mb-3">
                  Si vous avez des questions concernant votre déclaration, contactez notre service client.
                </p>
                <Button variant="outline" size="sm" className="w-full border-blue-300 text-blue-700 hover:bg-blue-100">
                  Contacter le support
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </ImportateurLayout>
  );
}
