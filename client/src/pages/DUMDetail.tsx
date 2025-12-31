import { useRoute } from "wouter";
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
  CheckCircle2,
  Clock,
  AlertCircle,
  XCircle,
  Shield,
  RefreshCw,
  User,
  History,
  ExternalLink,
  MessageSquare,
  Edit,
  Flag,
  RotateCcw,
  Send,
  Plus,
  Trash2
} from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { toast as showToast } from "sonner";
import { Link } from "wouter";
import { generateCertificatConformite, generateRapportControle } from "@/lib/pdfGenerator";

const statusConfig = {
  en_attente: { label: "En attente", color: "bg-yellow-500", icon: Clock },
  affectee: { label: "Affectée", color: "bg-blue-500", icon: Clock },
  controle_documentaire: { label: "Contrôle documentaire", color: "bg-purple-500", icon: FileText },
  controle_physique: { label: "Contrôle physique", color: "bg-indigo-500", icon: Building2 },
  controle_analyse: { label: "Contrôle analyse", color: "bg-pink-500", icon: FileText },
  mise_en_conformite: { label: "Mise en conformité", color: "bg-orange-500", icon: AlertCircle },
  conforme: { label: "Conforme", color: "bg-green-500", icon: CheckCircle2 },
  non_conforme: { label: "Non conforme", color: "bg-red-500", icon: XCircle },
  enlevement_conditionne: { label: "Enlèvement conditionné", color: "bg-amber-500", icon: AlertCircle },
};

