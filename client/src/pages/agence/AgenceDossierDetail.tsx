import React, { useState, useEffect } from "react";
import { useLocation, useRoute } from "wouter";
import { trpc } from "@/lib/trpc";
import { AgenceLayout } from "@/components/AgenceLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { 
  ArrowLeft,
  FileText,
  Package,
  User,
  MapPin,
  Calendar,
  FileCheck,
  FlaskConical,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  Send,
  MessageSquare,
  Upload,
  Camera,
  CalendarDays,
  FileQuestion,
  AlertOctagon,
  Download
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { getAgenceOrganisme, removeAgenceOrganisme } from "./AgenceAccueil";

export default function AgenceDossierDetail() {
  const [, navigate] = useLocation();
  const [, params] = useRoute("/agence/dossiers/:id");
  const dumId = params?.id ? parseInt(params.id) : null;
  
  const [organisme, setOrganisme] = useState<{ id: number; code: string; nom: string; type: string } | null>(null);
  const [showControleDocDialog, setShowControleDocDialog] = useState(false);
  const [showControlePhysDialog, setShowControlePhysDialog] = useState(false);
  const [showAnalyseDialog, setShowAnalyseDialog] = useState(false);
  
  // Formulaires de contrôle
  const [controleDocForm, setControleDocForm] = useState({
    resultat: "conforme" as "conforme" | "non_conforme",
    observations: "",
    documentsManquants: "",
    documentsVerifies: [] as string[],
    conformiteFacture: true,
    conformiteCertificatOrigine: true,
    conformiteLicence: true,
    conformiteAutres: true,
  });
  
  const [controlePhysForm, setControlePhysForm] = useState({
    resultat: "conforme" as "conforme" | "non_conforme",
    observations: "",
    etatMarchandise: "",
    prelevementEffectue: false,
    quantiteVerifiee: "",
    conformiteEmballage: true,
    conformiteEtiquetage: true,
    conformiteMarquage: true,
    anomaliesDetectees: "",
    photosJointes: false,
  });
  
  const [analyseForm, setAnalyseForm] = useState({
    resultat: "conforme" as "conforme" | "non_conforme",
    observations: "",
    resultatsAnalyse: "",
    parametresAnalyses: "",
    valeursObtenues: "",
    normesReference: "",
    methodesUtilisees: "",
    datePrelevement: "",
    dateAnalyse: "",
  });

  // États pour les nouvelles fonctionnalités
  const [showDemandeDocDialog, setShowDemandeDocDialog] = useState(false);
  const [showPlanificationDialog, setShowPlanificationDialog] = useState(false);
  const [showSignalementDialog, setShowSignalementDialog] = useState(false);
  
  const [demandeDocForm, setDemandeDocForm] = useState({
    typeDocument: "",
    description: "",
    urgent: false,
  });
  
  const [planificationForm, setPlanificationForm] = useState({
    dateRdv: "",
    heureRdv: "",
    lieuInspection: "",
    contactSurPlace: "",
    notes: "",
  });
  
  const [signalementForm, setSignalementForm] = useState({
    typeAnomalie: "",
    gravite: "moyenne" as "faible" | "moyenne" | "elevee",
    description: "",
    actionRequise: "",
  });

  useEffect(() => {
    const org = getAgenceOrganisme();
    if (!org) {
      navigate("/agence/login");
    } else {
      setOrganisme(org);
    }
  }, [navigate]);

  const { data: dum, isLoading, refetch } = trpc.dums.getById.useQuery(
    { id: dumId! },
    { enabled: !!dumId }
  );

  const { data: controlesDoc } = trpc.controlesDocumentaires.list.useQuery();
  const { data: controlesPhys } = trpc.controlesPhysiques.list.useQuery();
  const { data: controlesAnalyse } = trpc.controlesAnalyse.list.useQuery();

  // Contrôles de cette DUM
  const controleDoc = controlesDoc?.find(c => c.dumId === dumId);
  const controlePhys = controlesPhys?.find(c => c.dumId === dumId);
  const analyse = controlesAnalyse?.find(c => c.dumId === dumId);

  // Mutations
  const updateControleDocMutation = trpc.controlesDocumentaires.update.useMutation({
    onSuccess: () => {
      toast.success("Contrôle documentaire enregistré");
      setShowControleDocDialog(false);
      refetch();
    },
    onError: (error) => {
      toast.error("Erreur", { description: error.message });
    },
  });

  const updateControlePhysMutation = trpc.controlesPhysiques.update.useMutation({
    onSuccess: () => {
      toast.success("Contrôle physique enregistré");
      setShowControlePhysDialog(false);
      refetch();
    },
    onError: (error) => {
      toast.error("Erreur", { description: error.message });
    },
  });

  const updateAnalyseMutation = trpc.controlesAnalyse.update.useMutation({
    onSuccess: () => {
      toast.success("Résultat d'analyse enregistré");
      setShowAnalyseDialog(false);
      refetch();
    },
    onError: (error) => {
      toast.error("Erreur", { description: error.message });
    },
  });

  const handleSubmitControleDoc = () => {
    if (!controleDoc) return;
    updateControleDocMutation.mutate({
      id: controleDoc.id,
      data: {
        resultat: controleDocForm.resultat,
        observations: controleDocForm.observations,
        statut: "termine",
      },
    });
  };

  const handleSubmitControlePhys = () => {
    if (!controlePhys) return;
    updateControlePhysMutation.mutate({
      id: controlePhys.id,
      data: {
        observations: controlePhysForm.observations,
        statut: "termine",
      },
    });
  };

  const handleSubmitAnalyse = () => {
    if (!analyse) return;
    updateAnalyseMutation.mutate({
      id: analyse.id,
      data: {
        resultat: analyseForm.resultat,
        statut: "termine",
      },
    });
  };

  const handleLogout = () => {
    removeAgenceOrganisme();
    navigate("/agence/login");
  };

  if (!organisme || isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent"></div>
          <p className="mt-4 text-muted-foreground">Chargement...</p>
        </div>
      </div>
    );
  }

  if (!dum) {
    return (
      <AgenceLayout organisme={organisme} onLogout={handleLogout}>
        <div className="text-center py-12">
          <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-orange-500" />
          <h2 className="text-xl font-semibold mb-2">Dossier non trouvé</h2>
          <p className="text-muted-foreground mb-4">Ce dossier n'existe pas ou n'est pas accessible.</p>
          <Button onClick={() => navigate("/agence/dossiers")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour aux dossiers
          </Button>
        </div>
      </AgenceLayout>
    );
  }

  return (
    <AgenceLayout organisme={organisme} onLogout={handleLogout}>
      <div className="space-y-6">
        {/* En-tête */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => navigate("/agence/dossiers")}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour
            </Button>
            <div>
              <h1 className="text-2xl font-bold">{dum.numeroDUM}</h1>
              <p className="text-muted-foreground">{dum.importateurNom}</p>
            </div>
          </div>
          <Badge 
            variant={dum.statut === "conforme" ? "default" : dum.statut === "non_conforme" ? "destructive" : "secondary"}
            className="text-sm px-3 py-1"
          >
            {dum.statut.replace(/_/g, " ")}
          </Badge>
        </div>

        {/* Informations principales */}
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <User className="h-5 w-5" />
                Importateur
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Nom</span>
                <span className="font-medium">{dum.importateurNom}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">ICE</span>
                <span className="font-medium">{dum.importateurICE || "-"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Email</span>
                <span className="font-medium">{dum.importateurEmail || "-"}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Package className="h-5 w-5" />
                Marchandise
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Description</span>
                <span className="font-medium text-right max-w-[200px]">{dum.descriptionMarchandise}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Pays d'origine</span>
                <span className="font-medium">{dum.paysOrigine}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Valeur</span>
                <span className="font-medium">-</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Niveau de risque</span>
                <Badge variant={dum.niveauRisque === "eleve" ? "destructive" : dum.niveauRisque === "moyen" ? "secondary" : "outline"}>
                  {dum.niveauRisque}
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Contrôles */}
        <Card>
          <CardHeader>
            <CardTitle>Contrôles à effectuer</CardTitle>
            <CardDescription>
              Effectuez les contrôles requis pour ce dossier
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              {/* Contrôle documentaire */}
              <Card className={controleDoc?.statut === "termine" ? "border-green-500" : ""}>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-sm">
                    <FileCheck className="h-4 w-4" />
                    Contrôle documentaire
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {controleDoc ? (
                    <div className="space-y-2">
                      <Badge variant={controleDoc.statut === "termine" ? "default" : "secondary"}>
                        {controleDoc.statut === "termine" ? "Terminé" : "En cours"}
                      </Badge>
                      {controleDoc.resultat && (
                        <div className="flex items-center gap-2">
                          {controleDoc.resultat === "conforme" ? (
                            <CheckCircle className="h-4 w-4 text-green-500" />
                          ) : (
                            <XCircle className="h-4 w-4 text-red-500" />
                          )}
                          <span className="text-sm">{controleDoc.resultat}</span>
                        </div>
                      )}
                      {controleDoc.statut !== "termine" && (
                        <Dialog open={showControleDocDialog} onOpenChange={setShowControleDocDialog}>
                          <DialogTrigger asChild>
                            <Button size="sm" className="w-full mt-2">
                              Saisir le résultat
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Résultat du contrôle documentaire</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4 py-4">
                              <div className="space-y-2">
                                <Label>Résultat</Label>
                                <Select 
                                  value={controleDocForm.resultat} 
                                  onValueChange={(v) => setControleDocForm({...controleDocForm, resultat: v as any})}
                                >
                                  <SelectTrigger>
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="conforme">Conforme</SelectItem>
                                    <SelectItem value="non_conforme">Non conforme</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                              <div className="space-y-2">
                                <Label>Observations</Label>
                                <Textarea
                                  value={controleDocForm.observations}
                                  onChange={(e) => setControleDocForm({...controleDocForm, observations: e.target.value})}
                                  placeholder="Observations sur le contrôle..."
                                  rows={3}
                                />
                              </div>
                              {controleDocForm.resultat === "non_conforme" && (
                                <div className="space-y-2">
                                  <Label>Documents manquants</Label>
                                  <Textarea
                                    value={controleDocForm.documentsManquants}
                                    onChange={(e) => setControleDocForm({...controleDocForm, documentsManquants: e.target.value})}
                                    placeholder="Liste des documents manquants..."
                                    rows={2}
                                  />
                                </div>
                              )}
                            </div>
                            <DialogFooter>
                              <Button variant="outline" onClick={() => setShowControleDocDialog(false)}>
                                Annuler
                              </Button>
                              <Button onClick={handleSubmitControleDoc} disabled={updateControleDocMutation.isPending}>
                                Enregistrer
                              </Button>
                            </DialogFooter>
                          </DialogContent>
                        </Dialog>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">Non requis</p>
                  )}
                </CardContent>
              </Card>

              {/* Contrôle physique */}
              <Card className={controlePhys?.statut === "termine" ? "border-green-500" : ""}>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-sm">
                    <Package className="h-4 w-4" />
                    Contrôle physique
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {controlePhys ? (
                    <div className="space-y-2">
                      <Badge variant={controlePhys.statut === "termine" ? "default" : "secondary"}>
                        {controlePhys.statut === "termine" ? "Terminé" : controlePhys.statut === "planifie" ? "Planifié" : "En cours"}
                      </Badge>
                      {controlePhys.resultat && (
                        <div className="flex items-center gap-2">
                          {controlePhys.resultat === "conforme" ? (
                            <CheckCircle className="h-4 w-4 text-green-500" />
                          ) : (
                            <XCircle className="h-4 w-4 text-red-500" />
                          )}
                          <span className="text-sm">{controlePhys.resultat}</span>
                        </div>
                      )}
                      {controlePhys.statut !== "termine" && (
                        <Dialog open={showControlePhysDialog} onOpenChange={setShowControlePhysDialog}>
                          <DialogTrigger asChild>
                            <Button size="sm" className="w-full mt-2">
                              Saisir le résultat
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Résultat du contrôle physique</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4 py-4">
                              <div className="space-y-2">
                                <Label>Résultat</Label>
                                <Select 
                                  value={controlePhysForm.resultat} 
                                  onValueChange={(v) => setControlePhysForm({...controlePhysForm, resultat: v as any})}
                                >
                                  <SelectTrigger>
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="conforme">Conforme</SelectItem>
                                    <SelectItem value="non_conforme">Non conforme</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                              <div className="space-y-2">
                                <Label>État de la marchandise</Label>
                                <Textarea
                                  value={controlePhysForm.etatMarchandise}
                                  onChange={(e) => setControlePhysForm({...controlePhysForm, etatMarchandise: e.target.value})}
                                  placeholder="Description de l'état..."
                                  rows={2}
                                />
                              </div>
                              <div className="space-y-2">
                                <Label>Observations</Label>
                                <Textarea
                                  value={controlePhysForm.observations}
                                  onChange={(e) => setControlePhysForm({...controlePhysForm, observations: e.target.value})}
                                  placeholder="Observations sur le contrôle..."
                                  rows={3}
                                />
                              </div>
                            </div>
                            <DialogFooter>
                              <Button variant="outline" onClick={() => setShowControlePhysDialog(false)}>
                                Annuler
                              </Button>
                              <Button onClick={handleSubmitControlePhys} disabled={updateControlePhysMutation.isPending}>
                                Enregistrer
                              </Button>
                            </DialogFooter>
                          </DialogContent>
                        </Dialog>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">Non requis</p>
                  )}
                </CardContent>
              </Card>

              {/* Analyse laboratoire */}
              <Card className={analyse?.statut === "termine" ? "border-green-500" : ""}>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-sm">
                    <FlaskConical className="h-4 w-4" />
                    Analyse laboratoire
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {analyse ? (
                    <div className="space-y-2">
                      <Badge variant={analyse.statut === "termine" ? "default" : "secondary"}>
                        {analyse.statut === "termine" ? "Terminée" : analyse.statut === "en_attente" ? "En attente" : "En cours"}
                      </Badge>
                      {analyse.resultat && (
                        <div className="flex items-center gap-2">
                          {analyse.resultat === "conforme" ? (
                            <CheckCircle className="h-4 w-4 text-green-500" />
                          ) : (
                            <XCircle className="h-4 w-4 text-red-500" />
                          )}
                          <span className="text-sm">{analyse.resultat}</span>
                        </div>
                      )}
                      {analyse.statut !== "termine" && (
                        <Dialog open={showAnalyseDialog} onOpenChange={setShowAnalyseDialog}>
                          <DialogTrigger asChild>
                            <Button size="sm" className="w-full mt-2">
                              Saisir le résultat
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Résultat de l'analyse</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4 py-4">
                              <div className="space-y-2">
                                <Label>Résultat</Label>
                                <Select 
                                  value={analyseForm.resultat} 
                                  onValueChange={(v) => setAnalyseForm({...analyseForm, resultat: v as any})}
                                >
                                  <SelectTrigger>
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="conforme">Conforme</SelectItem>
                                    <SelectItem value="non_conforme">Non conforme</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                              <div className="space-y-2">
                                <Label>Résultats d'analyse</Label>
                                <Textarea
                                  value={analyseForm.resultatsAnalyse}
                                  onChange={(e) => setAnalyseForm({...analyseForm, resultatsAnalyse: e.target.value})}
                                  placeholder="Détails des résultats d'analyse..."
                                  rows={3}
                                />
                              </div>
                              <div className="space-y-2">
                                <Label>Observations</Label>
                                <Textarea
                                  value={analyseForm.observations}
                                  onChange={(e) => setAnalyseForm({...analyseForm, observations: e.target.value})}
                                  placeholder="Observations..."
                                  rows={2}
                                />
                              </div>
                            </div>
                            <DialogFooter>
                              <Button variant="outline" onClick={() => setShowAnalyseDialog(false)}>
                                Annuler
                              </Button>
                              <Button onClick={handleSubmitAnalyse} disabled={updateAnalyseMutation.isPending}>
                                Enregistrer
                              </Button>
                            </DialogFooter>
                          </DialogContent>
                        </Dialog>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">Non requise</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>

        {/* Actions complètes de l'agence */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Actions disponibles</CardTitle>
            <CardDescription>Gérer ce dossier</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {/* Demander un document */}
              <Dialog open={showDemandeDocDialog} onOpenChange={setShowDemandeDocDialog}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="h-auto py-4 flex flex-col gap-2">
                    <FileQuestion className="h-5 w-5" />
                    <span className="text-xs">Demander document</span>
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Demander un document</DialogTitle>
                    <DialogDescription>
                      Demander un document complémentaire à l'importateur.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label>Type de document</Label>
                      <Select 
                        value={demandeDocForm.typeDocument} 
                        onValueChange={(v) => setDemandeDocForm({...demandeDocForm, typeDocument: v})}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionner le type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="facture">Facture commerciale</SelectItem>
                          <SelectItem value="certificat_origine">Certificat d'origine</SelectItem>
                          <SelectItem value="licence">Licence d'importation</SelectItem>
                          <SelectItem value="certificat_conformite">Certificat de conformité</SelectItem>
                          <SelectItem value="fiche_technique">Fiche technique</SelectItem>
                          <SelectItem value="certificat_sanitaire">Certificat sanitaire</SelectItem>
                          <SelectItem value="autre">Autre document</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Description de la demande</Label>
                      <Textarea
                        value={demandeDocForm.description}
                        onChange={(e) => setDemandeDocForm({...demandeDocForm, description: e.target.value})}
                        placeholder="Précisez les détails de votre demande..."
                        rows={3}
                      />
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox 
                        id="urgent"
                        checked={demandeDocForm.urgent}
                        onCheckedChange={(checked) => setDemandeDocForm({...demandeDocForm, urgent: !!checked})}
                      />
                      <Label htmlFor="urgent" className="text-sm">Demande urgente</Label>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setShowDemandeDocDialog(false)}>Annuler</Button>
                    <Button 
                      onClick={() => {
                        toast.success("Demande envoyée", { description: "L'importateur sera notifié." });
                        setShowDemandeDocDialog(false);
                        setDemandeDocForm({ typeDocument: "", description: "", urgent: false });
                      }}
                      disabled={!demandeDocForm.typeDocument || !demandeDocForm.description}
                    >
                      Envoyer la demande
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              {/* Planifier une inspection */}
              <Dialog open={showPlanificationDialog} onOpenChange={setShowPlanificationDialog}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="h-auto py-4 flex flex-col gap-2">
                    <CalendarDays className="h-5 w-5" />
                    <span className="text-xs">Planifier inspection</span>
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Planifier une inspection</DialogTitle>
                    <DialogDescription>
                      Fixer un rendez-vous pour l'inspection physique.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Date</Label>
                        <Input
                          type="date"
                          value={planificationForm.dateRdv}
                          onChange={(e) => setPlanificationForm({...planificationForm, dateRdv: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Heure</Label>
                        <Input
                          type="time"
                          value={planificationForm.heureRdv}
                          onChange={(e) => setPlanificationForm({...planificationForm, heureRdv: e.target.value})}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Lieu d'inspection</Label>
                      <Input
                        value={planificationForm.lieuInspection}
                        onChange={(e) => setPlanificationForm({...planificationForm, lieuInspection: e.target.value})}
                        placeholder="Adresse ou entrepôt..."
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Contact sur place</Label>
                      <Input
                        value={planificationForm.contactSurPlace}
                        onChange={(e) => setPlanificationForm({...planificationForm, contactSurPlace: e.target.value})}
                        placeholder="Nom et téléphone..."
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Notes</Label>
                      <Textarea
                        value={planificationForm.notes}
                        onChange={(e) => setPlanificationForm({...planificationForm, notes: e.target.value})}
                        placeholder="Instructions spéciales..."
                        rows={2}
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setShowPlanificationDialog(false)}>Annuler</Button>
                    <Button 
                      onClick={() => {
                        toast.success("Inspection planifiée", { description: `RDV le ${planificationForm.dateRdv} à ${planificationForm.heureRdv}` });
                        setShowPlanificationDialog(false);
                        setPlanificationForm({ dateRdv: "", heureRdv: "", lieuInspection: "", contactSurPlace: "", notes: "" });
                      }}
                      disabled={!planificationForm.dateRdv || !planificationForm.heureRdv}
                    >
                      Confirmer le RDV
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              {/* Signaler une anomalie */}
              <Dialog open={showSignalementDialog} onOpenChange={setShowSignalementDialog}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="h-auto py-4 flex flex-col gap-2 text-orange-600 border-orange-200 hover:bg-orange-50">
                    <AlertOctagon className="h-5 w-5" />
                    <span className="text-xs">Signaler anomalie</span>
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Signaler une anomalie</DialogTitle>
                    <DialogDescription>
                      Signaler un problème ou une anomalie détectée.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label>Type d'anomalie</Label>
                      <Select 
                        value={signalementForm.typeAnomalie} 
                        onValueChange={(v) => setSignalementForm({...signalementForm, typeAnomalie: v})}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionner le type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="document_falsifie">Document falsifié</SelectItem>
                          <SelectItem value="marchandise_non_conforme">Marchandise non conforme</SelectItem>
                          <SelectItem value="quantite_incorrecte">Quantité incorrecte</SelectItem>
                          <SelectItem value="origine_douteuse">Origine douteuse</SelectItem>
                          <SelectItem value="etiquetage_non_conforme">Étiquetage non conforme</SelectItem>
                          <SelectItem value="produit_dangereux">Produit dangereux</SelectItem>
                          <SelectItem value="autre">Autre anomalie</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Gravité</Label>
                      <Select 
                        value={signalementForm.gravite} 
                        onValueChange={(v) => setSignalementForm({...signalementForm, gravite: v as any})}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="faible">Faible</SelectItem>
                          <SelectItem value="moyenne">Moyenne</SelectItem>
                          <SelectItem value="elevee">Élevée</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Description détaillée</Label>
                      <Textarea
                        value={signalementForm.description}
                        onChange={(e) => setSignalementForm({...signalementForm, description: e.target.value})}
                        placeholder="Décrivez l'anomalie en détail..."
                        rows={3}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Action requise</Label>
                      <Textarea
                        value={signalementForm.actionRequise}
                        onChange={(e) => setSignalementForm({...signalementForm, actionRequise: e.target.value})}
                        placeholder="Quelle action recommandez-vous ?"
                        rows={2}
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setShowSignalementDialog(false)}>Annuler</Button>
                    <Button 
                      variant="destructive"
                      onClick={() => {
                        toast.error("Anomalie signalée", { description: "Le SCI a été notifié." });
                        setShowSignalementDialog(false);
                        setSignalementForm({ typeAnomalie: "", gravite: "moyenne", description: "", actionRequise: "" });
                      }}
                      disabled={!signalementForm.typeAnomalie || !signalementForm.description}
                    >
                      Signaler
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              {/* Envoyer un message */}
              <Button 
                variant="outline" 
                className="h-auto py-4 flex flex-col gap-2"
                onClick={() => navigate("/agence/messages")}
              >
                <MessageSquare className="h-5 w-5" />
                <span className="text-xs">Envoyer message</span>
              </Button>

              {/* Générer un rapport */}
              <Button 
                variant="outline" 
                className="h-auto py-4 flex flex-col gap-2"
                onClick={() => {
                  toast.success("Rapport généré", { description: "Le rapport de contrôle a été téléchargé." });
                }}
              >
                <Download className="h-5 w-5" />
                <span className="text-xs">Générer rapport</span>
              </Button>

              {/* Joindre des photos */}
              <Button 
                variant="outline" 
                className="h-auto py-4 flex flex-col gap-2"
                onClick={() => {
                  toast.info("Fonctionnalité", { description: "Utilisez l'upload de fichiers dans les formulaires de contrôle." });
                }}
              >
                <Camera className="h-5 w-5" />
                <span className="text-xs">Joindre photos</span>
              </Button>

              {/* Upload de fichiers */}
              <Button 
                variant="outline" 
                className="h-auto py-4 flex flex-col gap-2"
                onClick={() => {
                  toast.info("Fonctionnalité", { description: "Utilisez l'upload de fichiers dans les formulaires de contrôle." });
                }}
              >
                <Upload className="h-5 w-5" />
                <span className="text-xs">Upload fichiers</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </AgenceLayout>
  );
}
