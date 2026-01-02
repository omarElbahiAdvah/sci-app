import { useRoute, Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  User,
  History,
  RefreshCw,
  Package,
  Flag
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

// Import des composants du workflow
import { WorkflowSteps } from "@/components/WorkflowSteps";
import { DumPiecesJointes } from "@/components/DumPiecesJointes";
import { MoteurScore } from "@/components/MoteurScore";
import { MoteurRegles } from "@/components/MoteurRegles";
import { GestionLaboratoire } from "@/components/GestionLaboratoire";
import { CommunicationPortNet } from "@/components/CommunicationPortNet";

const statusConfig = {
  en_attente: { label: "En attente", color: "bg-yellow-500", icon: Clock, step: 1 },
  affectee: { label: "Affectée", color: "bg-blue-500", icon: Clock, step: 5 },
  controle_documentaire: { label: "Contrôle documentaire", color: "bg-purple-500", icon: FileText, step: 2 },
  controle_physique: { label: "Contrôle physique", color: "bg-indigo-500", icon: Building2, step: 6 },
  controle_analyse: { label: "Contrôle analyse", color: "bg-pink-500", icon: FileText, step: 6 },
  mise_en_conformite: { label: "Mise en conformité", color: "bg-orange-500", icon: AlertCircle, step: 6 },
  conforme: { label: "Conforme", color: "bg-green-500", icon: CheckCircle, step: 7 },
  non_conforme: { label: "Non conforme", color: "bg-red-500", icon: XCircle, step: 7 },
  enlevement_conditionne: { label: "Enlèvement conditionné", color: "bg-amber-500", icon: AlertCircle, step: 7 },
};

export default function DUMWorkflow() {
  const [, params] = useRoute("/dum-workflow/:id");
  const dumId = params?.id ? parseInt(params.id) : 0;
  const [activeTab, setActiveTab] = useState("apercu");

  const { data: dum, isLoading, refetch } = trpc.dums.getById.useQuery({ id: dumId });
  const { data: historique } = trpc.dums.historique.useQuery({ dumId });
  const { data: organismes } = trpc.organismes.list.useQuery();
  const { data: affectationsLabo, refetch: refetchAffectations } = trpc.laboratoires.getAffectations.useQuery({ dumId });
  const { data: laboratoiresAgrees } = trpc.laboratoires.list.useQuery();
  const { data: controleurInfo } = trpc.controleurs.getById.useQuery(
    { id: dum?.controleurId || 0 },
    { enabled: !!dum?.controleurId }
  );

  // Mutations
  const evaluerRisqueMutation = trpc.dums.evaluerRisque.useMutation({
    onSuccess: (data) => {
      toast.success("Évaluation terminée", {
        description: `Score de risque: ${data.scoreTotal}`,
      });
      refetch();
    },
    onError: (error) => {
      toast.error("Erreur", { description: error.message });
    },
  });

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
  const StatusIcon = statusInfo?.icon || Clock;
  const currentStep = statusInfo?.step || 1;
  const organisme = dum.organismeId ? organismes?.find(o => o.id === dum.organismeId) : null;

  // Données simulées pour les composants (à remplacer par les vraies données)
  const piecesJointes = dum.documentsJoints ? JSON.parse(JSON.stringify(dum.documentsJoints)) : [];
  
  const criteresScore = [
    { nom: "Historique importateur", description: "Conformité des importations précédentes", score: dum.scoreRisque ? Math.floor(dum.scoreRisque * 0.3) : 0, maxScore: 30, icone: "building" },
    { nom: "Pays d'origine", description: "Niveau de risque du pays", score: dum.scoreRisque ? Math.floor(dum.scoreRisque * 0.25) : 0, maxScore: 25, icone: "map" },
    { nom: "Type de produit", description: "Sensibilité du code SH", score: dum.scoreRisque ? Math.floor(dum.scoreRisque * 0.25) : 0, maxScore: 25, icone: "package" },
    { nom: "Valeur déclarée", description: "Cohérence de la valeur", score: dum.scoreRisque ? Math.floor(dum.scoreRisque * 0.2) : 0, maxScore: 20, icone: "dollar" },
  ];

  const regles = [
    { 
      id: 1, 
      nom: "Contrôle systématique produits alimentaires", 
      description: "Prélèvement obligatoire pour les produits alimentaires",
      type: "controle" as const,
      priorite: 10,
      conditions: ["Code SH commence par 01-24", "Pays à risque sanitaire"],
      action: "Prélèvement pour analyse",
      applicable: dum.codeSH?.startsWith("0") || dum.codeSH?.startsWith("1") || dum.codeSH?.startsWith("2")
    },
    { 
      id: 2, 
      nom: "Contrôle documentaire standard", 
      description: "Vérification documentaire pour importations standard",
      type: "controle" as const,
      priorite: 5,
      conditions: ["Score risque < 40", "Importateur classé"],
      action: "Contrôle documentaire uniquement",
      applicable: (dum.scoreRisque || 0) < 40
    },
    { 
      id: 3, 
      nom: "Contrôle physique valeur élevée", 
      description: "Inspection physique pour les importations de valeur élevée",
      type: "controle" as const,
      priorite: 8,
      conditions: ["Valeur > 500 000 MAD"],
      action: "Contrôle physique obligatoire",
      applicable: Number(dum.valeurDouaniere) > 500000
    },
  ];

  const decision = dum.statut !== "en_attente" ? {
    type: dum.statut === "controle_documentaire" ? "documentaire" as const : 
          dum.statut === "controle_physique" ? "physique" as const :
          dum.statut === "controle_analyse" ? "prelevement" as const : "documentaire" as const,
    justification: "Décision basée sur l'évaluation du risque et les règles applicables",
    reglesAppliquees: regles.filter(r => r.applicable).map(r => r.id),
    priorite: dum.prioritaire ? "urgente" as const : "normale" as const
  } : undefined;

  // Transformer les affectations laboratoires en prélèvements pour le composant
  const prelevements = (affectationsLabo || []).map((aff: any) => ({
    id: aff.id,
    dumId: aff.dumId,
    numeroEchantillon: aff.numeroEchantillon || `ECH-${aff.id}`,
    typeAnalyse: aff.typeAnalyse || "Analyse générale",
    laboratoireId: aff.laboratoireId,
    laboratoireNom: aff.laboratoireNom || laboratoiresAgrees?.find((l: any) => l.id === aff.laboratoireId)?.nom || "Laboratoire",
    laboratoireCode: aff.laboratoireCode,
    laboratoireTelephone: aff.laboratoireTelephone,
    laboratoireEmail: aff.laboratoireEmail,
    laboratoireDelai: aff.laboratoireDelai,
    datePrelevement: aff.dateAffectation,
    dateEnvoi: aff.dateEnvoiEchantillon,
    dateReceptionLabo: aff.dateReceptionLabo,
    dateResultatPrevu: aff.dateFinPrevue,
    dateResultat: aff.dateResultat,
    statut: (aff.statut === "affecte" ? "preleve" :
            aff.statut === "echantillon_envoye" ? "envoye" :
            aff.statut === "recu_labo" || aff.statut === "analyse_en_cours" ? "en_analyse" :
            aff.statut === "resultat_disponible" || aff.statut === "termine" ? "termine" : "en_analyse") as "preleve" | "envoye" | "en_analyse" | "termine",
    resultat: aff.resultat as "conforme" | "non_conforme" | undefined,
    rapportUrl: aff.rapportUrl,
    observations: aff.observations,
    modeAffectation: (aff.modeAffectation || "automatique") as "automatique" | "manuel"
  }));

  const transmissions: any[] = []; // À remplir avec les vraies données

  const resultatControle = dum.decisionFinale ? {
    decision: dum.decisionFinale as any,
    motif: dum.motifDecision || undefined,
    dateDecision: dum.dateDecision?.toString() || new Date().toISOString(),
    controleurNom: "Contrôleur SCI",
    organismeNom: organisme?.nom
  } : undefined;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/liste-dum">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-3xl font-bold">{dum.numeroDUM}</h1>
              {dum.prioritaire && (
                <Badge variant="destructive" className="flex items-center gap-1">
                  <Flag className="h-3 w-3" />
                  Prioritaire
                </Badge>
              )}
            </div>
            <p className="text-muted-foreground">Workflow de contrôle à l'importation</p>
          </div>
        </div>
        <Badge className={`${statusInfo?.color || 'bg-gray-500'} text-white px-4 py-2`}>
          <StatusIcon className="h-4 w-4 mr-2" />
          {statusInfo?.label || dum.statut}
        </Badge>
      </div>

      {/* Workflow Steps */}
      <Card>
        <CardHeader>
          <CardTitle>Progression du Workflow</CardTitle>
          <CardDescription>Les 7 étapes du contrôle à l'importation</CardDescription>
        </CardHeader>
        <CardContent>
          <WorkflowSteps 
            currentStep={currentStep} 
            dumStatus={dum.statut} 
            orientation="horizontal"
          />
        </CardContent>
      </Card>

      {/* Informations principales */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Building2 className="h-8 w-8 text-muted-foreground" />
              <div>
                <div className="text-sm text-muted-foreground">Importateur</div>
                <div className="font-semibold">{dum.importateurNom}</div>
                <div className="text-xs text-muted-foreground">ICE: {dum.importateurICE || 'N/A'}</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Package className="h-8 w-8 text-muted-foreground" />
              <div>
                <div className="text-sm text-muted-foreground">Marchandise</div>
                <div className="font-semibold line-clamp-1">{dum.descriptionMarchandise}</div>
                <div className="text-xs text-muted-foreground">Code SH: {dum.codeSH}</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <MapPin className="h-8 w-8 text-muted-foreground" />
              <div>
                <div className="text-sm text-muted-foreground">Origine</div>
                <div className="font-semibold">{dum.paysOrigine}</div>
                <div className="text-xs text-muted-foreground">{dum.bureauDouane}</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <DollarSign className="h-8 w-8 text-muted-foreground" />
              <div>
                <div className="text-sm text-muted-foreground">Valeur</div>
                <div className="font-semibold">{Number(dum.valeurDouaniere).toLocaleString('fr-FR')} MAD</div>
                <div className="text-xs text-muted-foreground">{dum.poids ? `${Number(dum.poids).toLocaleString('fr-FR')} ${dum.unite || 'kg'}` : 'N/A'}</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs pour les différentes étapes */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid grid-cols-7 w-full">
          <TabsTrigger value="apercu">Aperçu</TabsTrigger>
          <TabsTrigger value="documents">1. Documents</TabsTrigger>
          <TabsTrigger value="controle-doc">2. Contrôle Doc.</TabsTrigger>
          <TabsTrigger value="score">3. Score</TabsTrigger>
          <TabsTrigger value="regles">4. Règles</TabsTrigger>
          <TabsTrigger value="laboratoire">5-6. Labo</TabsTrigger>
          <TabsTrigger value="portnet">7. PortNet</TabsTrigger>
        </TabsList>

        {/* Aperçu général */}
        <TabsContent value="apercu" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Informations détaillées */}
            <Card>
              <CardHeader>
                <CardTitle>Informations détaillées</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm text-muted-foreground">Date de réception</div>
                    <div className="font-semibold">
                      {new Date(dum.dateReception).toLocaleDateString('fr-FR', {
                        day: '2-digit', month: 'long', year: 'numeric'
                      })}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Bureau de douane</div>
                    <div className="font-semibold">{dum.bureauDouane || 'N/A'}</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Lieu de stockage</div>
                    <div className="font-semibold">{dum.lieuStockage || 'N/A'}</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Email importateur</div>
                    <div className="font-semibold">{dum.importateurEmail || 'N/A'}</div>
                  </div>
                </div>
                
                {organisme && (
                  <>
                    <Separator />
                    <div>
                      <div className="text-sm text-muted-foreground mb-2">Organisme de contrôle</div>
                      <div className="p-3 bg-muted rounded-lg">
                        <div className="font-semibold">{organisme.nom}</div>
                        <div className="text-sm text-muted-foreground">{organisme.code}</div>
                        {organisme.telephone && <div className="text-sm">Tél: {organisme.telephone}</div>}
                      </div>
                    </div>
                  </>
                )}

                {dum.scoreRisque !== null && (
                  <>
                    <Separator />
                    <div>
                      <div className="text-sm text-muted-foreground mb-2">Score de risque</div>
                      <div className="flex items-center gap-3">
                        <div className="flex-1 bg-secondary rounded-full h-3 overflow-hidden">
                          <div 
                            className={`h-full ${
                              (dum.scoreRisque || 0) >= 70 ? 'bg-red-500' : 
                              (dum.scoreRisque || 0) >= 40 ? 'bg-orange-500' : 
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

            {/* Historique récent */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <History className="h-5 w-5" />
                  Historique récent
                </CardTitle>
              </CardHeader>
              <CardContent>
                {historique && historique.length > 0 ? (
                  <div className="space-y-3">
                    {historique.slice(0, 5).map((action: any) => (
                      <div key={action.id} className="flex items-start gap-3 p-2 rounded-lg hover:bg-muted">
                        <div className="mt-1">
                          <CheckCircle className="h-4 w-4 text-green-500" />
                        </div>
                        <div className="flex-1">
                          <div className="font-medium text-sm">{action.action}</div>
                          <div className="text-xs text-muted-foreground">
                            {new Date(action.dateAction).toLocaleString('fr-FR')}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <History className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">Aucun historique</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Actions rapides */}
          <Card>
            <CardHeader>
              <CardTitle>Actions rapides</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-3">
                <Button 
                  onClick={() => evaluerRisqueMutation.mutate({ dumId })}
                  disabled={evaluerRisqueMutation.isPending}
                >
                  {evaluerRisqueMutation.isPending ? (
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  ) : null}
                  Évaluer le risque
                </Button>
                <Button variant="outline" onClick={() => setActiveTab("documents")}>
                  Voir les documents
                </Button>
                <Button variant="outline" onClick={() => setActiveTab("regles")}>
                  Voir les règles
                </Button>
                <Link href={`/dum/${dumId}`}>
                  <Button variant="outline">
                    Vue classique
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Étape 1: Documents */}
        <TabsContent value="documents">
          <DumPiecesJointes 
            dumId={dumId}
            piecesJointes={piecesJointes}
          />
        </TabsContent>

        {/* Étape 2: Contrôle documentaire */}
        <TabsContent value="controle-doc">
          <Card>
            <CardHeader>
              <CardTitle>Contrôle Documentaire et Conformité</CardTitle>
              <CardDescription>
                Comparaison des produits et factures pour vérifier la cohérence
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Comparaison DUM vs Facture */}
                <div>
                  <h4 className="font-medium mb-3">Comparaison DUM / Facture</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 border rounded-lg">
                      <h5 className="font-medium text-sm text-muted-foreground mb-2">Données DUM</h5>
                      <div className="space-y-2 text-sm">
                        <div><span className="text-muted-foreground">Produit:</span> {dum.descriptionMarchandise}</div>
                        <div><span className="text-muted-foreground">Code SH:</span> {dum.codeSH}</div>
                        <div><span className="text-muted-foreground">Valeur:</span> {Number(dum.valeurDouaniere).toLocaleString('fr-FR')} MAD</div>
                        <div><span className="text-muted-foreground">Poids:</span> {dum.poids ? `${Number(dum.poids).toLocaleString('fr-FR')} ${dum.unite || 'kg'}` : 'N/A'}</div>
                        <div><span className="text-muted-foreground">Origine:</span> {dum.paysOrigine}</div>
                      </div>
                    </div>
                    <div className="p-4 border rounded-lg bg-muted/50">
                      <h5 className="font-medium text-sm text-muted-foreground mb-2">Données Facture</h5>
                      <div className="text-center py-8 text-muted-foreground">
                        <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
                        <p className="text-sm">Uploadez une facture pour comparaison</p>
                      </div>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Checklist de vérification */}
                <div>
                  <h4 className="font-medium mb-3">Checklist de vérification</h4>
                  <div className="space-y-2">
                    {[
                      "Cohérence entre description DUM et facture",
                      "Correspondance des quantités",
                      "Concordance des valeurs déclarées",
                      "Validité du certificat d'origine",
                      "Conformité du code SH",
                      "Documents complets et lisibles"
                    ].map((item, idx) => (
                      <div key={idx} className="flex items-center gap-2 p-2 rounded hover:bg-muted">
                        <input type="checkbox" className="h-4 w-4" />
                        <span className="text-sm">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Étape 3: Score */}
        <TabsContent value="score">
          <MoteurScore 
            scoreTotal={dum.scoreRisque || 0}
            niveauRisque={(dum.niveauRisque as any) || "faible"}
            criteres={criteresScore}
            importateurIce={dum.importateurICE || undefined}
            nombreDumTraitees={12}
            tauxConformite={85}
          />
        </TabsContent>

        {/* Étape 4: Règles */}
        <TabsContent value="regles">
          <MoteurRegles 
            regles={regles}
            decision={decision}
          />
        </TabsContent>

        {/* Étapes 5-6: Affectation et Laboratoire */}
        <TabsContent value="laboratoire">
          <div className="space-y-6">
            {/* Affectation */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Affectation au Contrôleur
                </CardTitle>
                <CardDescription>
                  Attribution automatique parmi les 500 contrôleurs du royaume
                </CardDescription>
              </CardHeader>
              <CardContent>
                {dum.controleurId ? (
                  <div className="p-4 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="h-14 w-14 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center">
                        <User className="h-8 w-8 text-green-600" />
                      </div>
                      <div className="flex-1">
                        <div className="font-semibold text-lg">
                          {controleurInfo?.userName || 'Contrôleur assigné'}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {controleurInfo?.matricule || `ID: ${dum.controleurId}`}
                          {controleurInfo?.grade && ` • ${controleurInfo.grade}`}
                        </div>
                        {controleurInfo?.bureauDouane && (
                          <div className="text-sm text-muted-foreground">
                            📍 {controleurInfo.bureauDouane}
                          </div>
                        )}
                        {organisme && (
                          <div className="text-sm mt-1 font-medium text-green-700 dark:text-green-400">
                            🏢 {organisme.nom}
                          </div>
                        )}
                      </div>
                      <div className="text-right">
                        {controleurInfo && (
                          <>
                            <div className="text-sm">
                              <span className="font-medium">{controleurInfo.nombreControlesMois || 0}</span>
                              <span className="text-muted-foreground"> contrôles/mois</span>
                            </div>
                            <div className="text-sm">
                              <span className="font-medium">{Number(controleurInfo.tauxConformite || 0).toFixed(1)}%</span>
                              <span className="text-muted-foreground"> conformité</span>
                            </div>
                            <div className="flex items-center gap-1 mt-1">
                              {[1,2,3,4,5].map(i => (
                                <span key={i} className={`text-sm ${i <= Math.round(Number(controleurInfo.notePerformance || 0)) ? 'text-yellow-500' : 'text-gray-300'}`}>★</span>
                              ))}
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <User className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Aucun contrôleur assigné</p>
                    <p className="text-sm mt-1">L'affectation sera effectuée automatiquement</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Gestion laboratoire */}
            <GestionLaboratoire 
              dumId={dumId}
              prelevements={prelevements}
              laboratoires={(laboratoiresAgrees || []).map((l: any) => ({
                id: l.id,
                nom: l.nom,
                code: l.code,
                adresse: l.adresse,
                telephone: l.telephone,
                email: l.email,
                specialites: l.specialites || [],
                delaiMoyen: l.delaiMoyenJours || 5,
                actif: l.actif
              }))}
              dumInfo={{
                numeroDUM: dum.numeroDUM,
                importateurNom: dum.importateurNom,
                importateurICE: dum.importateurICE || undefined,
                descriptionMarchandise: dum.descriptionMarchandise,
                paysOrigine: dum.paysOrigine || undefined,
                valeurDeclaree: dum.valeurDouaniere ? Number(dum.valeurDouaniere) : undefined,
                dateReception: dum.dateReception?.toString() || new Date().toISOString(),
              }}
              controleurInfo={controleurInfo ? {
                nom: controleurInfo.userName || 'Contrôleur',
                matricule: controleurInfo.matricule || '',
                grade: controleurInfo.grade || undefined,
                organisme: organisme?.nom || undefined,
              } : undefined}
              onAffecterLabo={async (prelevementId, laboratoireId) => {
                // Implémenter l'affectation
                toast.success("Laboratoire affecté");
                refetchAffectations();
              }}
              onEnvoyerEchantillon={async (prelevementId) => {
                toast.success("Échantillon envoyé");
                refetchAffectations();
              }}
              onSaisirResultat={async (prelevementId, resultat, observations) => {
                toast.success("Résultat enregistré");
                refetchAffectations();
              }}
            />
          </div>
        </TabsContent>

        {/* Étape 7: PortNet */}
        <TabsContent value="portnet">
          <CommunicationPortNet 
            dumId={dumId}
            numeroDUM={dum.numeroDUM}
            resultatControle={resultatControle}
            transmissions={transmissions}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