export default function DUMDetail() {
  const [, params] = useRoute("/dum/:id");
  const dumId = params?.id ? parseInt(params.id) : 0;

  const { data: dum, isLoading, refetch } = trpc.dums.getById.useQuery({ id: dumId });
  const { data: historique, refetch: refetchHistorique } = trpc.dums.historique.useQuery({ dumId });
  const { data: organismes } = trpc.organismes.list.useQuery();
  const [riskEvaluation, setRiskEvaluation] = useState<any>(null);
  
  // États pour les dialogues d'action
  const [showCommentDialog, setShowCommentDialog] = useState(false);
  const [showAssignDialog, setShowAssignDialog] = useState(false);
  const [showPriorityDialog, setShowPriorityDialog] = useState(false);
  const [showCloseDialog, setShowCloseDialog] = useState(false);
  const [showReopenDialog, setShowReopenDialog] = useState(false);
  const [showExtraControlDialog, setShowExtraControlDialog] = useState(false);
  
  // États pour les formulaires
  const [commentaire, setCommentaire] = useState("");
  const [selectedOrganisme, setSelectedOrganisme] = useState<string>("");
  const [selectedPriority, setSelectedPriority] = useState<string>("");
  const [closeReason, setCloseReason] = useState("");
  const [reopenReason, setReopenReason] = useState("");
  const [extraControlType, setExtraControlType] = useState<string>("");
  const [extraControlReason, setExtraControlReason] = useState("");

  
  const declencherControleMutation = trpc.dums.declencherControle.useMutation({
    onSuccess: (data) => {
      showToast.success("Contrôle déclenché", {
        description: `Transition automatique vers: ${data.nouveauStatut}`,
      });
      window.location.reload();
    },
    onError: (error) => {
      showToast.error("Erreur", {
        description: error.message,
      });
    },
  });
  
  const traiterControleMutation = trpc.dums.traiterControle.useMutation({
    onSuccess: () => {
      showToast.success("Contrôle traité", {
        description: "Le résultat du contrôle a été enregistré",
      });
      window.location.reload();
    },
    onError: (error) => {
      showToast.error("Erreur", {
        description: error.message,
      });
    },
  });
  
  // Mutation pour ajouter un commentaire
  const addCommentMutation = trpc.dums.addComment.useMutation({
    onSuccess: () => {
      showToast.success("Commentaire ajouté");
      setShowCommentDialog(false);
      setCommentaire("");
      refetchHistorique();
    },
    onError: (error) => {
      showToast.error("Erreur", { description: error.message });
    },
  });

  // Mutation pour assigner manuellement
  const assignManualMutation = trpc.dums.assignManual.useMutation({
    onSuccess: () => {
      showToast.success("DUM assignée avec succès");
      setShowAssignDialog(false);
      setSelectedOrganisme("");
      refetch();
      refetchHistorique();
    },
    onError: (error) => {
      showToast.error("Erreur", { description: error.message });
    },
  });

  // Mutation pour changer la priorité
  const changePriorityMutation = trpc.dums.changePriority.useMutation({
    onSuccess: () => {
      showToast.success("Priorité modifiée");
      setShowPriorityDialog(false);
      setSelectedPriority("");
      refetch();
      refetchHistorique();
    },
    onError: (error) => {
      showToast.error("Erreur", { description: error.message });
    },
  });

  // Mutation pour clôturer un dossier
  const closeDossierMutation = trpc.dums.closeDossier.useMutation({
    onSuccess: () => {
      showToast.success("Dossier clôturé");
      setShowCloseDialog(false);
      setCloseReason("");
      refetch();
      refetchHistorique();
    },
    onError: (error) => {
      showToast.error("Erreur", { description: error.message });
    },
  });

  // Mutation pour réouvrir un dossier
  const reopenDossierMutation = trpc.dums.reopenDossier.useMutation({
    onSuccess: () => {
      showToast.success("Dossier réouvert");
      setShowReopenDialog(false);
      setReopenReason("");
      refetch();
      refetchHistorique();
    },
    onError: (error: any) => {
      showToast.error("Erreur", { description: error.message });
    },
  });

  // Mutation pour demander un contrôle supplémentaire
  const requestExtraControlMutation = trpc.dums.requestExtraControl.useMutation({
    onSuccess: () => {
      showToast.success("Contrôle supplémentaire demandé");
      setShowExtraControlDialog(false);
      setExtraControlType("");
      setExtraControlReason("");
      refetch();
      refetchHistorique();
    },
    onError: (error: any) => {
      showToast.error("Erreur", { description: error.message });
    },
  });

  const evaluerRisqueMutation = trpc.dums.evaluerRisque.useMutation({
    onSuccess: (data) => {
      setRiskEvaluation(data);
      showToast.success("Évaluation terminée", {
        description: `Score de risque: ${data.scoreTotal} - ${data.justification}`,
      });
    },
    onError: (error) => {
      showToast.error("Erreur", {
        description: error.message,
      });
    },
  });

  const dumHistorique = historique?.sort((a: any, b: any) => 
    new Date(b.dateAction).getTime() - new Date(a.dateAction).getTime()
  );

  const organisme = dum?.organismeId ? organismes?.find(o => o.id === dum.organismeId) : null;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Clock className="h-12 w-12 animate-spin mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground">Chargement...</p>
        </div>
      </div>
    );
  }

  if (!dum) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <XCircle className="h-12 w-12 mx-auto mb-4 text-destructive" />
          <p className="text-xl font-semibold mb-2">DUM non trouvée</p>
          <Link href="/">
            <Button variant="outline">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour au tableau de bord
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const statusInfo = statusConfig[dum.statut as keyof typeof statusConfig];
  const StatusIcon = statusInfo.icon;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold">{dum.numeroDUM}</h1>
            <p className="text-muted-foreground">Détails de la déclaration</p>
          </div>
        </div>
        <Badge className={`${statusInfo.color} text-white`}>
          <StatusIcon className="h-4 w-4 mr-2" />
          {statusInfo.label}
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Informations principales */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Informations générales</CardTitle>
              <CardDescription>Détails de la déclaration d'importation</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                    <Building2 className="h-4 w-4" />
                    Importateur
                  </div>
                  <div className="font-semibold">{dum.importateurNom}</div>
                  <div className="text-sm text-muted-foreground">ICE: {dum.importateurICE || 'N/A'}</div>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                    <FileText className="h-4 w-4" />
                    Marchandise
                  </div>
                  <div className="font-semibold">{dum.descriptionMarchandise}</div>
                  <div className="text-sm text-muted-foreground">Code SH: {dum.codeSH}</div>
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-2 gap-4">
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
                    Date de réception
                  </div>
                  <div className="font-semibold">
                    {new Date(dum.dateReception).toLocaleDateString('fr-FR', {
                      day: '2-digit',
                      month: 'long',
                      year: 'numeric'
                    })}
                  </div>
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                    <DollarSign className="h-4 w-4" />
                    Valeur douanière
                  </div>
                  <div className="font-semibold text-lg">
                    {Number(dum.valeurDouaniere).toLocaleString('fr-FR')} MAD
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                    <Weight className="h-4 w-4" />
                    Poids
                  </div>
                  <div className="font-semibold text-lg">
                    {dum.poids ? Number(dum.poids).toLocaleString('fr-FR') : 'N/A'} {dum.unite || 'kg'}
                  </div>
                </div>
              </div>

              {dum.scoreRisque && (
                <>
                  <Separator />
                  <div>
                    <div className="text-sm text-muted-foreground mb-2">Score de risque</div>
                    <div className="flex items-center gap-3">
                      <div className="flex-1 bg-secondary rounded-full h-3 overflow-hidden">
                        <div 
                          className={`h-full ${
                            dum.scoreRisque >= 70 ? 'bg-red-500' : 
                            dum.scoreRisque >= 40 ? 'bg-orange-500' : 
                            'bg-green-500'
                          }`}
                          style={{ width: `${dum.scoreRisque}%` }}
                        />
                      </div>
                      <span className="font-bold text-lg">{dum.scoreRisque}</span>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Timeline améliorée */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <History className="h-5 w-5" />
                  Timeline du workflow
                </CardTitle>
                <CardDescription>Progression de la déclaration à travers les étapes de contrôle</CardDescription>
              </div>
              <Link href={`/historique?dum=${dumId}`}>
                <Button variant="outline" size="sm">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Historique complet
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              <div className="relative">
                {/* Ligne verticale */}
                <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-border" />
                
                <div className="space-y-6">
                  {dumHistorique && dumHistorique.length > 0 ? (
                    dumHistorique.map((action: any, index: number) => {
                      const actionStatusInfo = statusConfig[action.nouveauStatut as keyof typeof statusConfig];
                      const ActionIcon = actionStatusInfo?.icon || Clock;
                      
                      return (
                        <div key={action.id} className="relative flex gap-4">
                          {/* Point sur la timeline */}
                          <div className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full ${actionStatusInfo?.color || 'bg-gray-500'} text-white shadow-md`}>
                            <ActionIcon className="h-4 w-4" />
                          </div>
                          
                          {/* Contenu */}
                          <div className="flex-1 pb-6">
                            <div className="flex items-start justify-between mb-1">
                              <div>
                                <div className="font-semibold">{action.action}</div>
                                <div className="text-sm text-muted-foreground">
                                  {actionStatusInfo?.label || action.nouveauStatut}
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="text-sm font-medium">
                                  {new Date(action.dateAction).toLocaleDateString('fr-FR', {
                                    day: '2-digit',
                                    month: 'short',
                                    year: 'numeric'
                                  })}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  {new Date(action.dateAction).toLocaleTimeString('fr-FR', {
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })}
                                </div>
                              </div>
                            </div>
                            {action.details && (
                              <div className="text-sm text-muted-foreground mt-2 bg-secondary/50 p-3 rounded-lg border">
                                {action.details}
                              </div>
                            )}
                            {action.acteurId && (
                              <div className="flex items-center gap-1 text-xs text-muted-foreground mt-2">
                                <User className="h-3 w-3" />
                                <span>Utilisateur #{action.acteurId}</span>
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
                      <p className="text-sm mt-1">Les actions sur cette DUM apparaîtront ici</p>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Organisme affecté */}
          {organisme && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Organisme de contrôle</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <div className="font-semibold text-lg">{organisme.nom}</div>
                    <div className="text-sm text-muted-foreground">{organisme.code}</div>
                  </div>
                  {organisme.telephone && (
                    <div className="text-sm">
                      <span className="text-muted-foreground">Tél:</span> {organisme.telephone}
                    </div>
                  )}
                  {organisme.email && (
                    <div className="text-sm">
                      <span className="text-muted-foreground">Email:</span> {organisme.email}
                    </div>
                  )}
                  {organisme.adresse && (
                    <div className="text-sm">
                      <span className="text-muted-foreground">Adresse:</span> {organisme.adresse}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Informations complémentaires */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Informations complémentaires</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <div className="text-sm text-muted-foreground">Bureau de douane</div>
                <div className="font-semibold">{dum.bureauDouane}</div>
              </div>
              <Separator />
              <div>
                <div className="text-sm text-muted-foreground">Lieu de stockage</div>
                <div className="font-semibold">{dum.lieuStockage}</div>
              </div>
              <Separator />
              <div>
                <div className="text-sm text-muted-foreground">Créée le</div>
                <div className="font-semibold">
                  {new Date(dum.createdAt).toLocaleDateString('fr-FR')}
                </div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Dernière mise à jour</div>
                <div className="font-semibold">
                  {new Date(dum.updatedAt).toLocaleDateString('fr-FR')}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Évaluation du risque */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Évaluation du risque
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button 
                className="w-full" 
                onClick={() => evaluerRisqueMutation.mutate({ dumId })}
                disabled={evaluerRisqueMutation.isPending}
              >
                {evaluerRisqueMutation.isPending ? (
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Shield className="h-4 w-4 mr-2" />
                )}
                Évaluer le risque
              </Button>
              
              {riskEvaluation && (
                <div className="space-y-3 pt-3 border-t">
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Score total</div>
                    <div className="text-2xl font-bold">{riskEvaluation.scoreTotal}</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Niveau de risque</div>
                    <Badge variant={
                      riskEvaluation.niveauRisque === 'eleve' ? 'destructive' :
                      riskEvaluation.niveauRisque === 'moyen' ? 'default' :
                      'secondary'
                    }>
                      {riskEvaluation.niveauRisque.toUpperCase()}
                    </Badge>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Décision</div>
                    <div className="text-sm font-semibold">{riskEvaluation.decision.replace(/_/g, ' ')}</div>
                  </div>
                  <Separator />
                  <div>
                    <div className="text-sm font-semibold mb-2">Règles évaluées</div>
                    <div className="space-y-2">
                      {riskEvaluation.evaluations.map((evaluation: any, idx: number) => (
                        <div key={idx} className="text-xs">
                          <div className="flex items-center justify-between">
                            <span className="font-medium">{evaluation.regle}</span>
                            <span className="text-muted-foreground">{evaluation.score} pts</span>
                          </div>
                          <div className="text-muted-foreground">{evaluation.details}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Workflow automatisé */}
          {dum.statut === 'affectee' && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Workflow automatisé</CardTitle>
                <CardDescription>Déclencher automatiquement le contrôle approprié</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button 
                  className="w-full" 
                  onClick={() => declencherControleMutation.mutate({ dumId })}
                  disabled={declencherControleMutation.isPending}
                >
                  {declencherControleMutation.isPending ? (
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4 mr-2" />
                  )}
                  Déclencher le contrôle automatique
                </Button>
                <p className="text-xs text-muted-foreground">
                  Le type de contrôle sera déterminé automatiquement selon le score de risque
                </p>
              </CardContent>
            </Card>
          )}
          
          {/* Actions de contrôle */}
          {(dum.statut === 'controle_documentaire' || dum.statut === 'controle_physique' || dum.statut === 'controle_analyse') && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Résultat du contrôle</CardTitle>
                <CardDescription>Enregistrer le résultat et passer à l'étape suivante</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button 
                  className="w-full" 
                  variant="default"
                  onClick={() => {
                    const typeControle = dum.statut === 'controle_documentaire' ? 'documentaire' :
                                       dum.statut === 'controle_physique' ? 'physique' : 'analyse';
                    traiterControleMutation.mutate({
                      dumId,
                      typeControle,
                      resultat: 'conforme',
                      details: 'Contrôle conforme',
                    });
                  }}
                  disabled={traiterControleMutation.isPending}
                >
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  Marquer comme CONFORME
                </Button>
                <Button 
                  className="w-full" 
                  variant="destructive"
                  onClick={() => {
                    const typeControle = dum.statut === 'controle_documentaire' ? 'documentaire' :
                                       dum.statut === 'controle_physique' ? 'physique' : 'analyse';
                    traiterControleMutation.mutate({
                      dumId,
                      typeControle,
                      resultat: 'non_conforme',
                      details: 'Contrôle non conforme',
                    });
                  }}
                  disabled={traiterControleMutation.isPending}
                >
                  <XCircle className="h-4 w-4 mr-2" />
                  Marquer comme NON CONFORME
                </Button>
                {dum.statut === 'controle_physique' && (
                  <Button 
                    className="w-full" 
                    variant="outline"
                    onClick={() => {
                      traiterControleMutation.mutate({
                        dumId,
                        typeControle: 'physique',
                        resultat: 'echantillon_preleve',
                        details: 'Échantillon prélevé pour analyse en laboratoire',
                      });
                    }}
                    disabled={traiterControleMutation.isPending}
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    Échantillon prélevé → Analyse
                  </Button>
                )}
              </CardContent>
            </Card>
          )}

          {/* Actions rapides */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Documents officiels</CardTitle>
              <CardDescription>Générer les certificats et rapports PDF</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button 
                className="w-full" 
                variant="default"
                onClick={() => {
                  generateCertificatConformite({
                    numeroDUM: dum.numeroDUM,
                    importateurNom: dum.importateurNom,
                    importateurICE: dum.importateurICE || undefined,
                    descriptionMarchandise: dum.descriptionMarchandise,
                    codeSH: dum.codeSH,
                    paysOrigine: dum.paysOrigine,
                    valeurDouaniere: Number(dum.valeurDouaniere),
                    poids: dum.poids ? Number(dum.poids) : undefined,
                    unite: dum.unite || undefined,
                    statut: dum.statut,
                    dateReception: new Date(dum.dateReception),
                    organisme: organisme ? { nom: organisme.nom, code: organisme.code } : undefined,
                  });
                  showToast.success("Certificat généré", {
                    description: "Le certificat de conformité a été téléchargé"
                  });
                }}
                disabled={dum.statut !== 'conforme'}
              >
                <CheckCircle2 className="h-4 w-4 mr-2" />
                Certificat de conformité
              </Button>
              <Button 
                className="w-full" 
                variant="outline"
                onClick={() => {
                  generateRapportControle({
                    numeroDUM: dum.numeroDUM,
                    importateurNom: dum.importateurNom,
                    importateurICE: dum.importateurICE || undefined,
                    descriptionMarchandise: dum.descriptionMarchandise,
                    codeSH: dum.codeSH,
                    paysOrigine: dum.paysOrigine,
                    valeurDouaniere: Number(dum.valeurDouaniere),
                    poids: dum.poids ? Number(dum.poids) : undefined,
                    unite: dum.unite || undefined,
                    statut: dum.statut,
                    dateReception: new Date(dum.dateReception),
                    organisme: organisme ? { nom: organisme.nom, code: organisme.code } : undefined,
                  });
                  showToast.success("Rapport généré", {
                    description: "Le rapport de contrôle a été téléchargé"
                  });
                }}
              >
                <FileText className="h-4 w-4 mr-2" />
                Rapport de contrôle
              </Button>
              {dum.statut !== 'conforme' && (
                <p className="text-xs text-muted-foreground mt-2">
                  Le certificat de conformité n'est disponible que pour les DUM conformes.
                </p>
              )}
            </CardContent>
          </Card>

          {/* Actions Agent SCI */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Actions Agent</CardTitle>
              <CardDescription>Gérer le dossier</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {/* Ajouter un commentaire */}
              <Dialog open={showCommentDialog} onOpenChange={setShowCommentDialog}>
                <DialogTrigger asChild>
                  <Button className="w-full" variant="outline">
                    <MessageSquare className="h-4 w-4 mr-2" />
                    Ajouter un commentaire
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Ajouter un commentaire</DialogTitle>
                    <DialogDescription>
                      Ce commentaire sera ajouté à l'historique de la DUM.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="commentaire">Commentaire</Label>
                      <Textarea
                        id="commentaire"
                        placeholder="Saisissez votre commentaire..."
                        value={commentaire}
                        onChange={(e) => setCommentaire(e.target.value)}
                        rows={4}
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setShowCommentDialog(false)}>Annuler</Button>
                    <Button 
                      onClick={() => addCommentMutation.mutate({ dumId, commentaire })}
                      disabled={!commentaire.trim() || addCommentMutation.isPending}
                    >
                      {addCommentMutation.isPending ? "Envoi..." : "Ajouter"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              {/* Assigner manuellement */}
              <Dialog open={showAssignDialog} onOpenChange={setShowAssignDialog}>
                <DialogTrigger asChild>
                  <Button className="w-full" variant="outline">
                    <Building2 className="h-4 w-4 mr-2" />
                    Assigner à un organisme
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Assignation manuelle</DialogTitle>
                    <DialogDescription>
                      Sélectionnez l'organisme de contrôle à qui assigner cette DUM.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label>Organisme</Label>
                      <Select value={selectedOrganisme} onValueChange={setSelectedOrganisme}>
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionner un organisme" />
                        </SelectTrigger>
                        <SelectContent>
                          {organismes?.filter(o => o.actif).map((org) => (
                            <SelectItem key={org.id} value={org.id.toString()}>
                              {org.nom} ({org.code})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setShowAssignDialog(false)}>Annuler</Button>
                    <Button 
                      onClick={() => assignManualMutation.mutate({ 
                        dumId, 
                        organismeId: parseInt(selectedOrganisme),
                        raison: "Assignation manuelle par agent"
                      })}
                      disabled={!selectedOrganisme || assignManualMutation.isPending}
                    >
                      {assignManualMutation.isPending ? "Assignation..." : "Assigner"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              {/* Changer la priorité */}
              <Button 
                className="w-full" 
                variant={dum.prioritaire ? "destructive" : "outline"}
                onClick={() => changePriorityMutation.mutate({ 
                  dumId, 
                  prioritaire: !dum.prioritaire 
                })}
                disabled={changePriorityMutation.isPending}
              >
                <Flag className="h-4 w-4 mr-2" />
                {dum.prioritaire ? "Retirer la priorité" : "Marquer comme prioritaire"}
              </Button>

              {/* Demander un contrôle supplémentaire */}
              <Dialog open={showExtraControlDialog} onOpenChange={setShowExtraControlDialog}>
                <DialogTrigger asChild>
                  <Button className="w-full" variant="outline">
                    <Plus className="h-4 w-4 mr-2" />
                    Contrôle supplémentaire
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Demander un contrôle supplémentaire</DialogTitle>
                    <DialogDescription>
                      Sélectionnez le type de contrôle à effectuer.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label>Type de contrôle</Label>
                      <Select value={extraControlType} onValueChange={setExtraControlType}>
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionner le type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="documentaire">Contrôle documentaire</SelectItem>
                          <SelectItem value="physique">Contrôle physique</SelectItem>
                          <SelectItem value="analyse">Analyse en laboratoire</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Raison</Label>
                      <Textarea
                        placeholder="Justifiez la demande de contrôle supplémentaire..."
                        value={extraControlReason}
                        onChange={(e) => setExtraControlReason(e.target.value)}
                        rows={3}
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setShowExtraControlDialog(false)}>Annuler</Button>
                    <Button 
                      onClick={() => requestExtraControlMutation.mutate({ 
                        dumId, 
                        typeControle: extraControlType as "documentaire" | "physique" | "analyse",
                        raison: extraControlReason
                      })}
                      disabled={!extraControlType || !extraControlReason.trim() || requestExtraControlMutation.isPending}
                    >
                      {requestExtraControlMutation.isPending ? "Envoi..." : "Demander"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              {/* Clôturer / Réouvrir */}
              {dum.statut === 'conforme' || dum.statut === 'non_conforme' ? (
                <Dialog open={showCloseDialog} onOpenChange={setShowCloseDialog}>
                  <DialogTrigger asChild>
                    <Button className="w-full" variant="default">
                      <CheckCircle2 className="h-4 w-4 mr-2" />
                      Clôturer le dossier
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Clôturer le dossier</DialogTitle>
                      <DialogDescription>
                        Cette action marquera le dossier comme terminé.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label>Motif de clôture</Label>
                        <Textarea
                          placeholder="Indiquez le motif de clôture..."
                          value={closeReason}
                          onChange={(e) => setCloseReason(e.target.value)}
                          rows={3}
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setShowCloseDialog(false)}>Annuler</Button>
                      <Button 
                        onClick={() => closeDossierMutation.mutate({ dumId, raison: closeReason })}
                        disabled={!closeReason.trim() || closeDossierMutation.isPending}
                      >
                        {closeDossierMutation.isPending ? "Clôture..." : "Clôturer"}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              ) : null}

              {/* Réouvrir un dossier */}
              <Dialog open={showReopenDialog} onOpenChange={setShowReopenDialog}>
                <DialogTrigger asChild>
                  <Button className="w-full" variant="outline">
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Réouvrir le dossier
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Réouvrir le dossier</DialogTitle>
                    <DialogDescription>
                      Cette action remettra le dossier en attente de traitement.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label>Motif de réouverture</Label>
                      <Textarea
                        placeholder="Indiquez le motif de réouverture..."
                        value={reopenReason}
                        onChange={(e) => setReopenReason(e.target.value)}
                        rows={3}
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setShowReopenDialog(false)}>Annuler</Button>
                    <Button 
                      onClick={() => reopenDossierMutation.mutate({ dumId, raison: reopenReason })}
                      disabled={!reopenReason.trim() || reopenDossierMutation.isPending}
                    >
                      {reopenDossierMutation.isPending ? "Réouverture..." : "Réouvrir"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
