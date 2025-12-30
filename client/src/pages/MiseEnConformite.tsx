import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle } from "lucide-react";

export default function MiseEnConformite() {
  const { data: mises, isLoading } = trpc.misesEnConformite.list.useQuery();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Mise en Conformité</h1>
        <p className="text-muted-foreground mt-2">
          Gestion des non-conformités et actions correctives
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">En cours</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {mises?.filter(m => m.statut === "en_cours").length || 0}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Validées</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {mises?.filter(m => m.statut === "conforme").length || 0}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Rejetées</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {mises?.filter(m => m.statut === "non_conforme").length || 0}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            Liste des mises en conformité
          </CardTitle>
          <CardDescription>
            Actions correctives pour les non-conformités détectées
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Chargement...</div>
          ) : mises && mises.length > 0 ? (
            <div className="space-y-4">
              {mises.map((mise) => (
                <div key={mise.id} className="p-4 border rounded-lg">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="font-semibold">Mise en conformité #{mise.id}</div>
                      <div className="text-sm text-muted-foreground">
                        DUM ID: {mise.dumId} | Type: {mise.typeNonConformite}
                      </div>
                    </div>
                    <Badge variant={mise.statut === "conforme" ? "default" : mise.statut === "non_conforme" ? "destructive" : "secondary"}>
                      {mise.statut}
                    </Badge>
                  </div>
                  
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="font-semibold">Description:</span> {mise.descriptionNonConformite}
                    </div>
                    {mise.actionsCorrectives && (
                      <div>
                        <span className="font-semibold">Actions correctives:</span> {mise.actionsCorrectives}
                      </div>
                    )}
                    {mise.delaiConformite && (
                      <div>
                        <span className="font-semibold">Délai:</span> {new Date(mise.delaiConformite).toLocaleDateString()}
                      </div>
                    )}
                    {mise.dateVerification && (
                      <div className="text-green-600">
                        ✓ Vérifiée le {new Date(mise.dateVerification).toLocaleDateString()}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              Aucune mise en conformité
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
