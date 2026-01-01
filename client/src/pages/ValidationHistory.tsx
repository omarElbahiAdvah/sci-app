import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  AlertTriangle, 
  BarChart3, 
  Clock, 
  FileText, 
  Filter, 
  RefreshCw,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  XCircle,
  Info,
  Calendar,
  Hash,
  Globe,
  DollarSign,
  Scale,
  FileWarning,
  Lightbulb
} from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

// Icônes pour les catégories d'erreurs
const categoryIcons: Record<string, React.ElementType> = {
  ICE: Hash,
  CodeSH: FileText,
  Pays: Globe,
  Valeur: DollarSign,
  Poids: Scale,
  Date: Calendar,
  Incoterm: FileWarning,
  Autre: AlertCircle,
};

// Couleurs pour les catégories
const categoryColors: Record<string, string> = {
  ICE: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  CodeSH: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  Pays: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  Valeur: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  Poids: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
  Date: "bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200",
  Incoterm: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200",
  Autre: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200",
};

export default function ValidationHistory() {
  const [sourceFilter, setSourceFilter] = useState<string>("all");
  const [activeTab, setActiveTab] = useState("statistiques");

  // Récupérer les statistiques
  const { data: stats, isLoading: statsLoading, refetch: refetchStats } = trpc.validationHistory.stats.useQuery();
  
  // Récupérer les erreurs fréquentes
  const { data: erreursFrequentes, isLoading: erreursLoading } = trpc.validationHistory.erreursFrequentes.useQuery({ limit: 10 });
  
  // Récupérer l'historique récent
  const { data: historique, isLoading: historiqueLoading } = trpc.validationHistory.list.useQuery({
    source: sourceFilter !== "all" ? sourceFilter : undefined,
    limit: 50,
  });

  const handleRefresh = () => {
    refetchStats();
  };

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold">Historique des Validations</h1>
          <p className="text-muted-foreground mt-2">
            Analyse des tentatives de validation échouées et erreurs fréquentes
          </p>
        </div>
        <Button variant="outline" onClick={handleRefresh}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Actualiser
        </Button>
      </div>

      {/* Onglets */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="statistiques" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Statistiques
          </TabsTrigger>
          <TabsTrigger value="erreurs" className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4" />
            Erreurs fréquentes
          </TabsTrigger>
          <TabsTrigger value="historique" className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Historique détaillé
          </TabsTrigger>
        </TabsList>

        {/* Onglet Statistiques */}
        <TabsContent value="statistiques" className="space-y-6">
          {statsLoading ? (
            <div className="flex items-center justify-center py-12">
              <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : stats ? (
            <>
              {/* Cartes de résumé */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Total tentatives échouées</CardDescription>
                    <CardTitle className="text-3xl">{stats.total}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <XCircle className="h-4 w-4 mr-1 text-red-500" />
                      Validations rejetées
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Total erreurs détectées</CardDescription>
                    <CardTitle className="text-3xl">{stats.totalErreurs}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <AlertCircle className="h-4 w-4 mr-1 text-orange-500" />
                      Erreurs cumulées
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Moyenne erreurs/tentative</CardDescription>
                    <CardTitle className="text-3xl">{stats.moyenneErreursParTentative}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <TrendingUp className="h-4 w-4 mr-1 text-blue-500" />
                      Erreurs par soumission
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Sources principales</CardDescription>
                    <CardTitle className="text-3xl">
                      {Object.keys(stats.parSource).length}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <FileText className="h-4 w-4 mr-1 text-purple-500" />
                      Types de saisie
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Répartition par source */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Filter className="h-5 w-5" />
                    Répartition par source
                  </CardTitle>
                  <CardDescription>
                    Nombre de tentatives échouées par type de saisie
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <FileText className="h-5 w-5 text-blue-600" />
                          <span className="font-medium">Saisie manuelle</span>
                        </div>
                        <span className="text-2xl font-bold text-blue-600">
                          {stats.parSource.manuel || 0}
                        </span>
                      </div>
                    </div>
                    <div className="p-4 rounded-lg bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Globe className="h-5 w-5 text-green-600" />
                          <span className="font-medium">Import PortNet</span>
                        </div>
                        <span className="text-2xl font-bold text-green-600">
                          {stats.parSource.portnet || 0}
                        </span>
                      </div>
                    </div>
                    <div className="p-4 rounded-lg bg-purple-50 dark:bg-purple-950 border border-purple-200 dark:border-purple-800">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <FileWarning className="h-5 w-5 text-purple-600" />
                          <span className="font-medium">Import CSV</span>
                        </div>
                        <span className="text-2xl font-bold text-purple-600">
                          {stats.parSource.csv_import || 0}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Répartition par catégorie d'erreur */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5" />
                    Répartition par catégorie d'erreur
                  </CardTitle>
                  <CardDescription>
                    Types d'erreurs les plus fréquentes
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {Object.entries(stats.parCategorie).map(([category, count]) => {
                      const Icon = categoryIcons[category] || AlertCircle;
                      const colorClass = categoryColors[category] || categoryColors.Autre;
                      return (
                        <div
                          key={category}
                          className={`p-4 rounded-lg ${colorClass} flex items-center justify-between`}
                        >
                          <div className="flex items-center gap-2">
                            <Icon className="h-5 w-5" />
                            <span className="font-medium">{category}</span>
                          </div>
                          <span className="text-xl font-bold">{count as number}</span>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              {/* Évolution par jour */}
              {stats.evolutionParJour && stats.evolutionParJour.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <TrendingUp className="h-5 w-5" />
                      Évolution récente
                    </CardTitle>
                    <CardDescription>
                      Nombre de tentatives échouées par jour
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-end gap-2 h-32">
                      {stats.evolutionParJour.map((jour: any, index: number) => {
                        const maxCount = Math.max(...stats.evolutionParJour.map((j: any) => j.count));
                        const height = maxCount > 0 ? (jour.count / maxCount) * 100 : 0;
                        return (
                          <div key={index} className="flex-1 flex flex-col items-center gap-1">
                            <span className="text-xs font-medium">{jour.count}</span>
                            <div
                              className="w-full bg-primary/80 rounded-t"
                              style={{ height: `${Math.max(height, 5)}%` }}
                            />
                            <span className="text-xs text-muted-foreground">
                              {format(new Date(jour.date), "dd/MM", { locale: fr })}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              )}
            </>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <Info className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">Aucune donnée disponible</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Onglet Erreurs fréquentes */}
        <TabsContent value="erreurs" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-orange-500" />
                Top 10 des erreurs les plus fréquentes
              </CardTitle>
              <CardDescription>
                Erreurs récurrentes dans les 100 dernières tentatives de validation
              </CardDescription>
            </CardHeader>
            <CardContent>
              {erreursLoading ? (
                <div className="flex items-center justify-center py-12">
                  <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : erreursFrequentes && erreursFrequentes.length > 0 ? (
                <div className="space-y-4">
                  {erreursFrequentes.map((erreur: any, index: number) => (
                    <div
                      key={index}
                      className="p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge variant="outline" className="font-mono">
                              {erreur.code}
                            </Badge>
                            <Badge variant="secondary">
                              {erreur.count} occurrence{erreur.count > 1 ? "s" : ""}
                            </Badge>
                          </div>
                          <p className="text-sm font-medium text-red-600 dark:text-red-400">
                            {erreur.message}
                          </p>
                          {erreur.suggestion && (
                            <div className="flex items-start gap-2 mt-2 p-2 bg-blue-50 dark:bg-blue-950 rounded">
                              <Lightbulb className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                              <p className="text-xs text-blue-700 dark:text-blue-300">
                                {erreur.suggestion}
                              </p>
                            </div>
                          )}
                        </div>
                        <div className="ml-4 flex items-center">
                          <div className="w-16 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-red-500 rounded-full"
                              style={{
                                width: `${Math.min((erreur.count / (erreursFrequentes[0]?.count || 1)) * 100, 100)}%`,
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-12 text-center">
                  <CheckCircle className="h-12 w-12 mx-auto text-green-500 mb-4" />
                  <p className="text-muted-foreground">Aucune erreur fréquente détectée</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recommandations */}
          {erreursFrequentes && erreursFrequentes.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="h-5 w-5 text-yellow-500" />
                  Recommandations
                </CardTitle>
                <CardDescription>
                  Actions suggérées pour réduire les erreurs de validation
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {erreursFrequentes.slice(0, 3).map((erreur: any, index: number) => (
                    <div key={index} className="flex items-start gap-3 p-3 bg-yellow-50 dark:bg-yellow-950 rounded-lg border border-yellow-200 dark:border-yellow-800">
                      <div className="flex items-center justify-center w-6 h-6 rounded-full bg-yellow-500 text-white text-sm font-bold flex-shrink-0">
                        {index + 1}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                          Erreur "{erreur.code}" ({erreur.count} fois)
                        </p>
                        <p className="text-xs text-yellow-700 dark:text-yellow-300 mt-1">
                          {erreur.suggestion || "Vérifiez le format et les valeurs saisies pour ce champ."}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Onglet Historique détaillé */}
        <TabsContent value="historique" className="space-y-6">
          {/* Filtres */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Filter className="h-5 w-5" />
                Filtres
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4">
                <div className="w-48">
                  <Select value={sourceFilter} onValueChange={setSourceFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="Source" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Toutes les sources</SelectItem>
                      <SelectItem value="manuel">Saisie manuelle</SelectItem>
                      <SelectItem value="portnet">Import PortNet</SelectItem>
                      <SelectItem value="csv_import">Import CSV</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Liste des tentatives */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Tentatives récentes
              </CardTitle>
              <CardDescription>
                50 dernières tentatives de validation échouées
              </CardDescription>
            </CardHeader>
            <CardContent>
              {historiqueLoading ? (
                <div className="flex items-center justify-center py-12">
                  <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : historique && historique.length > 0 ? (
                <div className="space-y-4">
                  {historique.map((item: any) => (
                    <div
                      key={item.id}
                      className="p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <Badge
                            variant={
                              item.source === "manuel"
                                ? "default"
                                : item.source === "portnet"
                                ? "secondary"
                                : "outline"
                            }
                          >
                            {item.source === "manuel"
                              ? "Saisie manuelle"
                              : item.source === "portnet"
                              ? "PortNet"
                              : "CSV"}
                          </Badge>
                          <Badge variant="destructive">
                            {item.nombreErreurs} erreur{item.nombreErreurs > 1 ? "s" : ""}
                          </Badge>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {format(new Date(item.createdAt), "dd/MM/yyyy HH:mm", { locale: fr })}
                        </span>
                      </div>

                      {/* Catégories d'erreurs */}
                      <div className="flex flex-wrap gap-1 mb-3">
                        {item.erreursICE && (
                          <Badge variant="outline" className="text-xs">
                            <Hash className="h-3 w-3 mr-1" /> ICE
                          </Badge>
                        )}
                        {item.erreursCodeSH && (
                          <Badge variant="outline" className="text-xs">
                            <FileText className="h-3 w-3 mr-1" /> Code SH
                          </Badge>
                        )}
                        {item.erreursPays && (
                          <Badge variant="outline" className="text-xs">
                            <Globe className="h-3 w-3 mr-1" /> Pays
                          </Badge>
                        )}
                        {item.erreursValeur && (
                          <Badge variant="outline" className="text-xs">
                            <DollarSign className="h-3 w-3 mr-1" /> Valeur
                          </Badge>
                        )}
                        {item.erreursPoids && (
                          <Badge variant="outline" className="text-xs">
                            <Scale className="h-3 w-3 mr-1" /> Poids
                          </Badge>
                        )}
                        {item.erreursDate && (
                          <Badge variant="outline" className="text-xs">
                            <Calendar className="h-3 w-3 mr-1" /> Date
                          </Badge>
                        )}
                        {item.erreursIncoterm && (
                          <Badge variant="outline" className="text-xs">
                            <FileWarning className="h-3 w-3 mr-1" /> Incoterm
                          </Badge>
                        )}
                      </div>

                      {/* Détail des erreurs */}
                      <div className="space-y-2">
                        {(item.erreurs as any[])?.slice(0, 3).map((erreur: any, idx: number) => (
                          <div key={idx} className="flex items-start gap-2 text-sm">
                            <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                            <span className="text-red-600 dark:text-red-400">
                              <span className="font-mono text-xs bg-red-100 dark:bg-red-900 px-1 rounded mr-1">
                                {erreur.field}
                              </span>
                              {erreur.message}
                            </span>
                          </div>
                        ))}
                        {(item.erreurs as any[])?.length > 3 && (
                          <p className="text-xs text-muted-foreground ml-6">
                            + {(item.erreurs as any[]).length - 3} autre(s) erreur(s)
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-12 text-center">
                  <CheckCircle className="h-12 w-12 mx-auto text-green-500 mb-4" />
                  <p className="text-muted-foreground">Aucune tentative échouée enregistrée</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
