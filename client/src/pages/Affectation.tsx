import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast as showToast } from "sonner";
import { ClipboardList, Zap, Building2, TrendingUp, CheckCheck, History, Sparkles } from "lucide-react";
import { useState } from "react";

export default function Affectation() {
  const [scenario, setScenario] = useState<string>("rotation");
  const [isAffectingAll, setIsAffectingAll] = useState(false);
  
  const utils = trpc.useUtils();
  const { data: dumsEnAttente, isLoading } = trpc.dums.list.useQuery({
    statut: "en_attente",
  });

  const { data: organismes } = trpc.organismes.list.useQuery();
  // Récupérer l'historique via la liste des DUM récemment affectées
  const { data: dumsRecentes } = trpc.dums.list.useQuery({
    statut: "affectee",
    limit: 10,
  });

  const affecterMutation = trpc.dums.affecter.useMutation({
    onSuccess: (result: any) => {
      showToast.success("Affectation réussie", {
        description: `DUM affectée selon le scénario ${scenarioLabels[scenario as keyof typeof scenarioLabels]}`,
      });
      utils.dums.list.invalidate();
      utils.organismes.list.invalidate();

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

  const handleAffecterTout = async () => {
    if (!dumsEnAttente || dumsEnAttente.length === 0) {
      showToast.info("Aucune DUM à affecter");
      return;
    }

    setIsAffectingAll(true);
    let successCount = 0;
    let errorCount = 0;

    for (const dum of dumsEnAttente) {
      try {
        await affecterMutation.mutateAsync({
          dumId: dum.id,
          organismeId: 1,
          modeAffectation: scenario as any,
        });
        successCount++;
      } catch (error) {
        errorCount++;
      }
    }

    setIsAffectingAll(false);

    if (errorCount === 0) {
      showToast.success("Affectation en masse réussie", {
        description: `${successCount} DUM affectées avec succès selon le scénario ${scenarioLabels[scenario as keyof typeof scenarioLabels]}`,
      });
    } else {
      showToast.warning("Affectation en masse terminée avec erreurs", {
        description: `${successCount} DUM affectées, ${errorCount} erreurs`,
      });
    }
  };

  const scenarioLabels = {
    rotation: "Rotation équitable",
    charge: "Charge de travail",
    specialisation: "Spécialisation",
    risque: "Niveau de risque",
    geographique: "Proximité géographique",
  };

  const scenarioDescriptions = {
    rotation: "Les DUM sont affectées aux organismes de manière équitable en rotation circulaire.",
    charge: "Les DUM sont affectées à l'organisme ayant le moins de dossiers en cours pour équilibrer la charge.",
    specialisation: "Les DUM sont affectées selon la spécialisation de l'organisme (sanitaire, qualité, vétérinaire, pharmaceutique).",
    risque: "Les DUM à risque élevé sont affectées aux organismes les plus expérimentés et qualifiés.",
    geographique: "Les DUM sont affectées à l'organisme le plus proche du lieu de stockage pour optimiser les déplacements.",
  };

  const scenarioIcons = {
    rotation: "🔄",
    charge: "⚖️",
    specialisation: "🎯",
    risque: "⚠️",
    geographique: "📍",
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Affectation des DUM</h1>
        <p className="text-muted-foreground mt-2">
          Gérer l'affectation automatique des déclarations aux organismes de contrôle
        </p>
      </div>

      {/* Statistiques globales */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">En attente</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {dumsEnAttente?.length || 0}
            </div>
            <p className="text-xs text-muted-foreground">DUM à affecter</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Organismes actifs</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {organismes?.length || 0}
            </div>
            <p className="text-xs text-muted-foreground">Disponibles</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Scénario actif</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold flex items-center gap-2">
              <span>{scenarioIcons[scenario as keyof typeof scenarioIcons]}</span>
              <span>{scenarioLabels[scenario as keyof typeof scenarioLabels]}</span>
            </div>
          </CardContent>
        </Card>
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
            {dumsEnAttente && dumsEnAttente.length > 0 && (
              <Button
                onClick={handleAffecterTout}
                disabled={isAffectingAll || affecterMutation.isPending}
                className="whitespace-nowrap"
                size="lg"
              >
                <CheckCheck className="h-4 w-4 mr-2" />
                {isAffectingAll ? "Affectation en cours..." : "Affecter tout"}
              </Button>
            )}
          </div>
          <div className="mt-4 p-4 bg-muted rounded-lg">
            <p className="text-sm text-muted-foreground">
              <strong className="text-foreground">Comment ça marche :</strong>{" "}
              {scenarioDescriptions[scenario as keyof typeof scenarioDescriptions]}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Statistiques des organismes */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Charge des organismes
          </CardTitle>
          <CardDescription>
            État actuel de la charge de travail par organisme
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {organismes?.map((org) => (
              <div key={org.id} className="p-4 border rounded-lg">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <h3 className="font-semibold text-sm">{org.nom}</h3>
                    <Badge variant="outline" className="mt-1 text-xs">
                      {String(org.specialisations)}
                    </Badge>
                  </div>
                </div>
                <div className="mt-3">
                  <div className="flex items-baseline gap-2">
                    <div className="text-3xl font-bold">{org.chargeActuelle || 0}</div>
                    <div className="text-xs text-muted-foreground">DUM en cours</div>
                  </div>
                  <div className="mt-2 w-full bg-muted rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all"
                      style={{ width: `${Math.min(((org.chargeActuelle || 0) / 10) * 100, 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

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
                      {dum.scoreRisque && dum.scoreRisque >= 70 && (
                        <Badge className="bg-red-500">Risque élevé</Badge>
                      )}
                    </div>
                    <div className="mt-2 text-sm text-muted-foreground grid grid-cols-2 gap-2">
                      <p><strong>Importateur:</strong> {dum.importateurNom}</p>
                      <p><strong>Code SH:</strong> {dum.codeSH}</p>
                      <p className="col-span-2"><strong>Marchandise:</strong> {dum.descriptionMarchandise}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      onClick={() => handleAffecter(dum.id)}
                      disabled={affecterMutation.isPending || isAffectingAll}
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
              <p className="text-sm text-muted-foreground mt-2">
                Toutes les DUM ont été affectées aux organismes de contrôle
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Historique des affectations récentes */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="h-5 w-5" />
            Historique des affectations récentes
          </CardTitle>
          <CardDescription>
            Les 10 dernières affectations effectuées
          </CardDescription>
        </CardHeader>
        <CardContent>
          {dumsRecentes && dumsRecentes.length > 0 ? (
            <div className="space-y-3">
              {dumsRecentes.map((dum: any) => (
                <div key={dum.id} className="flex items-start gap-3 p-3 border rounded-lg text-sm">
                  <Sparkles className="h-4 w-4 text-blue-500 mt-0.5" />
                  <div className="flex-1">
                    <p className="font-medium">{dum.numeroDUM} - {dum.importateurNom}</p>
                    <p className="text-xs text-muted-foreground">
                      Affectée le {new Date(dum.dateReception).toLocaleString('fr-FR')}
                    </p>
                  </div>
                  <Badge variant="outline">{dum.organismeAffecte || "N/A"}</Badge>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <History className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Aucun historique d'affectation</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
