import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Beaker, Search, Filter, CheckCircle2, XCircle, Clock, FileText } from "lucide-react";
import { toast as showToast } from "sonner";

export default function ControleAnalyse() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatut, setFilterStatut] = useState<string>("all");
  const [dateFrom, setDateFrom] = useState<Date | undefined>(undefined);
  const [dateTo, setDateTo] = useState<Date | undefined>(undefined);
  const [selectedControle, setSelectedControle] = useState<any>(null);
  const [showFormModal, setShowFormModal] = useState(false);
  
  const [formData, setFormData] = useState({
    resultat: "",
    rapportAnalyse: "",
    valeursAnalysees: "",
  });

  const utils = trpc.useUtils();
  const { data: controles, isLoading } = trpc.controlesAnalyse.list.useQuery();
  const { data: dums } = trpc.dums.list.useQuery({});

  const updateControleMutation = trpc.controlesAnalyse.update.useMutation({
    onSuccess: () => {
      showToast.success("Analyse mise à jour", {
        description: "Le résultat de l'analyse a été enregistré.",
      });
      utils.controlesAnalyse.list.invalidate();
      setShowFormModal(false);
      setSelectedControle(null);
      setFormData({ 
        resultat: "", 
        rapportAnalyse: "", 
        valeursAnalysees: "",
      });
    },
    onError: (error) => {
      showToast.error("Erreur", {
        description: error.message,
      });
    },
  });

  const handleSubmitResult = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedControle) return;

    updateControleMutation.mutate({
      id: selectedControle.id,
      data: {
        statut: "termine",
        resultat: formData.resultat as any,
        rapportAnalyse: formData.rapportAnalyse,
        valeursAnalysees: formData.valeursAnalysees,
        dateResultat: new Date(),
      },
    });
  };

  const openFormModal = (controle: any) => {
    setSelectedControle(controle);
    setFormData({
      resultat: controle.resultat || "",
      rapportAnalyse: controle.rapportAnalyse || "",
      valeursAnalysees: typeof controle.valeursAnalysees === 'string' ? controle.valeursAnalysees : JSON.stringify(controle.valeursAnalysees || {}),
    });
    setShowFormModal(true);
  };

  const filteredControles = controles?.filter((controle) => {
    const matchesSearch = controle.id.toString().includes(searchTerm) || 
                         controle.dumId.toString().includes(searchTerm) ||
                         controle.laboratoireNom.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatut = filterStatut === "all" || controle.statut === filterStatut;
    
    // Filtre par date
    let matchesDate = true;
    if (dateFrom || dateTo) {
      const controleDate = controle.dateEnvoi ? new Date(controle.dateEnvoi) : new Date(controle.createdAt);
      if (dateFrom && controleDate < dateFrom) matchesDate = false;
      if (dateTo) {
        const dateToEnd = new Date(dateTo);
        dateToEnd.setHours(23, 59, 59, 999);
        if (controleDate > dateToEnd) matchesDate = false;
      }
    }
    
    return matchesSearch && matchesStatut && matchesDate;
  });

  const getStatusBadge = (statut: string) => {
    switch (statut) {
      case "en_attente":
        return <Badge variant="secondary" className="flex items-center gap-1"><Clock className="h-3 w-3" /> En attente</Badge>;
      case "en_cours":
        return <Badge className="bg-blue-500 flex items-center gap-1"><Clock className="h-3 w-3" /> En cours</Badge>;
      case "termine":
        return <Badge variant="default" className="flex items-center gap-1"><CheckCircle2 className="h-3 w-3" /> Terminé</Badge>;
      case "annule":
        return <Badge variant="destructive" className="flex items-center gap-1"><XCircle className="h-3 w-3" /> Annulé</Badge>;
      default:
        return <Badge variant="outline">{statut}</Badge>;
    }
  };

  const getResultatBadge = (resultat: string | null) => {
    if (!resultat) return null;
    switch (resultat) {
      case "conforme":
        return <Badge className="bg-green-500 flex items-center gap-1"><CheckCircle2 className="h-3 w-3" /> Conforme</Badge>;
      case "non_conforme":
        return <Badge variant="destructive" className="flex items-center gap-1"><XCircle className="h-3 w-3" /> Non conforme</Badge>;
      case "limite":
        return <Badge className="bg-orange-500 flex items-center gap-1"><Clock className="h-3 w-3" /> Limite acceptable</Badge>;
      default:
        return <Badge variant="outline">{resultat}</Badge>;
    }
  };

  const getDumInfo = (dumId: number) => {
    return dums?.find(d => d.id === dumId);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Contrôle d'Analyse</h1>
        <p className="text-muted-foreground mt-2">
          Analyses en laboratoire des échantillons prélevés
        </p>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Total</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{controles?.length || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">En attente</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-600">
              {controles?.filter(c => c.statut === "en_attente").length || 0}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">En cours</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {controles?.filter(c => c.statut === "en_cours").length || 0}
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
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Rapports</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {controles?.filter(c => c.rapportAnalyse).length || 0}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Liste des analyses */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Beaker className="h-5 w-5" />
            Liste des analyses en laboratoire
          </CardTitle>
          <CardDescription>
            Analyses en attente, en cours et terminées
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Rechercher par ID, DUM ou laboratoire..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={filterStatut} onValueChange={setFilterStatut}>
              <SelectTrigger className="w-48">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Statut" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les statuts</SelectItem>
                <SelectItem value="en_attente">En attente</SelectItem>
                <SelectItem value="en_cours">En cours</SelectItem>
                <SelectItem value="termine">Terminé</SelectItem>
                <SelectItem value="annule">Annulé</SelectItem>
              </SelectContent>
            </Select>
            <DateRangePicker
              dateFrom={dateFrom}
              dateTo={dateTo}
              onDateFromChange={setDateFrom}
              onDateToChange={setDateTo}
              placeholder="Filtrer par date"
              className="w-64"
            />
          </div>

          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Chargement...</div>
          ) : filteredControles && filteredControles.length > 0 ? (
            <div className="space-y-4">
              {filteredControles.map((controle) => {
                const dumInfo = getDumInfo(controle.dumId);
                return (
                  <div key={controle.id} className="p-4 border rounded-lg hover:bg-accent transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold">Analyse #{controle.id}</h3>
                          {getStatusBadge(controle.statut)}
                          {getResultatBadge(controle.resultat)}
                          {controle.rapportAnalyse && (
                            <Badge variant="outline" className="flex items-center gap-1">
                              <FileText className="h-3 w-3" />
                              Rapport disponible
                            </Badge>
                          )}
                        </div>
                        
                        {dumInfo && (
                          <div className="text-sm text-muted-foreground space-y-1">
                            <p><strong>DUM:</strong> {dumInfo.numeroDUM}</p>
                            <p><strong>Importateur:</strong> {dumInfo.importateurNom}</p>
                            <p><strong>Marchandise:</strong> {dumInfo.descriptionMarchandise}</p>
                            <p><strong>Type d'analyse:</strong> {controle.typeAnalyse}</p>
                            <p><strong>Laboratoire:</strong> {controle.laboratoireNom}</p>
                            <p><strong>Date d'envoi:</strong> {new Date(controle.dateEnvoi).toLocaleDateString('fr-FR')}</p>
                            {controle.dateResultat && (
                              <p><strong>Date de résultat:</strong> {new Date(controle.dateResultat).toLocaleDateString('fr-FR')}</p>
                            )}
                          </div>
                        )}

                      </div>
                      
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => window.location.href = `/dum/${controle.dumId}`}
                        >
                          Voir DUM
                        </Button>
                        {(controle.statut === "en_attente" || controle.statut === "en_cours") && (
                          <Button
                            size="sm"
                            onClick={() => openFormModal(controle)}
                          >
                            Saisir résultat
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <Beaker className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Aucune analyse en laboratoire trouvée</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal de saisie du résultat */}
      <Dialog open={showFormModal} onOpenChange={setShowFormModal}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Saisir le résultat de l'analyse</DialogTitle>
            <DialogDescription>
              Analyse #{selectedControle?.id} - DUM {getDumInfo(selectedControle?.dumId)?.numeroDUM}
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleSubmitResult} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="resultat">Résultat de l'analyse *</Label>
              <Select 
                value={formData.resultat} 
                onValueChange={(value) => setFormData(prev => ({ ...prev, resultat: value }))}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner un résultat" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="conforme">✅ Conforme</SelectItem>
                  <SelectItem value="non_conforme">❌ Non conforme</SelectItem>
                  <SelectItem value="limite">⚠️ Limite acceptable</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="valeursAnalysees">Valeurs analysées *</Label>
              <Textarea
                id="valeursAnalysees"
                value={formData.valeursAnalysees}
                onChange={(e) => setFormData(prev => ({ ...prev, valeursAnalysees: e.target.value }))}
                placeholder="Ex: pH: 7.2, Température: 25°C, Humidité: 45%, Contaminants: 0.01%, Conformité: NM ISO 9001:2015"
                rows={4}
                required
              />
              <p className="text-xs text-muted-foreground">
                Indiquez les valeurs mesurées et la conformité aux normes (paramètres physico-chimiques, microbiologiques, normes de référence)
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="rapportAnalyse">Rapport d'analyse détaillé</Label>
              <Textarea
                id="rapportAnalyse"
                value={formData.rapportAnalyse}
                onChange={(e) => setFormData(prev => ({ ...prev, rapportAnalyse: e.target.value }))}
                placeholder="Rapport détaillé de l'analyse avec conclusions, recommandations et observations du laboratoire..."
                rows={5}
              />
              <p className="text-xs text-muted-foreground">
                Rapport complet du laboratoire avec méthodologie, résultats détaillés et conclusions
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={() => setShowFormModal(false)}>
                Annuler
              </Button>
              <Button type="submit" disabled={updateControleMutation.isPending}>
                {updateControleMutation.isPending ? "Enregistrement..." : "Enregistrer le résultat"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
