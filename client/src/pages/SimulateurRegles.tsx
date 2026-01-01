import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Play, FileText, BarChart3, List, Clock, CheckCircle, AlertTriangle, XCircle } from "lucide-react";
import { toast } from "sonner";

export default function SimulateurRegles() {
  const [environnement, setEnvironnement] = useState<"production" | "preproduction">("preproduction");
  const [dateDebut, setDateDebut] = useState("");
  const [dateFin, setDateFin] = useState("");
  const [simulationEnCours, setSimulationEnCours] = useState(false);
  const [resultats, setResultats] = useState<any>(null);

  const { data: simulations, refetch: refetchSimulations } = trpc.simulation.list.useQuery({ limit: 10 });
  const lancerSimulation = trpc.simulation.lancer.useMutation({
    onSuccess: (data) => {
      setResultats(data);
      setSimulationEnCours(false);
      refetchSimulations();
      toast.success("Simulation terminée avec succès");
    },
    onError: (error) => {
      setSimulationEnCours(false);
      toast.error("Erreur lors de la simulation: " + error.message);
    },
  });

  const handleLancerSimulation = () => {
    if (!dateDebut || !dateFin) {
      toast.error("Veuillez sélectionner une plage de dates");
      return;
    }
    setSimulationEnCours(true);
    setResultats(null);
    lancerSimulation.mutate({ environnement, dateDebut, dateFin });
  };

  const getActionBadge = (action: string) => {
    switch (action) {
      case "controle_documentaire":
        return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">Documentaire</Badge>;
      case "controle_physique":
        return <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200">Physique</Badge>;
      case "prelevement":
        return <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">Prélèvement</Badge>;
      case "controle_physique_et_prelevement":
        return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">Physique + Prélèvement</Badge>;
      default:
        return <Badge variant="outline" className="bg-gray-50 text-gray-700 border-gray-200">Aucune action</Badge>;
    }
  };

  const calculerPourcentage = (valeur: number, total: number) => {
    if (total === 0) return "0%";
    return ((valeur / total) * 100).toFixed(1) + "%";
  };

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Simulateur de Règles</h1>
          <p className="text-muted-foreground mt-1">
            Testez l'impact des règles métier sur les DUM existantes
          </p>
        </div>
      </div>

      {/* Formulaire de simulation */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Play className="h-5 w-5" />
            Nouvelle Simulation
          </CardTitle>
          <CardDescription>
            Sélectionnez un environnement et une plage de dates pour simuler l'application des règles
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label>Environnement</Label>
              <Select value={environnement} onValueChange={(v) => setEnvironnement(v as any)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="preproduction">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-yellow-500" />
                      Préproduction
                    </div>
                  </SelectItem>
                  <SelectItem value="production">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-green-500" />
                      Production
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Date de début</Label>
              <Input
                type="date"
                value={dateDebut}
                onChange={(e) => setDateDebut(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Date de fin</Label>
              <Input
                type="date"
                value={dateFin}
                onChange={(e) => setDateFin(e.target.value)}
              />
            </div>
            <div className="flex items-end">
              <Button
                onClick={handleLancerSimulation}
                disabled={simulationEnCours || !dateDebut || !dateFin}
                className="w-full"
              >
                {simulationEnCours ? (
                  <>
                    <Clock className="mr-2 h-4 w-4 animate-spin" />
                    Simulation en cours...
                  </>
                ) : (
                  <>
                    <Play className="mr-2 h-4 w-4" />
                    Lancer la simulation
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Résultats de la simulation */}
      {resultats && (
        <Tabs defaultValue="synthese" className="space-y-4">
          <TabsList>
            <TabsTrigger value="synthese" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Synthèse
            </TabsTrigger>
            <TabsTrigger value="details" className="flex items-center gap-2">
              <List className="h-4 w-4" />
              Liste des DUM ({resultats.nombreDumSimulees})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="synthese">
            <Card>
              <CardHeader>
                <CardTitle>Résultats de la Simulation</CardTitle>
                <CardDescription>
                  {resultats.nombreDumSimulees} DUM simulées sur la période sélectionnée
                </CardDescription>
              </CardHeader>
              <CardContent>
                {resultats.nombreDumSimulees === 0 ? (
                  <Alert>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      Aucune DUM trouvée pour la période sélectionnée
                    </AlertDescription>
                  </Alert>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    <Card className="border-blue-200 bg-blue-50">
                      <CardContent className="pt-4">
                        <div className="text-2xl font-bold text-blue-700">
                          {resultats.resultats.controle_documentaire}
                        </div>
                        <div className="text-sm text-blue-600">Contrôle documentaire</div>
                        <div className="text-xs text-blue-500 mt-1">
                          {calculerPourcentage(resultats.resultats.controle_documentaire, resultats.nombreDumSimulees)}
                        </div>
                      </CardContent>
                    </Card>
                    <Card className="border-orange-200 bg-orange-50">
                      <CardContent className="pt-4">
                        <div className="text-2xl font-bold text-orange-700">
                          {resultats.resultats.controle_physique}
                        </div>
                        <div className="text-sm text-orange-600">Contrôle physique</div>
                        <div className="text-xs text-orange-500 mt-1">
                          {calculerPourcentage(resultats.resultats.controle_physique, resultats.nombreDumSimulees)}
                        </div>
                      </CardContent>
                    </Card>
                    <Card className="border-purple-200 bg-purple-50">
                      <CardContent className="pt-4">
                        <div className="text-2xl font-bold text-purple-700">
                          {resultats.resultats.prelevement}
                        </div>
                        <div className="text-sm text-purple-600">Prélèvement</div>
                        <div className="text-xs text-purple-500 mt-1">
                          {calculerPourcentage(resultats.resultats.prelevement, resultats.nombreDumSimulees)}
                        </div>
                      </CardContent>
                    </Card>
                    <Card className="border-red-200 bg-red-50">
                      <CardContent className="pt-4">
                        <div className="text-2xl font-bold text-red-700">
                          {resultats.resultats.controle_physique_et_prelevement}
                        </div>
                        <div className="text-sm text-red-600">Physique + Prélèvement</div>
                        <div className="text-xs text-red-500 mt-1">
                          {calculerPourcentage(resultats.resultats.controle_physique_et_prelevement, resultats.nombreDumSimulees)}
                        </div>
                      </CardContent>
                    </Card>
                    <Card className="border-gray-200 bg-gray-50">
                      <CardContent className="pt-4">
                        <div className="text-2xl font-bold text-gray-700">
                          {resultats.resultats.aucune_action}
                        </div>
                        <div className="text-sm text-gray-600">Aucune action</div>
                        <div className="text-xs text-gray-500 mt-1">
                          {calculerPourcentage(resultats.resultats.aucune_action, resultats.nombreDumSimulees)}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="details">
            <Card>
              <CardHeader>
                <CardTitle>Détail par DUM</CardTitle>
                <CardDescription>
                  Résultat de la simulation pour chaque DUM
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>N° DUM</TableHead>
                      <TableHead>Importateur</TableHead>
                      <TableHead>Code SH</TableHead>
                      <TableHead>Pays Origine</TableHead>
                      <TableHead>Action Proposée</TableHead>
                      <TableHead>Règles Applicables</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {resultats.detailsParDum?.map((dum: any) => (
                      <TableRow key={dum.dumId}>
                        <TableCell className="font-mono">{dum.numeroDUM}</TableCell>
                        <TableCell>{dum.importateur}</TableCell>
                        <TableCell className="font-mono">{dum.codeSH}</TableCell>
                        <TableCell>{dum.paysOrigine}</TableCell>
                        <TableCell>{getActionBadge(dum.actionProposee)}</TableCell>
                        <TableCell>
                          {dum.reglesApplicables?.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {dum.reglesApplicables.map((regle: any) => (
                                <Badge key={regle.id} variant="secondary" className="text-xs">
                                  {regle.nom}
                                </Badge>
                              ))}
                            </div>
                          ) : (
                            <span className="text-muted-foreground text-sm">Aucune règle</span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}

      {/* Historique des simulations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Historique des Simulations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Environnement</TableHead>
                <TableHead>Période</TableHead>
                <TableHead>DUM Simulées</TableHead>
                <TableHead>Statut</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {simulations?.map((sim: any) => (
                <TableRow key={sim.id}>
                  <TableCell>
                    {new Date(sim.createdAt).toLocaleDateString("fr-FR", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </TableCell>
                  <TableCell>
                    <Badge variant={sim.environnement === "production" ? "default" : "secondary"}>
                      {sim.environnement === "production" ? "Production" : "Préproduction"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {new Date(sim.dateDebut).toLocaleDateString("fr-FR")} - {new Date(sim.dateFin).toLocaleDateString("fr-FR")}
                  </TableCell>
                  <TableCell>{sim.nombreDumSimulees || 0}</TableCell>
                  <TableCell>
                    {sim.statut === "termine" ? (
                      <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                        <CheckCircle className="mr-1 h-3 w-3" />
                        Terminé
                      </Badge>
                    ) : sim.statut === "erreur" ? (
                      <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
                        <XCircle className="mr-1 h-3 w-3" />
                        Erreur
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
                        <Clock className="mr-1 h-3 w-3" />
                        En cours
                      </Badge>
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {(!simulations || simulations.length === 0) && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                    Aucune simulation effectuée
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
