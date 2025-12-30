import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Package } from "lucide-react";

export default function ControlePhysique() {
  const { data: controles, isLoading } = trpc.controlesPhysiques.list.useQuery();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Contrôle Physique</h1>
        <p className="text-muted-foreground mt-2">
          Inspection physique des marchandises
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Planifiés</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {controles?.filter(c => c.statut === "planifie").length || 0}
            </div>
          </CardContent>
        </Card>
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
            <CardTitle className="text-sm font-medium">Terminés</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {controles?.filter(c => c.statut === "termine").length || 0}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Échantillons</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {controles?.filter(c => c.echantillonsPrelevement).length || 0}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Liste des contrôles physiques
          </CardTitle>
          <CardDescription>
            Inspections physiques planifiées et réalisées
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
                    <div className="font-semibold">Contrôle #{controle.id}</div>
                    <div className="text-sm text-muted-foreground mt-1">
                      DUM ID: {controle.dumId} | Lieu: {controle.lieuVisite}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Date planifiée: {new Date(controle.datePlanifiee).toLocaleDateString()}
                    </div>
                    {controle.echantillonsPrelevement && (
                      <div className="text-sm text-blue-600 mt-1">
                        ✓ Échantillons prélevés ({controle.nombreEchantillons || 0})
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
              Aucun contrôle physique
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
