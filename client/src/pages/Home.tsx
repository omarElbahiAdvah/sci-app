import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { FileText, CheckCircle, XCircle, Clock, TrendingUp } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Home() {
  const { data: stats, isLoading: statsLoading } = trpc.dums.statistiques.useQuery();
  const { data: dumsRecentes, isLoading: dumsLoading } = trpc.dums.recentes.useQuery({ limit: 5 });
  const { data: organismesStats } = trpc.organismes.statistiques.useQuery();

  const getStatusBadgeClass = (statut: string) => {
    const statusMap: Record<string, string> = {
      en_attente: "status-en-attente",
      affectee: "status-affectee",
      conforme: "status-conforme",
      non_conforme: "status-non-conforme",
      controle_documentaire: "status-controle-documentaire",
      controle_physique: "status-controle-physique",
      controle_analyse: "status-controle-analyse",
      mise_en_conformite: "status-mise-en-conformite",
    };
    return statusMap[statut] || "status-en-cours";
  };

  const getStatusLabel = (statut: string) => {
    const labels: Record<string, string> = {
      en_attente: "En attente",
      affectee: "Affectée",
      conforme: "Conforme",
      non_conforme: "Non conforme",
      controle_documentaire: "Contrôle documentaire",
      controle_physique: "Contrôle physique",
      controle_analyse: "Contrôle analyse",
      mise_en_conformite: "Mise en conformité",
      enlevement_conditionne: "Enlèvement conditionné",
    };
    return labels[statut] || statut;
  };

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div>
        <h1 className="text-3xl font-bold">Tableau de bord</h1>
        <p className="text-muted-foreground mt-1">
          Vue d'ensemble du système de contrôle à l'importation
        </p>
      </div>

      {/* Statistiques principales */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total DUM</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statsLoading ? "..." : stats?.total || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Déclarations enregistrées
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">En attente</CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statsLoading ? "..." : stats?.enAttente || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              À affecter
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conformes</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statsLoading ? "..." : stats?.conformes || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Validées
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Non conformes</CardTitle>
            <XCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statsLoading ? "..." : stats?.nonConformes || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Rejetées
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Contenu principal */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* DUM récentes */}
        <Card>
          <CardHeader>
            <CardTitle>DUM récentes</CardTitle>
            <CardDescription>
              Les 5 dernières déclarations reçues
            </CardDescription>
          </CardHeader>
          <CardContent>
            {dumsLoading ? (
              <div className="text-center py-8 text-muted-foreground">
                Chargement...
              </div>
            ) : dumsRecentes && dumsRecentes.length > 0 ? (
              <div className="space-y-4">
                {dumsRecentes.map((dum) => (
                  <div
                    key={dum.id}
                    className="flex items-start justify-between border-b border-border pb-4 last:border-0 last:pb-0"
                  >
                    <div className="space-y-1">
                      <Link href={`/dum/${dum.id}`}>
                        <a className="font-medium hover:underline">
                          {dum.numeroDUM}
                        </a>
                      </Link>
                      <p className="text-sm text-muted-foreground">
                        {dum.importateurNom}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(dum.dateReception).toLocaleDateString("fr-FR", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                    <span className={`status-badge ${getStatusBadgeClass(dum.statut)}`}>
                      {getStatusLabel(dum.statut)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                Aucune DUM enregistrée
              </div>
            )}
            <div className="mt-4">
              <Link href="/reception">
                <Button variant="outline" className="w-full">
                  Voir toutes les DUM
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Charge des organismes */}
        <Card>
          <CardHeader>
            <CardTitle>Charge des organismes</CardTitle>
            <CardDescription>
              Nombre de DUM en cours par organisme
            </CardDescription>
          </CardHeader>
          <CardContent>
            {organismesStats && organismesStats.length > 0 ? (
              <div className="space-y-4">
                {organismesStats.slice(0, 5).map((org) => (
                  <div
                    key={org.id}
                    className="flex items-center justify-between"
                  >
                    <div className="space-y-1">
                      <p className="font-medium">{org.nom}</p>
                      <p className="text-xs text-muted-foreground capitalize">
                        {org.type}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <TrendingUp className="h-4 w-4 text-muted-foreground" />
                      <span className="text-lg font-semibold">
                        {org.chargeActuelle}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                Aucun organisme enregistré
              </div>
            )}
            <div className="mt-4">
              <Link href="/organismes">
                <Button variant="outline" className="w-full">
                  Gérer les organismes
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Actions rapides */}
      <Card>
        <CardHeader>
          <CardTitle>Actions rapides</CardTitle>
          <CardDescription>
            Accès rapide aux fonctionnalités principales
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <Link href="/reception">
              <Button variant="outline" className="w-full justify-start gap-2 h-auto py-4">
                <FileText className="h-5 w-5" />
                <div className="text-left">
                  <div className="font-medium">Nouvelle DUM</div>
                  <div className="text-xs text-muted-foreground">
                    Enregistrer une déclaration
                  </div>
                </div>
              </Button>
            </Link>
            
            <Link href="/affectation">
              <Button variant="outline" className="w-full justify-start gap-2 h-auto py-4">
                <TrendingUp className="h-5 w-5" />
                <div className="text-left">
                  <div className="font-medium">Affectation</div>
                  <div className="text-xs text-muted-foreground">
                    Affecter aux organismes
                  </div>
                </div>
              </Button>
            </Link>
            
            <Link href="/rapports">
              <Button variant="outline" className="w-full justify-start gap-2 h-auto py-4">
                <FileText className="h-5 w-5" />
                <div className="text-left">
                  <div className="font-medium">Rapports</div>
                  <div className="text-xs text-muted-foreground">
                    Consulter les statistiques
                  </div>
                </div>
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
