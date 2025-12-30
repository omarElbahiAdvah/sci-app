import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast as showToast } from "sonner";
import { ClipboardList, Zap, Building2, TrendingUp } from "lucide-react";
import { useState } from "react";

export default function Affectation() {
  const [scenario, setScenario] = useState<string>("rotation");
  
  const { data: dumsEnAttente, isLoading } = trpc.dums.list.useQuery({
    statut: "en_attente",
  });

  const { data: organismes } = trpc.organismes.list.useQuery();

  const affecterMutation = trpc.dums.affecter.useMutation({
    onSuccess: (result: any) => {
      showToast.success("Affectation réussie", {
        description: `DUM affectée selon le scénario ${scenario}`,
      });
    },
    onError: (error: any) => {
      showToast.error("Erreur d'affectation", {
        description: error.message,
      });
    },
  });

  const handleAffecter = (dumId: number) => {
    affecterMutation.mutate({
      dumId,
      organismeId: 1, // Sera déterminé par le moteur d'affectation
      modeAffectation: scenario as any,
    });
  };

  const scenarioLabels = {
    rotation: "Rotation équitable",
    charge: "Charge de travail",
    specialisation: "Spécialisation",
    risque: "Niveau de risque",
    geographique: "Proximité géographique",
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Affectation des DUM</h1>
        <p className="text-muted-foreground mt-2">
          Gérer l'affectation automatique des déclarations aux organismes de contrôle
        </p>
      </div>

      {/* Configuration du scénario */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Scénario d'affectation
          </CardTitle>
          <CardDescription>
            Choisissez le critère d'affectation automatique
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <Select value={scenario} onValueChange={setScenario}>
              <SelectTrigger className="w-full max-w-md">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="rotation">🔄 Rotation équitable</SelectItem>
                <SelectItem value="charge">⚖️ Charge de travail</SelectItem>
                <SelectItem value="specialisation">🎯 Spécialisation</SelectItem>
                <SelectItem value="risque">⚠️ Niveau de risque</SelectItem>
                <SelectItem value="geographique">📍 Proximité géographique</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="mt-4 p-4 bg-muted rounded-lg">
            <p className="text-sm text-muted-foreground">
              {scenario === "rotation" && "Les DUM sont affectées aux organismes de manière équitable en rotation."}
              {scenario === "charge" && "Les DUM sont affectées à l'organisme ayant le moins de dossiers en cours."}
              {scenario === "specialisation" && "Les DUM sont affectées selon la spécialisation de l'organisme."}
              {scenario === "risque" && "Les DUM à risque élevé sont affectées aux organismes les plus expérimentés."}
              {scenario === "geographique" && "Les DUM sont affectées à l'organisme le plus proche du lieu de stockage."}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Statistiques des organismes */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {organismes?.map((org) => (
          <Card key={org.id}>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Building2 className="h-4 w-4" />
                {org.nom}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold">{org.chargeActuelle || 0}</div>
                  <p className="text-xs text-muted-foreground">DUM en cours</p>
                </div>
                <Badge variant="outline">{String(org.specialisations)}</Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* File d'attente */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ClipboardList className="h-5 w-5" />
            File d'attente ({dumsEnAttente?.length || 0} DUM)
          </CardTitle>
          <CardDescription>
            DUM en attente d'affectation à un organisme de contrôle
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">
              Chargement...
            </div>
          ) : dumsEnAttente && dumsEnAttente.length > 0 ? (
            <div className="space-y-4">
              {dumsEnAttente.map((dum) => (
                <div
                  key={dum.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="font-semibold">{dum.numeroDUM}</h3>
                      <Badge variant="secondary">{dum.statut}</Badge>
                      {dum.prioritaire && (
                        <Badge variant="destructive">Prioritaire</Badge>
                      )}
                    </div>
                    <div className="mt-2 text-sm text-muted-foreground">
                      <p><strong>Importateur:</strong> {dum.importateurNom}</p>
                      <p><strong>Marchandise:</strong> {dum.descriptionMarchandise}</p>
                      <p><strong>Code SH:</strong> {dum.codeSH}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      onClick={() => handleAffecter(dum.id)}
                      disabled={affecterMutation.isPending}
                    >
                      <TrendingUp className="h-4 w-4 mr-2" />
                      Affecter
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <ClipboardList className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">Aucune DUM en attente d'affectation</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
