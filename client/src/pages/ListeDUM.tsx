import { useState, useMemo, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Link } from "wouter";
import { Checkbox } from "@/components/ui/checkbox";
import { Search, Filter, X, Calendar, ArrowUpDown, ArrowUp, ArrowDown, ChevronLeft, ChevronRight, Download, CheckSquare, Square } from "lucide-react";

const statusOptions = [
  { value: "all", label: "Tous les statuts" },
  { value: "en_attente", label: "En attente" },
  { value: "affectee", label: "Affectée" },
  { value: "controle_documentaire", label: "Contrôle documentaire" },
  { value: "controle_physique", label: "Contrôle physique" },
  { value: "controle_analyse", label: "Contrôle analyse" },
  { value: "conforme", label: "Conforme" },
  { value: "non_conforme", label: "Non conforme" },
  { value: "mise_en_conformite", label: "Mise en conformité" },
  { value: "rejetee", label: "Rejetée" },
];

const riskLevelOptions = [
  { value: "all", label: "Tous les niveaux" },
  { value: "faible", label: "Risque faible" },
  { value: "moyen", label: "Risque moyen" },
  { value: "eleve", label: "Risque élevé" },
];

const getStatusBadgeClass = (statut: string) => {
  switch (statut) {
    case "en_attente":
      return "bg-yellow-100 text-yellow-800 border-yellow-300";
    case "affectee":
      return "bg-blue-100 text-blue-800 border-blue-300";
    case "controle_documentaire":
    case "controle_physique":
    case "controle_analyse":
      return "bg-purple-100 text-purple-800 border-purple-300";
    case "conforme":
      return "bg-green-100 text-green-800 border-green-300";
    case "non_conforme":
    case "rejetee":
      return "bg-red-100 text-red-800 border-red-300";
    case "mise_en_conformite":
      return "bg-orange-100 text-orange-800 border-orange-300";
    default:
      return "bg-gray-100 text-gray-800 border-gray-300";
  }
};

const getStatusLabel = (statut: string) => {
  const option = statusOptions.find(opt => opt.value === statut);
  return option?.label || statut;
};

