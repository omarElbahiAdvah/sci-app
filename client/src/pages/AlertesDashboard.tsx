import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import {
  AlertTriangle,
  Shield,
  XCircle,
  TrendingUp,
  TrendingDown,
  BarChart3,
  Download,
  RefreshCw,
  Search,
  Calendar,
  Package,
  Globe,
  AlertCircle,
  CheckCircle,
  Clock,
  Filter
} from "lucide-react";

// Types pour les alertes
interface AlerteStats {
  total: number;
  interdits: number;
  restrictions: number;
  surveillances: number;
  alertes: number;
}

interface AlerteFrequente {
  codeSH: string;
  paysCode: string;
  ruleType: string;
  count: number;
  description: string;
  lastOccurrence: string;
}

export default function AlertesDashboard() {
  const [periode, setPeriode] = useState("30");
  const [filterType, setFilterType] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Queries
  const { data: validationHistory, refetch: refetchHistory, isLoading } = 
    trpc.validationHistory.list.useQuery({ 
      limit: 100,
      source: "formulaire"
    });

  const { data: crossValidationRules } = trpc.crossValidation.listRules.useQuery({});

  // Calculer les statistiques à partir de l'historique
  const calculateStats = (): AlerteStats => {
    if (!validationHistory) return { total: 0, interdits: 0, restrictions: 0, surveillances: 0, alertes: 0 };

    let interdits = 0;
    let restrictions = 0;
    let surveillances = 0;
    let alertes = 0;

    validationHistory.forEach((entry: any) => {
      if (entry.erreurs) {
        const erreurs = typeof entry.erreurs === 'string' ? JSON.parse(entry.erreurs) : entry.erreurs;
        Object.values(erreurs).forEach((err: any) => {
          if (typeof err === 'string') {
            if (err.toLowerCase().includes('interdit')) interdits++;
            else if (err.toLowerCase().includes('restriction')) restrictions++;
            else if (err.toLowerCase().includes('surveillance')) surveillances++;
            else alertes++;
          }
        });
      }
    });

    return {
      total: interdits + restrictions + surveillances + alertes,
      interdits,
      restrictions,
      surveillances,
      alertes
    };
  };

  // Calculer les combinaisons les plus fréquentes
  const calculateTopCombinations = (): AlerteFrequente[] => {
    if (!validationHistory) return [];

    const combinationMap = new Map<string, AlerteFrequente>();

    validationHistory.forEach((entry: any) => {
      if (entry.erreurs && entry.donneesValidees) {
        const donnees = typeof entry.donneesValidees === 'string' 
          ? JSON.parse(entry.donneesValidees) 
          : entry.donneesValidees;
        const erreurs = typeof entry.erreurs === 'string' 
          ? JSON.parse(entry.erreurs) 
          : entry.erreurs;

        const codeSH = donnees.codeSh || donnees.codeSH || "";
        const paysCode = donnees.paysOrigine || "";

        if (codeSH && paysCode && Object.keys(erreurs).length > 0) {
          const key = `${codeSH}-${paysCode}`;
          const existing = combinationMap.get(key);

          // Déterminer le type d'alerte
          let ruleType = "alerte";
          Object.values(erreurs).forEach((err: any) => {
            if (typeof err === 'string') {
              if (err.toLowerCase().includes('interdit')) ruleType = "interdit";
              else if (err.toLowerCase().includes('restriction') && ruleType !== "interdit") ruleType = "restriction";
              else if (err.toLowerCase().includes('surveillance') && ruleType !== "interdit" && ruleType !== "restriction") ruleType = "surveillance";
            }
          });

          if (existing) {
            existing.count++;
            existing.lastOccurrence = entry.createdAt;
          } else {
            combinationMap.set(key, {
              codeSH,
              paysCode,
              ruleType,
              count: 1,
              description: Object.values(erreurs)[0] as string || "Erreur de validation",
              lastOccurrence: entry.createdAt
            });
          }
        }
      }
    });

    return Array.from(combinationMap.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  };

  const stats = calculateStats();
  const topCombinations = calculateTopCombinations();

  // Filtrer les règles actives
  const activeRules = crossValidationRules?.filter((r: any) => r.actif) || [];

  const getRuleTypeBadge = (type: string) => {
    switch (type) {
      case 'interdit':
        return <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1" />Interdit</Badge>;
      case 'restriction':
        return <Badge className="bg-orange-500"><AlertTriangle className="w-3 h-3 mr-1" />Restriction</Badge>;
      case 'surveillance':
        return <Badge className="bg-blue-500"><Shield className="w-3 h-3 mr-1" />Surveillance</Badge>;
      case 'alerte':
        return <Badge className="bg-yellow-500 text-black"><AlertCircle className="w-3 h-3 mr-1" />Alerte</Badge>;
      default:
        return <Badge>{type}</Badge>;
    }
  };

  const exportToExcel = () => {
    // Créer le contenu CSV
    const headers = ["Code SH", "Pays", "Type", "Occurrences", "Description", "Dernière occurrence"];
    const rows = topCombinations.map(c => [
      c.codeSH,
      c.paysCode,
      c.ruleType,
      c.count.toString(),
      c.description.replace(/;/g, ","),
      new Date(c.lastOccurrence).toLocaleDateString("fr-FR")
    ]);

    const csv = [headers.join(";"), ...rows.map(r => r.join(";"))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `alertes_validation_${new Date().toISOString().split("T")[0]}.csv`;
    link.click();

    toast.success("Export réussi", { description: "Le fichier CSV a été téléchargé" });
  };

  return (
    <div className="container py-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Tableau de bord des Alertes</h1>
          <p className="text-muted-foreground">
            Analyse des alertes de validation croisée code SH / pays d'origine
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => refetchHistory()}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Actualiser
          </Button>
          <Button onClick={exportToExcel}>
            <Download className="w-4 h-4 mr-2" />
            Exporter Excel
          </Button>
        </div>
      </div>

      {/* Statistiques globales */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Total Alertes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Sur les {periode} derniers jours
            </p>
          </CardContent>
        </Card>

        <Card className="border-red-200 bg-red-50/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-red-700 flex items-center gap-2">
              <XCircle className="w-4 h-4" />
              Interdictions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-700">{stats.interdits}</div>
            <p className="text-xs text-red-600 mt-1">
              Combinaisons bloquées
            </p>
          </CardContent>
        </Card>

        <Card className="border-orange-200 bg-orange-50/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-orange-700 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              Restrictions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-orange-700">{stats.restrictions}</div>
            <p className="text-xs text-orange-600 mt-1">
              Nécessitent autorisation
            </p>
          </CardContent>
        </Card>

        <Card className="border-blue-200 bg-blue-50/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-blue-700 flex items-center gap-2">
              <Shield className="w-4 h-4" />
              Surveillances
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-700">{stats.surveillances}</div>
            <p className="text-xs text-blue-600 mt-1">
              Contrôle renforcé
            </p>
          </CardContent>
        </Card>

        <Card className="border-yellow-200 bg-yellow-50/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-yellow-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              Alertes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-yellow-700">{stats.alertes}</div>
            <p className="text-xs text-yellow-600 mt-1">
              Informatives
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="top" className="space-y-4">
        <TabsList>
          <TabsTrigger value="top">
            <TrendingUp className="w-4 h-4 mr-2" />
            Top Combinaisons
          </TabsTrigger>
          <TabsTrigger value="rules">
            <Shield className="w-4 h-4 mr-2" />
            Règles Actives
          </TabsTrigger>
          <TabsTrigger value="history">
            <Clock className="w-4 h-4 mr-2" />
            Historique
          </TabsTrigger>
        </TabsList>

        {/* Top des combinaisons alertées */}
        <TabsContent value="top" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Top 10 des combinaisons les plus alertées</CardTitle>
              <CardDescription>
                Combinaisons code SH / pays d'origine ayant généré le plus d'alertes
              </CardDescription>
            </CardHeader>
            <CardContent>
              {topCombinations.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <AlertCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Aucune alerte enregistrée pour cette période</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[60px]">#</TableHead>
                      <TableHead>Code SH</TableHead>
                      <TableHead>Pays</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead className="text-right">Occurrences</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Dernière alerte</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {topCombinations.map((combo, index) => (
                      <TableRow key={`${combo.codeSH}-${combo.paysCode}`}>
                        <TableCell className="font-bold">{index + 1}</TableCell>
                        <TableCell className="font-mono">{combo.codeSH}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{combo.paysCode}</Badge>
                        </TableCell>
                        <TableCell>{getRuleTypeBadge(combo.ruleType)}</TableCell>
                        <TableCell className="text-right font-bold">{combo.count}</TableCell>
                        <TableCell className="max-w-xs truncate">{combo.description}</TableCell>
                        <TableCell>
                          {new Date(combo.lastOccurrence).toLocaleDateString("fr-FR")}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Règles actives */}
        <TabsContent value="rules" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Règles de validation croisée actives</CardTitle>
              <CardDescription>
                {activeRules.length} règle(s) actuellement en vigueur
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Type</TableHead>
                    <TableHead>Pattern Code SH</TableHead>
                    <TableHead>Pays/Groupe</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Référence</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {activeRules.map((rule: any) => (
                    <TableRow key={rule.id}>
                      <TableCell>{getRuleTypeBadge(rule.ruleType)}</TableCell>
                      <TableCell className="font-mono">{rule.codeSHPattern || "*"}</TableCell>
                      <TableCell>
                        {rule.paysCode && <Badge variant="outline">{rule.paysCode}</Badge>}
                        {rule.paysGroupe && <Badge variant="secondary">{rule.paysGroupe}</Badge>}
                        {!rule.paysCode && !rule.paysGroupe && <span className="text-muted-foreground">Tous</span>}
                      </TableCell>
                      <TableCell className="max-w-xs truncate">{rule.description}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {rule.motifReglementaire || "-"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Historique détaillé */}
        <TabsContent value="history" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Historique des validations</CardTitle>
                  <CardDescription>
                    Détail des tentatives de validation ayant généré des alertes
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Select value={filterType} onValueChange={setFilterType}>
                    <SelectTrigger className="w-[150px]">
                      <SelectValue placeholder="Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tous les types</SelectItem>
                      <SelectItem value="interdit">Interdictions</SelectItem>
                      <SelectItem value="restriction">Restrictions</SelectItem>
                      <SelectItem value="surveillance">Surveillances</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="text-center py-8">Chargement...</div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Code SH</TableHead>
                      <TableHead>Pays</TableHead>
                      <TableHead>Importateur</TableHead>
                      <TableHead>Erreurs</TableHead>
                      <TableHead>Statut</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {validationHistory?.slice(0, 20).map((entry: any) => {
                      const donnees = typeof entry.donneesValidees === 'string' 
                        ? JSON.parse(entry.donneesValidees) 
                        : entry.donneesValidees;
                      const erreurs = entry.erreurs 
                        ? (typeof entry.erreurs === 'string' ? JSON.parse(entry.erreurs) : entry.erreurs)
                        : {};
                      
                      return (
                        <TableRow key={entry.id}>
                          <TableCell>
                            {new Date(entry.createdAt).toLocaleDateString("fr-FR", {
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit"
                            })}
                          </TableCell>
                          <TableCell className="font-mono">
                            {donnees?.codeSh || donnees?.codeSH || "-"}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              {donnees?.paysOrigine || "-"}
                            </Badge>
                          </TableCell>
                          <TableCell className="max-w-[150px] truncate">
                            {donnees?.importateur || "-"}
                          </TableCell>
                          <TableCell>
                            <span className="text-sm text-red-600">
                              {Object.keys(erreurs).length} erreur(s)
                            </span>
                          </TableCell>
                          <TableCell>
                            {entry.succes ? (
                              <Badge className="bg-green-500">
                                <CheckCircle className="w-3 h-3 mr-1" />
                                Validé
                              </Badge>
                            ) : (
                              <Badge variant="destructive">
                                <XCircle className="w-3 h-3 mr-1" />
                                Rejeté
                              </Badge>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Recommandations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-yellow-500" />
            Recommandations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {topCombinations.slice(0, 4).map((combo, index) => (
              <div key={index} className="p-4 border rounded-lg bg-muted/30">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium">
                      Code SH {combo.codeSH} + {combo.paysCode}
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">
                      {combo.count} occurrence(s) - {combo.description}
                    </p>
                  </div>
                  {getRuleTypeBadge(combo.ruleType)}
                </div>
                <div className="mt-3 text-sm">
                  <p className="text-blue-600">
                    💡 Recommandation : Vérifier les documents d'origine et les certificats requis avant import.
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
