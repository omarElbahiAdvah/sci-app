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
  MessageSquare
} from "lucide-react";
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
  });
  
  const [controlePhysForm, setControlePhysForm] = useState({
    resultat: "conforme" as "conforme" | "non_conforme",
    observations: "",
    etatMarchandise: "",
    prelevementEffectue: false,
  });
  
  const [analyseForm, setAnalyseForm] = useState({
    resultat: "conforme" as "conforme" | "non_conforme",
    observations: "",
    resultatsAnalyse: "",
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

        {/* Actions */}
        <div className="flex justify-end gap-4">
          <Button variant="outline" onClick={() => navigate("/agence/messages")}>
            <MessageSquare className="h-4 w-4 mr-2" />
            Envoyer un message
          </Button>
        </div>
      </div>
    </AgenceLayout>
  );
}
