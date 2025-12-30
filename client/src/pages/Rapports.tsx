import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3, TrendingUp, Clock, CheckCircle2 } from "lucide-react";

export default function Rapports() {
  const { data: dums } = trpc.dums.list.useQuery();
  const { data: organismes } = trpc.organismes.list.useQuery();

  const stats = {
    total: dums?.length || 0,
    enAttente: dums?.filter(d => d.statut === "en_attente").length || 0,
    enCours: dums?.filter(d => d.statut === "affectee" || d.statut === "controle_documentaire" || d.statut === "controle_physique" || d.statut === "controle_analyse").length || 0,
    conformes: dums?.filter(d => d.statut === "conforme").length || 0,
    nonConformes: dums?.filter(d => d.statut === "non_conforme").length || 0,
    tauxConformite: dums && dums.length > 0 ? Math.round((dums.filter(d => d.statut === "conforme").length / dums.length) * 100) : 0,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Rapports et Statistiques</h1>
        <p className="text-muted-foreground mt-2">
          Vue d'ensemble des performances du système SCI
        </p>
      </div>

      {/* Statistiques globales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Total DUM
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Déclarations enregistrées
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Clock className="h-4 w-4" />
              En cours
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600">{stats.enCours}</div>
            <p className="text-xs text-muted-foreground mt-1">
              En traitement
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              Conformes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">{stats.conformes}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Validées et libérées
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Taux de conformité
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-600">{stats.tauxConformite}%</div>
            <p className="text-xs text-muted-foreground mt-1">
              Sur l'ensemble des DUM
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Répartition par statut */}
      <Card>
        <CardHeader>
          <CardTitle>Répartition par statut</CardTitle>
          <CardDescription>
            Distribution des DUM selon leur état d'avancement
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                <span>En attente</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-semibold">{stats.enAttente}</span>
                <span className="text-sm text-muted-foreground">
                  ({stats.total > 0 ? Math.round((stats.enAttente / stats.total) * 100) : 0}%)
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                <span>En cours de traitement</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-semibold">{stats.enCours}</span>
                <span className="text-sm text-muted-foreground">
                  ({stats.total > 0 ? Math.round((stats.enCours / stats.total) * 100) : 0}%)
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                <span>Conformes</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-semibold">{stats.conformes}</span>
                <span className="text-sm text-muted-foreground">
                  ({stats.total > 0 ? Math.round((stats.conformes / stats.total) * 100) : 0}%)
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                <span>Non conformes</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-semibold">{stats.nonConformes}</span>
                <span className="text-sm text-muted-foreground">
                  ({stats.total > 0 ? Math.round((stats.nonConformes / stats.total) * 100) : 0}%)
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Performance des organismes */}
      <Card>
        <CardHeader>
          <CardTitle>Performance des organismes</CardTitle>
          <CardDescription>
            Charge de travail actuelle par organisme de contrôle
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {organismes?.map((org) => (
              <div key={org.id} className="flex items-center justify-between">
                <div>
                  <div className="font-semibold">{org.nom}</div>
                  <div className="text-sm text-muted-foreground">{org.code}</div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-2xl font-bold">{org.chargeActuelle || 0}</div>
                    <div className="text-xs text-muted-foreground">DUM en cours</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
