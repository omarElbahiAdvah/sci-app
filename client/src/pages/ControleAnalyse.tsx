import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Beaker } from "lucide-react";

export default function ControleAnalyse() {
  const { data: controles, isLoading } = trpc.controlesAnalyse.list.useQuery();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Contrôle d'Analyse</h1>
        <p className="text-muted-foreground mt-2">
          Analyses en laboratoire des échantillons
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">En cours</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {controles?.filter(c => c.statut === "en_cours").length || 0}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Terminées</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {controles?.filter(c => c.statut === "termine").length || 0}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Conformes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {controles?.filter(c => c.resultat === "conforme").length || 0}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Beaker className="h-5 w-5" />
            Liste des analyses
          </CardTitle>
          <CardDescription>
            Analyses en laboratoire en cours et terminées
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Chargement...</div>
          ) : controles && controles.length > 0 ? (
            <div className="space-y-4">
              {controles.map((controle) => (
                <div key={controle.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <div className="font-semibold">Analyse #{controle.id}</div>
                    <div className="text-sm text-muted-foreground mt-1">
                      DUM ID: {controle.dumId} | Laboratoire: {controle.laboratoireNom}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Type: {controle.typeAnalyse}
                    </div>
                    {controle.dateResultat && (
                      <div className="text-sm text-muted-foreground">
                        Résultat reçu le: {new Date(controle.dateResultat).toLocaleDateString()}
                      </div>
                    )}
                    {controle.rapportAnalyse && (
                      <div className="text-sm text-blue-600 mt-1">
                        ✓ Rapport disponible
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={controle.statut === "termine" ? "default" : "secondary"}>
                      {controle.statut}
                    </Badge>
                    {controle.resultat && (
                      <Badge variant={controle.resultat === "conforme" ? "default" : "destructive"}>
                        {controle.resultat}
                      </Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              Aucune analyse en laboratoire
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
