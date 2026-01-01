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
import { Package, Search, Filter, CheckCircle2, XCircle, Clock, AlertTriangle } from "lucide-react";
import { toast as showToast } from "sonner";

export default function ControlePhysique() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatut, setFilterStatut] = useState<string>("all");
  const [dateFrom, setDateFrom] = useState<Date | undefined>(undefined);
  const [dateTo, setDateTo] = useState<Date | undefined>(undefined);
  const [selectedControle, setSelectedControle] = useState<any>(null);
  const [showFormModal, setShowFormModal] = useState(false);
  
  const [formData, setFormData] = useState({
    resultat: "",
    observations: "",
    echantillonsPrelevement: false,
    nombreEchantillons: "",
    typeEchantillons: "",
  });

  const utils = trpc.useUtils();
  const { data: controles, isLoading } = trpc.controlesPhysiques.list.useQuery();
  const { data: dums } = trpc.dums.list.useQuery({});

  const updateControleMutation = trpc.controlesPhysiques.update.useMutation({
    onSuccess: () => {
      showToast.success("Contrôle mis à jour", {
        description: "Le résultat du contrôle physique a été enregistré.",
      });
      utils.controlesPhysiques.list.invalidate();
      setShowFormModal(false);
      setSelectedControle(null);
      setFormData({ 
        resultat: "", 
        observations: "", 
        echantillonsPrelevement: false,
        nombreEchantillons: "",
        typeEchantillons: "",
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
        observations: formData.observations,
        echantillonsPrelevement: formData.echantillonsPrelevement,
        nombreEchantillons: formData.echantillonsPrelevement ? parseInt(formData.nombreEchantillons) : undefined,
        typeEchantillons: formData.echantillonsPrelevement ? formData.typeEchantillons : undefined,
        dateRealisation: new Date(),
      },
    });
  };

  const openFormModal = (controle: any) => {
    setSelectedControle(controle);
    setFormData({
      resultat: controle.resultat || "",
      observations: controle.observations || "",
      echantillonsPrelevement: controle.echantillonsPrelevement || false,
      nombreEchantillons: controle.nombreEchantillons?.toString() || "",
      typeEchantillons: controle.typeEchantillons || "",
    });
    setShowFormModal(true);
  };

  const filteredControles = controles?.filter((controle) => {
    const matchesSearch = controle.id.toString().includes(searchTerm) || 
                         controle.dumId.toString().includes(searchTerm);
    const matchesStatut = filterStatut === "all" || controle.statut === filterStatut;
    
    // Filtre par date
    let matchesDate = true;
    if (dateFrom || dateTo) {
      const controleDate = controle.datePlanifiee ? new Date(controle.datePlanifiee) : new Date(controle.createdAt);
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
      case "planifie":
        return <Badge variant="secondary" className="flex items-center gap-1"><Clock className="h-3 w-3" /> Planifié</Badge>;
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
      case "analyse_requise":
        return <Badge className="bg-orange-500 flex items-center gap-1"><AlertTriangle className="h-3 w-3" /> Analyse requise</Badge>;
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
        <h1 className="text-3xl font-bold">Contrôle Physique</h1>
        <p className="text-muted-foreground mt-2">
          Inspection physique des marchandises et prélèvement d'échantillons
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
            <CardTitle className="text-sm font-medium">Planifiés</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-600">
              {controles?.filter(c => c.statut === "planifie").length || 0}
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
            <CardTitle className="text-sm font-medium">Échantillons</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {controles?.filter(c => c.echantillonsPrelevement).length || 0}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Liste des contrôles */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Liste des contrôles physiques
          </CardTitle>
          <CardDescription>
            Contrôles physiques planifiés, en cours et terminés
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Rechercher par ID contrôle ou ID DUM..."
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
                <SelectItem value="planifie">Planifié</SelectItem>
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
                          <h3 className="font-semibold">Contrôle #{controle.id}</h3>
                          {getStatusBadge(controle.statut)}
                          {getResultatBadge(controle.resultat)}
                          {controle.echantillonsPrelevement && (
                            <Badge variant="outline" className="flex items-center gap-1">
                              <Package className="h-3 w-3" />
                              {controle.nombreEchantillons} échantillon(s)
                            </Badge>
                          )}
                        </div>
                        
                        {dumInfo && (
                          <div className="text-sm text-muted-foreground space-y-1">
                            <p><strong>DUM:</strong> {dumInfo.numeroDUM}</p>
                            <p><strong>Importateur:</strong> {dumInfo.importateurNom}</p>
                            <p><strong>Marchandise:</strong> {dumInfo.descriptionMarchandise}</p>
                            <p><strong>Lieu de visite:</strong> {controle.lieuVisite}</p>
                            <p><strong>Date planifiée:</strong> {new Date(controle.datePlanifiee).toLocaleDateString('fr-FR')}</p>
                          </div>
                        )}
                        
                        {controle.observations && (
                          <div className="mt-2 text-sm text-muted-foreground">
                            <strong>Observations:</strong> {controle.observations}
                          </div>
                        )}
                        
                        {controle.typeEchantillons && (
                          <div className="mt-2 text-sm text-muted-foreground">
                            <strong>Type d'échantillons:</strong> {controle.typeEchantillons}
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
                        {(controle.statut === "planifie" || controle.statut === "en_cours") && (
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
              <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Aucun contrôle physique trouvé</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal de saisie du résultat */}
      <Dialog open={showFormModal} onOpenChange={setShowFormModal}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Saisir le résultat du contrôle physique</DialogTitle>
            <DialogDescription>
              Contrôle #{selectedControle?.id} - DUM {getDumInfo(selectedControle?.dumId)?.numeroDUM}
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleSubmitResult} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="resultat">Résultat du contrôle *</Label>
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
                  <SelectItem value="analyse_requise">🔬 Analyse en laboratoire requise</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="echantillonsPrelevement"
                  checked={formData.echantillonsPrelevement}
                  onChange={(e) => setFormData(prev => ({ ...prev, echantillonsPrelevement: e.target.checked }))}
                  className="h-4 w-4"
                />
                <Label htmlFor="echantillonsPrelevement" className="font-normal cursor-pointer">
                  Prélèvement d'échantillons effectué
                </Label>
              </div>

              {formData.echantillonsPrelevement && (
                <div className="pl-6 space-y-3 border-l-2 border-muted">
                  <div className="space-y-2">
                    <Label htmlFor="nombreEchantillons">Nombre d'échantillons *</Label>
                    <Input
                      id="nombreEchantillons"
                      type="number"
                      min="1"
                      value={formData.nombreEchantillons}
                      onChange={(e) => setFormData(prev => ({ ...prev, nombreEchantillons: e.target.value }))}
                      placeholder="Ex: 3"
                      required={formData.echantillonsPrelevement}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="typeEchantillons">Type d'échantillons *</Label>
                    <Input
                      id="typeEchantillons"
                      value={formData.typeEchantillons}
                      onChange={(e) => setFormData(prev => ({ ...prev, typeEchantillons: e.target.value }))}
                      placeholder="Ex: Échantillons de produit fini, matière première..."
                      required={formData.echantillonsPrelevement}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="observations">Observations</Label>
              <Textarea
                id="observations"
                value={formData.observations}
                onChange={(e) => setFormData(prev => ({ ...prev, observations: e.target.value }))}
                placeholder="Observations et commentaires sur l'inspection physique"
                rows={4}
              />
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
