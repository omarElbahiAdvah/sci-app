import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileCheck } from "lucide-react";

export default function ControleDocumentaire() {
  const { data: controles, isLoading } = trpc.controlesDocumentaires.list.useQuery();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Contrôle Documentaire</h1>
        <p className="text-muted-foreground mt-2">
          Vérification des documents des déclarations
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
            <FileCheck className="h-5 w-5" />
            Liste des contrôles documentaires
          </CardTitle>
          <CardDescription>
            Contrôles documentaires en cours et terminés
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Chargement...</div>
          ) : controles && controles.length > 0 ? (
            <div className="space-y-4">
              {controles.map((controle) => (
                <div key={controle.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <div className="font-semibold">Contrôle #{controle.id}</div>
                    <div className="text-sm text-muted-foreground mt-1">
                      DUM ID: {controle.dumId} | Contrôleur ID: {controle.controleurId}
                    </div>
                    {controle.observations && (
                      <div className="text-sm text-muted-foreground mt-1">{controle.observations}</div>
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
              Aucun contrôle documentaire
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
