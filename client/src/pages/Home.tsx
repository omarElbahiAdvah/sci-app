import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { FileText, CheckCircle, XCircle, Clock, TrendingUp, RefreshCw, AlertTriangle } from "lucide-react";
import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Home() {
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(new Date());
  
  const utils = trpc.useUtils();
  const { data: stats, isLoading: statsLoading } = trpc.dums.statistiques.useQuery();
  const { data: dumsRecentes, isLoading: dumsLoading } = trpc.dums.recentes.useQuery({ limit: 5 });
  const { data: organismesStats } = trpc.organismes.statistiques.useQuery();
  const { data: allDums } = trpc.dums.list.useQuery({});

  // Rafraîchissement automatique toutes les 30 secondes
  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      utils.dums.statistiques.invalidate();
      utils.dums.recentes.invalidate();
      utils.organismes.statistiques.invalidate();
      utils.dums.list.invalidate();
      setLastUpdate(new Date());
    }, 30000); // 30 secondes

    return () => clearInterval(interval);
  }, [autoRefresh, utils]);

  // Calculer les DUM urgentes (en attente depuis plus de 3 jours)
  const dumsUrgentes = allDums?.filter(dum => {
    if (dum.statut !== 'en_attente') return false;
    const daysSinceReception = Math.floor(
      (Date.now() - new Date(dum.dateReception).getTime()) / (1000 * 60 * 60 * 24)
    );
    return daysSinceReception > 3;
  }) || [];

  // Calculer les délais dépassés (DUM en cours depuis plus de 7 jours)
  const delaisDepasses = allDums?.filter(dum => {
    if (dum.statut === 'en_attente' || dum.statut === 'conforme') return false;
    const daysSinceAffectation = dum.dateAffectation
      ? Math.floor((Date.now() - new Date(dum.dateAffectation).getTime()) / (1000 * 60 * 60 * 24))
      : 0;
    return daysSinceAffectation > 7;
  }) || [];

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
      {/* En-tête avec contrôle de rafraîchissement */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Tableau de bord</h1>
          <p className="text-muted-foreground mt-1">
            Vue d'ensemble du système de contrôle à l'importation
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Switch
              id="auto-refresh"
              checked={autoRefresh}
              onCheckedChange={setAutoRefresh}
            />
            <Label htmlFor="auto-refresh" className="text-sm cursor-pointer">
              Rafraîchissement auto
            </Label>
          </div>
          <div className="text-sm text-muted-foreground flex items-center gap-2">
            <RefreshCw className="h-4 w-4" />
            {lastUpdate.toLocaleTimeString('fr-FR')}
          </div>
        </div>
      </div>

      {/* Alertes visuelles */}
      {(dumsUrgentes.length > 0 || delaisDepasses.length > 0) && (
        <div className="grid gap-4 md:grid-cols-2">
          {dumsUrgentes.length > 0 && (
            <Card className="border-orange-500 bg-orange-50 dark:bg-orange-950">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2 text-orange-700 dark:text-orange-300">
                  <AlertTriangle className="h-4 w-4" />
                  DUM urgentes
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-700 dark:text-orange-300">
                  {dumsUrgentes.length}
                </div>
                <p className="text-xs text-orange-600 dark:text-orange-400 mt-1">
                  En attente depuis plus de 3 jours
                </p>
                <Link href="/liste-dum">
                  <Button variant="outline" size="sm" className="mt-3 w-full">
                    Voir les DUM urgentes
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}
          {delaisDepasses.length > 0 && (
            <Card className="border-red-500 bg-red-50 dark:bg-red-950">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2 text-red-700 dark:text-red-300">
                  <Clock className="h-4 w-4" />
                  Délais dépassés
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-700 dark:text-red-300">
                  {delaisDepasses.length}
                </div>
                <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                  En cours depuis plus de 7 jours
                </p>
                <Link href="/liste-dum">
                  <Button variant="outline" size="sm" className="mt-3 w-full">
                    Voir les délais dépassés
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </div>
      )}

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