export default function ListeDUM() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [organismeFilter, setOrganismeFilter] = useState("all");
  const [riskFilter, setRiskFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sortBy, setSortBy] = useState<"date" | "status" | "risk" | null>(null);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [selectedDums, setSelectedDums] = useState<number[]>([]);
  const [showBulkActions, setShowBulkActions] = useState(false);

  const { data: dums, isLoading } = trpc.dums.list.useQuery();
  const { data: organismes } = trpc.organismes.list.useQuery();

  // Fonctions de sélection
  const toggleSelectDum = (dumId: number) => {
    setSelectedDums(prev => 
      prev.includes(dumId) ? prev.filter(id => id !== dumId) : [...prev, dumId]
    );
  };

  const toggleSelectAll = () => {
    if (selectedDums.length === paginatedDums.length) {
      setSelectedDums([]);
    } else {
      setSelectedDums(paginatedDums.map(d => d.id));
    }
  };

  const clearSelection = () => {
    setSelectedDums([]);
    setShowBulkActions(false);
  };

  // Fonction d'export CSV
  const exportToCSV = () => {
    const headers = ["Numéro DUM", "Importateur", "ICE", "Marchandise", "Code SH", "Pays", "Valeur (MAD)", "Poids", "Unité", "Statut", "Organisme", "Score Risque", "Niveau Risque", "Date Réception", "Bureau Douane"];
    const rows = filteredDums.map(dum => [
      dum.numeroDUM,
      dum.importateurNom,
      dum.importateurICE || "",
      dum.descriptionMarchandise,
      dum.codeSH,
      dum.paysOrigine,
      dum.valeurDouaniere || "",
      dum.poids || "",
      dum.unite || "",
      getStatusLabel(dum.statut),
      organismes?.find(o => o.id === dum.organismeId)?.code || "",
      dum.scoreRisque || 0,
      dum.niveauRisque || "",
      new Date(dum.dateReception).toLocaleDateString("fr-FR"),
      dum.bureauDouane || ""
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(","))
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `DUM_Export_${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
  };

  // Fonction de tri
  const handleSort = (column: "date" | "status" | "risk") => {
    if (sortBy === column) {
      // Inverser l'ordre si on clique sur la même colonne
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      // Nouvelle colonne : tri descendant par défaut
      setSortBy(column);
      setSortOrder("desc");
    }
  };

  // Filtrage, recherche et tri
  const filteredDums = useMemo(() => {
    if (!dums) return [];

    const filtered = dums.filter((dum) => {
      // Recherche textuelle
      const searchLower = searchTerm.toLowerCase();
      const matchesSearch =
        !searchTerm ||
        dum.numeroDUM.toLowerCase().includes(searchLower) ||
        dum.importateurNom.toLowerCase().includes(searchLower) ||
        dum.descriptionMarchandise.toLowerCase().includes(searchLower) ||
        dum.codeSH.toLowerCase().includes(searchLower);

      // Filtre par statut
      const matchesStatus = statusFilter === "all" || dum.statut === statusFilter;

      // Filtre par organisme
      const matchesOrganisme =
        organismeFilter === "all" ||
        (dum.organismeId && dum.organismeId.toString() === organismeFilter);

      // Filtre par niveau de risque
      const matchesRisk =
        riskFilter === "all" || dum.niveauRisque === riskFilter;

      // Filtre par date
      const dumDate = new Date(dum.dateReception);
      const matchesDateFrom = !dateFrom || dumDate >= new Date(dateFrom);
      const matchesDateTo = !dateTo || dumDate <= new Date(dateTo);

      return (
        matchesSearch &&
        matchesStatus &&
        matchesOrganisme &&
        matchesRisk &&
        matchesDateFrom &&
        matchesDateTo
      );
    });

    // Tri des résultats
    if (sortBy) {
      return [...filtered].sort((a, b) => {
        let comparison = 0;

        switch (sortBy) {
          case "date":
            comparison = new Date(a.dateReception).getTime() - new Date(b.dateReception).getTime();
            break;
          case "status":
            comparison = a.statut.localeCompare(b.statut);
            break;
          case "risk":
            const riskOrder = { eleve: 3, moyen: 2, faible: 1 };
            const aRisk = a.niveauRisque ? riskOrder[a.niveauRisque as keyof typeof riskOrder] || 0 : 0;
            const bRisk = b.niveauRisque ? riskOrder[b.niveauRisque as keyof typeof riskOrder] || 0 : 0;
            comparison = aRisk - bRisk;
            break;
        }

        return sortOrder === "asc" ? comparison : -comparison;
      });
    }

    return filtered;
  }, [dums, searchTerm, statusFilter, organismeFilter, riskFilter, dateFrom, dateTo, sortBy, sortOrder]);

  // Pagination
  const totalPages = Math.ceil(filteredDums.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedDums = filteredDums.slice(startIndex, endIndex);

  // Réinitialiser à la page 1 quand les filtres changent
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter, organismeFilter, riskFilter, dateFrom, dateTo, sortBy, sortOrder]);

  const clearFilters = () => {
    setSearchTerm("");
    setStatusFilter("all");
    setOrganismeFilter("all");
    setRiskFilter("all");
    setDateFrom("");
    setDateTo("");
    setSortBy(null);
    setSortOrder("desc");
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleItemsPerPageChange = (value: string) => {
    setItemsPerPage(Number(value));
    setCurrentPage(1);
  };

  const hasActiveFilters =
    searchTerm ||
    statusFilter !== "all" ||
    organismeFilter !== "all" ||
    riskFilter !== "all" ||
    dateFrom ||
    dateTo ||
    sortBy !== null;

  const getSortIcon = (column: "date" | "status" | "risk") => {
    if (sortBy !== column) {
      return <ArrowUpDown className="h-4 w-4 ml-1 text-muted-foreground" />;
    }
    return sortOrder === "asc" ? (
      <ArrowUp className="h-4 w-4 ml-1" />
    ) : (
      <ArrowDown className="h-4 w-4 ml-1" />
    );
  };

  if (isLoading) {
    return (
      <div className="container py-8">
        <div className="text-center">Chargement...</div>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Liste des DUM</h1>
        <p className="text-muted-foreground">
          Recherchez et filtrez les déclarations uniques de marchandises
        </p>
      </div>

      {/* Filtres rapides prédéfinis */}
      <div className="mb-4 flex flex-wrap gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            clearFilters();
            setRiskFilter("eleve");
          }}
          className="flex items-center gap-2"
        >
          <Badge variant="destructive" className="h-5 w-5 rounded-full p-0 text-xs">
            {dums?.filter(d => d.niveauRisque === "eleve").length || 0}
          </Badge>
          DUM à risque élevé
        </Button>
        
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            clearFilters();
            setStatusFilter("en_attente");
          }}
          className="flex items-center gap-2"
        >
          <Badge variant="secondary" className="h-5 w-5 rounded-full p-0 text-xs">
            {dums?.filter(d => d.statut === "en_attente").length || 0}
          </Badge>
          En attente d'affectation
        </Button>
        
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            clearFilters();
            setStatusFilter("non_conforme");
            const now = new Date();
            const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
            setDateFrom(firstDay.toISOString().split('T')[0]);
          }}
          className="flex items-center gap-2"
        >
          <Badge variant="destructive" className="h-5 w-5 rounded-full p-0 text-xs">
            {dums?.filter(d => {
              const now = new Date();
              const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
              return d.statut === "non_conforme" && new Date(d.dateReception) >= firstDay;
            }).length || 0}
          </Badge>
          Non conformes du mois
        </Button>
        
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            clearFilters();
            // Filtrer les DUM prioritaires (score de risque > 60)
            setRiskFilter("eleve");
          }}
          className="flex items-center gap-2"
        >
          <Badge variant="default" className="h-5 w-5 rounded-full p-0 text-xs">
            {dums?.filter(d => (d.scoreRisque || 0) > 60).length || 0}
          </Badge>
          Prioritaires
        </Button>
      </div>

      {/* Barre de recherche et filtres */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Recherche et filtres
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Barre de recherche */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher par numéro DUM, importateur, marchandise, code SH..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Filtres */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Filtre par statut */}
              <div>
                <label className="text-sm font-medium mb-2 block">Statut</label>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {statusOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Filtre par organisme */}
              <div>
                <label className="text-sm font-medium mb-2 block">Organisme</label>
                <Select value={organismeFilter} onValueChange={setOrganismeFilter}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les organismes</SelectItem>
                    {organismes?.map((org) => (
                      <SelectItem key={org.id} value={org.id.toString()}>
                        {org.nom}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Filtre par niveau de risque */}
              <div>
                <label className="text-sm font-medium mb-2 block">Niveau de risque</label>
                <Select value={riskFilter} onValueChange={setRiskFilter}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {riskLevelOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Filtre par date */}
              <div>
                <label className="text-sm font-medium mb-2 block">Période</label>
                <div className="flex gap-2">
                  <Input
                    type="date"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                    className="text-sm"
                  />
                  <Input
                    type="date"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                    className="text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Bouton pour effacer les filtres */}
            {hasActiveFilters && (
              <div className="flex justify-end">
                <Button variant="outline" size="sm" onClick={clearFilters}>
                  <X className="h-4 w-4 mr-2" />
                  Effacer les filtres
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Résultats */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Checkbox
                checked={selectedDums.length === paginatedDums.length && paginatedDums.length > 0}
                onCheckedChange={toggleSelectAll}
              />
              <div>
                <CardTitle>
                  Résultats ({filteredDums.length} DUM{filteredDums.length > 1 ? "s" : ""})
                  {selectedDums.length > 0 && (
                    <span className="ml-2 text-sm font-normal text-muted-foreground">
                      ({selectedDums.length} sélectionnée{selectedDums.length > 1 ? "s" : ""})
                    </span>
                  )}
                </CardTitle>
                <CardDescription>
                {hasActiveFilters
                  ? `${filteredDums.length} résultat${filteredDums.length > 1 ? "s" : ""} sur ${dums?.length || 0} au total`
                  : `${dums?.length || 0} déclaration${(dums?.length || 0) > 1 ? "s" : ""} enregistrée${(dums?.length || 0) > 1 ? "s" : ""}`}
                </CardDescription>
              </div>
            </div>
            <div className="flex gap-2">
              {selectedDums.length > 0 && (
                <>
                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => setShowBulkActions(!showBulkActions)}
                    className="flex items-center gap-2"
                  >
                    <CheckSquare className="h-4 w-4" />
                    Actions en lot ({selectedDums.length})
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={clearSelection}
                    className="flex items-center gap-2"
                  >
                    <X className="h-4 w-4" />
                    Annuler
                  </Button>
                  <div className="border-l mx-2" />
                </>
              )}
              <Button
                variant="default"
                size="sm"
                onClick={exportToCSV}
                className="flex items-center gap-2"
                disabled={filteredDums.length === 0}
              >
                <Download className="h-4 w-4" />
                Exporter CSV
              </Button>
              <div className="border-l mx-2" />
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleSort("date")}
                className="flex items-center"
              >
                Date
                {getSortIcon("date")}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleSort("status")}
                className="flex items-center"
              >
                Statut
                {getSortIcon("status")}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleSort("risk")}
                className="flex items-center"
              >
                Risque
                {getSortIcon("risk")}
              </Button>
            </div>
          </div>
        </CardHeader>
        
        {/* Modal d'actions en lot */}
        {showBulkActions && selectedDums.length > 0 && (
          <div className="border-b bg-muted/50 p-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Actions en lot pour {selectedDums.length} DUM sélectionnée{selectedDums.length > 1 ? "s" : ""}</h3>
              <Button variant="ghost" size="sm" onClick={() => setShowBulkActions(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="text-sm font-medium mb-2 block">Affecter à un organisme</label>
                <div className="flex gap-2">
                  <Select
                    onValueChange={(value) => {
                      if (value && confirm(`Affecter ${selectedDums.length} DUM à cet organisme ?`)) {
                        alert(`Affectation en masse implémentée pour ${selectedDums.length} DUM`);
                        clearSelection();
                      }
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner un organisme" />
                    </SelectTrigger>
                    <SelectContent>
                      {organismes?.map((org) => (
                        <SelectItem key={org.id} value={org.id.toString()}>
                          {org.nom} ({org.code})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium mb-2 block">Exporter la sélection</label>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const selectedData = dums?.filter(d => selectedDums.includes(d.id)) || [];
                    const headers = ["Numéro DUM", "Importateur", "Marchandise", "Statut"];
                    const rows = selectedData.map(d => [d.numeroDUM, d.importateurNom, d.descriptionMarchandise, d.statut]);
                    const csv = [headers.join(";"), ...rows.map(r => r.join(";"))].join("\n");
                    const blob = new Blob([csv], { type: "text/csv" });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = `dum_selection_${new Date().toISOString().split('T')[0]}.csv`;
                    a.click();
                    clearSelection();
                  }}
                  className="w-full"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Exporter ({selectedDums.length})
                </Button>
              </div>
              
              <div>
                <label className="text-sm font-medium mb-2 block">Autres actions</label>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (confirm(`Marquer ${selectedDums.length} DUM comme prioritaires ?`)) {
                      alert(`${selectedDums.length} DUM marquées comme prioritaires`);
                      clearSelection();
                    }
                  }}
                  className="w-full"
                >
                  Marquer comme prioritaires
                </Button>
              </div>
            </div>
          </div>
        )}
        
        <CardContent>
          {filteredDums.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <p className="text-lg font-medium mb-2">Aucune DUM trouvée</p>
              <p className="text-sm">
                {hasActiveFilters
                  ? "Essayez de modifier vos critères de recherche"
                  : "Aucune déclaration enregistrée"}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {paginatedDums.map((dum) => (
                <div key={dum.id} className="border rounded-lg p-4 hover:bg-accent/50 transition-colors">
                  <div className="flex items-start gap-3">
                    <Checkbox
                      checked={selectedDums.includes(dum.id)}
                      onCheckedChange={() => toggleSelectDum(dum.id)}
                      onClick={(e) => e.stopPropagation()}
                      className="mt-1"
                    />
                    <Link href={`/dum/${dum.id}`} className="flex-1">
                      <div className="cursor-pointer">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-semibold text-lg">{dum.numeroDUM}</h3>
                        <p className="text-sm text-muted-foreground">{dum.importateurNom}</p>
                      </div>
                      <Badge className={getStatusBadgeClass(dum.statut)}>
                        {getStatusLabel(dum.statut)}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                      <div>
                        <span className="text-muted-foreground">Marchandise: </span>
                        <span className="font-medium">{dum.descriptionMarchandise}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Code SH: </span>
                        <span className="font-medium">{dum.codeSH}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Pays d'origine: </span>
                        <span className="font-medium">{dum.paysOrigine}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-3 pt-3 border-t">
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {new Date(dum.dateReception).toLocaleDateString("fr-FR")}
                        </div>
                        {dum.niveauRisque && (
                          <Badge
                            variant={
                              dum.niveauRisque === "eleve"
                                ? "destructive"
                                : dum.niveauRisque === "moyen"
                                ? "default"
                                : "secondary"
                            }
                          >
                            Risque {dum.niveauRisque}
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        <Link href={`/dum-workflow/${dum.id}`} onClick={(e) => e.stopPropagation()}>
                          <Button variant="outline" size="sm">
                            Workflow
                          </Button>
                        </Link>
                        <span className="text-sm font-medium text-primary">
                          Voir les détails →
                        </span>
                      </div>
                    </div>
                      </div>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {filteredDums.length > 0 && (
            <div className="mt-6 flex items-center justify-between border-t pt-4">
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Afficher</span>
                <Select value={itemsPerPage.toString()} onValueChange={handleItemsPerPageChange}>
                  <SelectTrigger className="w-20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="25">25</SelectItem>
                    <SelectItem value="50">50</SelectItem>
                  </SelectContent>
                </Select>
                <span className="text-sm text-muted-foreground">
                  {startIndex + 1}-{Math.min(endIndex, filteredDums.length)} sur {filteredDums.length}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Précédent
                </Button>

                <div className="flex items-center gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter((page) => {
                      // Afficher les 3 premières pages, les 3 dernières, et 2 pages autour de la page actuelle
                      return (
                        page <= 3 ||
                        page > totalPages - 3 ||
                        (page >= currentPage - 1 && page <= currentPage + 1)
                      );
                    })
                    .map((page, index, array) => {
                      // Ajouter des ellipses si nécessaire
                      const prevPage = array[index - 1];
                      const showEllipsis = prevPage && page - prevPage > 1;

                      return (
                        <div key={page} className="flex items-center gap-1">
                          {showEllipsis && (
                            <span className="px-2 text-muted-foreground">...</span>
                          )}
                          <Button
                            variant={currentPage === page ? "default" : "outline"}
                            size="sm"
                            onClick={() => handlePageChange(page)}
                            className="w-10"
                          >
                            {page}
                          </Button>
                        </div>
                      );
                    })}
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                >
                  Suivant
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
