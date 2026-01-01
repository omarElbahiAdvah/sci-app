import { trpc } from "@/lib/trpc";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast as showToast } from "sonner";
import { AlertTriangle, Search, Plus, CheckCircle, XCircle, Clock, FileText } from "lucide-react";
import { useState } from "react";

export default function MiseEnConformite() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statutFilter, setStatutFilter] = useState<string>("tous");
  const [typeFilter, setTypeFilter] = useState<string>("tous");
  const [dateFrom, setDateFrom] = useState<Date | undefined>(undefined);
  const [dateTo, setDateTo] = useState<Date | undefined>(undefined);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedMise, setSelectedMise] = useState<any>(null);

  // Formulaire
  const [formData, setFormData] = useState({
    dumId: "",
    typeNonConformite: "",
    descriptionNonConformite: "",
    gravite: "majeure" as "mineure" | "majeure" | "critique",
    actionsCorrectives: "",
    delaiConformite: "",
  });

  const utils = trpc.useUtils();
  const { data: mises, isLoading } = trpc.misesEnConformite.list.useQuery();
  const { data: dums } = trpc.dums.list.useQuery({ statut: "non_conforme" });

  const createMutation = trpc.misesEnConformite.create.useMutation({
    onSuccess: () => {
      showToast.success("Mise en conformité créée avec succès");
      setIsDialogOpen(false);
      resetForm();
      utils.misesEnConformite.list.invalidate();
      utils.dums.list.invalidate();
    },
    onError: (error) => {
      showToast.error("Erreur lors de la création", {
        description: error.message,
      });
    },
  });

  const updateMutation = trpc.misesEnConformite.update.useMutation({
    onSuccess: () => {
      showToast.success("Mise en conformité mise à jour");
      setSelectedMise(null);
      utils.misesEnConformite.list.invalidate();
      utils.dums.list.invalidate();
    },
    onError: (error) => {
      showToast.error("Erreur lors de la mise à jour", {
        description: error.message,
      });
    },
  });

  const resetForm = () => {
    setFormData({
      dumId: "",
      typeNonConformite: "",
      descriptionNonConformite: "",
      gravite: "majeure",
      actionsCorrectives: "",
      delaiConformite: "",
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.dumId || !formData.typeNonConformite || !formData.descriptionNonConformite || !formData.actionsCorrectives || !formData.delaiConformite) {
      showToast.error("Veuillez remplir tous les champs obligatoires");
      return;
    }

    createMutation.mutate({
      dumId: parseInt(formData.dumId),
      typeNonConformite: formData.typeNonConformite,
      descriptionNonConformite: formData.descriptionNonConformite,
      gravite: formData.gravite,
      actionsCorrectives: formData.actionsCorrectives,
      delaiConformite: new Date(formData.delaiConformite),
    });
  };

  const handleUpdateStatut = (id: number, statut: string, dateVerification?: Date) => {
    updateMutation.mutate({
      id,
      data: {
        statut: statut as any,
        dateVerification: dateVerification || new Date(),
      },
    });
  };

  // Filtrage
  const filteredMises = mises?.filter((mise) => {
    const matchesSearch = 
      mise.id.toString().includes(searchTerm) ||
      mise.dumId.toString().includes(searchTerm) ||
      mise.typeNonConformite.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mise.descriptionNonConformite.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatut = statutFilter === "tous" || mise.statut === statutFilter;
    const matchesType = typeFilter === "tous" || mise.typeNonConformite === typeFilter;
    
    // Filtre par date
    let matchesDate = true;
    if (dateFrom || dateTo) {
      const miseDate = new Date(mise.createdAt);
      if (dateFrom && miseDate < dateFrom) matchesDate = false;
      if (dateTo) {
        const dateToEnd = new Date(dateTo);
        dateToEnd.setHours(23, 59, 59, 999);
        if (miseDate > dateToEnd) matchesDate = false;
      }
    }

    return matchesSearch && matchesStatut && matchesType && matchesDate;
  }) || [];

  const typesNonConformite = [
    "Documentaire",
    "Physique",
    "Analyse",
    "Étiquetage",
    "Emballage",
    "Qualité",
    "Sécurité",
    "Réglementaire",
  ];

  const getStatutBadge = (statut: string) => {
    switch (statut) {
      case "en_cours":
        return <Badge className="bg-orange-500"><Clock className="h-3 w-3 mr-1" /> En cours</Badge>;
      case "conforme":
        return <Badge className="bg-green-500"><CheckCircle className="h-3 w-3 mr-1" /> Conforme</Badge>;
      case "non_conforme":
        return <Badge variant="destructive"><XCircle className="h-3 w-3 mr-1" /> Non conforme</Badge>;
      default:
        return <Badge variant="secondary">{statut}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Mise en Conformité</h1>
          <p className="text-muted-foreground mt-2">
            Gestion des non-conformités et actions correctives
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Nouvelle mise en conformité
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Créer une mise en conformité</DialogTitle>
              <DialogDescription>
                Enregistrer une non-conformité et définir les actions correctives
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="dumId">DUM concernée *</Label>
                <Select
                  value={formData.dumId}
                  onValueChange={(value) => setFormData({ ...formData, dumId: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner une DUM" />
                  </SelectTrigger>
                  <SelectContent>
                    {dums?.map((dum) => (
                      <SelectItem key={dum.id} value={dum.id.toString()}>
                        {dum.numeroDUM} - {dum.importateurNom}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="typeNonConformite">Type de non-conformité *</Label>
                <Select
                  value={formData.typeNonConformite}
                  onValueChange={(value) => setFormData({ ...formData, typeNonConformite: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner un type" />
                  </SelectTrigger>
                  <SelectContent>
                    {typesNonConformite.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="gravite">Gravité *</Label>
                <Select
                  value={formData.gravite}
                  onValueChange={(value: any) => setFormData({ ...formData, gravite: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="mineure">Mineure</SelectItem>
                    <SelectItem value="majeure">Majeure</SelectItem>
                    <SelectItem value="critique">Critique</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="descriptionNonConformite">Description de la non-conformité *</Label>
                <Textarea
                  id="descriptionNonConformite"
                  value={formData.descriptionNonConformite}
                  onChange={(e) => setFormData({ ...formData, descriptionNonConformite: e.target.value })}
                  placeholder="Décrire la non-conformité détectée..."
                  rows={4}
                />
              </div>

              <div>
                <Label htmlFor="actionsCorrectives">Actions correctives proposées *</Label>
                <Textarea
                  id="actionsCorrectives"
                  value={formData.actionsCorrectives}
                  onChange={(e) => setFormData({ ...formData, actionsCorrectives: e.target.value })}
                  placeholder="Décrire les actions correctives à mettre en place..."
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="delaiConformite">Délai de mise en conformité *</Label>
                <Input
                  id="delaiConformite"
                  type="date"
                  value={formData.delaiConformite}
                  onChange={(e) => setFormData({ ...formData, delaiConformite: e.target.value })}
                />
              </div>

              <div className="flex gap-2 justify-end">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Annuler
                </Button>
                <Button type="submit" disabled={createMutation.isPending}>
                  {createMutation.isPending ? "Création..." : "Créer"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Total</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {mises?.length || 0}
            </div>
            <p className="text-xs text-muted-foreground">Mises en conformité</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">En cours</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {mises?.filter(m => m.statut === "en_cours").length || 0}
            </div>
            <p className="text-xs text-muted-foreground">En traitement</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Conformes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {mises?.filter(m => m.statut === "conforme").length || 0}
            </div>
            <p className="text-xs text-muted-foreground">Validées</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Non conformes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {mises?.filter(m => m.statut === "non_conforme").length || 0}
            </div>
            <p className="text-xs text-muted-foreground">Rejetées</p>
          </CardContent>
        </Card>
      </div>

      {/* Filtres et recherche */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recherche et filtres</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={statutFilter} onValueChange={setStatutFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filtrer par statut" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="tous">Tous les statuts</SelectItem>
                <SelectItem value="en_cours">En cours</SelectItem>
                <SelectItem value="conforme">Conforme</SelectItem>
                <SelectItem value="non_conforme">Non conforme</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filtrer par type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="tous">Tous les types</SelectItem>
                {typesNonConformite.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <DateRangePicker
              dateFrom={dateFrom}
              dateTo={dateTo}
              onDateFromChange={setDateFrom}
              onDateToChange={setDateTo}
              placeholder="Période"
            />
            {(dateFrom || dateTo) && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setDateFrom(undefined);
                  setDateTo(undefined);
                }}
              >
                Effacer dates
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Liste des mises en conformité */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            Liste des mises en conformité ({filteredMises.length})
          </CardTitle>
          <CardDescription>
            Actions correctives pour les non-conformités détectées
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Chargement...</div>
          ) : filteredMises.length > 0 ? (
            <div className="space-y-4">
              {filteredMises.map((mise: any) => (
                <div key={mise.id} className="p-4 border rounded-lg hover:bg-accent transition-colors">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold">Mise en conformité #{mise.id}</h3>
                        {getStatutBadge(mise.statut)}
                        <Badge variant="outline">{mise.typeNonConformite}</Badge>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        <p><strong>DUM:</strong> {mise.dumId}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-2 text-sm mb-4">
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
                        <span className="font-semibold">Délai:</span>{" "}
                        {new Date(mise.delaiConformite).toLocaleDateString('fr-FR')}
                      </div>
                    )}
                    {mise.dateVerification && (
                      <div className="text-green-600">
                        ✓ Vérifiée le {new Date(mise.dateVerification).toLocaleDateString('fr-FR')}
                      </div>
                    )}
                  </div>

                  {mise.statut === "en_cours" && (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="default"
                        onClick={() => handleUpdateStatut(mise.id, "conforme", new Date())}
                        disabled={updateMutation.isPending}
                      >
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Valider conformité
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleUpdateStatut(mise.id, "non_conforme", new Date())}
                        disabled={updateMutation.isPending}
                      >
                        <XCircle className="h-4 w-4 mr-2" />
                        Rejeter
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => window.location.href = `/dum/${mise.dumId}`}
                      >
                        <FileText className="h-4 w-4 mr-2" />
                        Voir DUM
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <AlertTriangle className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Aucune mise en conformité trouvée</p>
              {(searchTerm || statutFilter !== "tous" || typeFilter !== "tous") && (
                <p className="text-sm mt-2">Essayez de modifier vos critères de recherche</p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
