import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Download, Filter, FileText, Calendar, Building2, User } from "lucide-react";
import { toast as showToast } from "sonner";
import * as XLSX from "xlsx";

export default function Recherche() {
  const [searchTerm, setSearchTerm] = useState("");
  const [dateDebut, setDateDebut] = useState("");
  const [dateFin, setDateFin] = useState("");
  const [statutDUM, setStatutDUM] = useState<string>("all");
  const [organismeId, setOrganismeId] = useState<string>("all");
  const [importateur, setImportateur] = useState("");
  const [paysOrigine, setPaysOrigine] = useState("");

  const { data: dums, isLoading } = trpc.dums.list.useQuery({});
  const { data: organismes } = trpc.organismes.list.useQuery();
  const { data: controlesDoc } = trpc.controlesDocumentaires.list.useQuery();
  const { data: controlesPhys } = trpc.controlesPhysiques.list.useQuery();
  const { data: controlesAnal } = trpc.controlesAnalyse.list.useQuery();

  // Filtrer les résultats
  const filteredDums = dums?.filter((dum) => {
    // Recherche textuelle
    const matchesSearch = 
      searchTerm === "" ||
      dum.numeroDUM.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dum.importateurNom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dum.descriptionMarchandise.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (dum.importateurICE && dum.importateurICE.toLowerCase().includes(searchTerm.toLowerCase()));

    // Filtre par dates
    const matchesDateDebut = !dateDebut || new Date(dum.dateReception) >= new Date(dateDebut);
    const matchesDateFin = !dateFin || new Date(dum.dateReception) <= new Date(dateFin);

    // Filtre par statut
    const matchesStatut = statutDUM === "all" || dum.statut === statutDUM;

    // Filtre par organisme
    const matchesOrganisme = organismeId === "all" || dum.organismeId?.toString() === organismeId;

    // Filtre par importateur
    const matchesImportateur = 
      importateur === "" || 
      dum.importateurNom.toLowerCase().includes(importateur.toLowerCase());

    // Filtre par pays d'origine
    const matchesPays = 
      paysOrigine === "" || 
      dum.paysOrigine.toLowerCase().includes(paysOrigine.toLowerCase());

    return matchesSearch && matchesDateDebut && matchesDateFin && matchesStatut && 
           matchesOrganisme && matchesImportateur && matchesPays;
  });

  const getStatusBadge = (statut: string) => {
    const statusConfig: Record<string, { label: string; className: string }> = {
      en_attente: { label: "En attente", className: "bg-yellow-500" },
      affectee: { label: "Affectée", className: "bg-blue-500" },
      en_cours_controle: { label: "En cours", className: "bg-purple-500" },
      conforme: { label: "Conforme", className: "bg-green-500" },
      non_conforme: { label: "Non conforme", className: "bg-red-500" },
      mise_en_conformite: { label: "Mise en conformité", className: "bg-orange-500" },
      mainlevee: { label: "Mainlevée", className: "bg-teal-500" },
    };

    const config = statusConfig[statut] || { label: statut, className: "bg-gray-500" };
    return <Badge className={config.className}>{config.label}</Badge>;
  };

  const getOrganismeName = (organismeId: number | null) => {
    if (!organismeId) return "Non affecté";
    const org = organismes?.find(o => o.id === organismeId);
    return org ? `${org.code} - ${org.nom}` : "Inconnu";
  };

  const getControlesInfo = (dumId: number) => {
    const doc = controlesDoc?.filter(c => c.dumId === dumId).length || 0;
    const phys = controlesPhys?.filter(c => c.dumId === dumId).length || 0;
    const anal = controlesAnal?.filter(c => c.dumId === dumId).length || 0;
    return { doc, phys, anal, total: doc + phys + anal };
  };

  const handleExportExcel = () => {
    if (!filteredDums || filteredDums.length === 0) {
      showToast.error("Aucune donnée à exporter");
      return;
    }

    // Préparer les données pour l'export
    const exportData = filteredDums.map((dum) => {
      const controles = getControlesInfo(dum.id);
      return {
        "Numéro DUM": dum.numeroDUM,
        "Date de réception": new Date(dum.dateReception).toLocaleDateString('fr-FR'),
        "Importateur": dum.importateurNom,
        "ICE": dum.importateurICE || "N/A",
        "Email": dum.importateurEmail || "N/A",

        "Marchandise": dum.descriptionMarchandise,
        "Pays d'origine": dum.paysOrigine,
        "Valeur douanière": dum.valeurDouaniere ? `${dum.valeurDouaniere} MAD` : "N/A",
        "Poids": dum.poids ? `${dum.poids} ${dum.unite || 'kg'}` : "N/A",
        "Statut": dum.statut,
        "Niveau de risque": dum.niveauRisque || "N/A",
        "Organisme": getOrganismeName(dum.organismeId),
        "Contrôles documentaires": controles.doc,
        "Contrôles physiques": controles.phys,
        "Analyses": controles.anal,
        "Total contrôles": controles.total,
      };
    });

    // Créer le fichier Excel
    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Résultats de recherche");

    // Ajuster la largeur des colonnes
    const colWidths = [
      { wch: 18 }, // Numéro DUM
      { wch: 12 }, // Date
      { wch: 30 }, // Importateur
      { wch: 15 }, // ICE
      { wch: 25 }, // Email
      { wch: 15 }, // Téléphone
      { wch: 40 }, // Marchandise
      { wch: 15 }, // Pays
      { wch: 15 }, // Valeur
      { wch: 12 }, // Poids
      { wch: 20 }, // Statut
      { wch: 15 }, // Risque
      { wch: 40 }, // Organisme
      { wch: 10 }, // Contrôles doc
      { wch: 10 }, // Contrôles phys
      { wch: 10 }, // Analyses
      { wch: 10 }, // Total
    ];
    ws['!cols'] = colWidths;

    // Télécharger le fichier
    const fileName = `recherche-sci-${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(wb, fileName);

    showToast.success("Export Excel réussi", {
      description: `${filteredDums.length} DUM exportées`,
    });
  };

  const resetFilters = () => {
    setSearchTerm("");
    setDateDebut("");
    setDateFin("");
    setStatutDUM("all");
    setOrganismeId("all");
    setImportateur("");
    setPaysOrigine("");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Recherche avancée</h1>
        <p className="text-muted-foreground mt-2">
          Recherchez et exportez les DUM avec filtres multiples
        </p>
      </div>

      {/* Filtres */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filtres de recherche
          </CardTitle>
          <CardDescription>
            Affinez votre recherche avec plusieurs critères
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Recherche textuelle */}
          <div className="space-y-2">
            <Label htmlFor="search">Recherche textuelle</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="search"
                placeholder="Numéro DUM, importateur, ICE, marchandise..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Filtres par dates */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="dateDebut" className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Date de début
              </Label>
              <Input
                id="dateDebut"
                type="date"
                value={dateDebut}
                onChange={(e) => setDateDebut(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dateFin" className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Date de fin
              </Label>
              <Input
                id="dateFin"
                type="date"
                value={dateFin}
                onChange={(e) => setDateFin(e.target.value)}
              />
            </div>
          </div>

          {/* Filtres par statut et organisme */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="statut">Statut DUM</Label>
              <Select value={statutDUM} onValueChange={setStatutDUM}>
                <SelectTrigger id="statut">
                  <SelectValue placeholder="Tous les statuts" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les statuts</SelectItem>
                  <SelectItem value="en_attente">En attente</SelectItem>
                  <SelectItem value="affectee">Affectée</SelectItem>
                  <SelectItem value="en_cours_controle">En cours de contrôle</SelectItem>
                  <SelectItem value="conforme">Conforme</SelectItem>
                  <SelectItem value="non_conforme">Non conforme</SelectItem>
                  <SelectItem value="mise_en_conformite">Mise en conformité</SelectItem>
                  <SelectItem value="mainlevee">Mainlevée</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="organisme" className="flex items-center gap-2">
                <Building2 className="h-4 w-4" />
                Organisme
              </Label>
              <Select value={organismeId} onValueChange={setOrganismeId}>
                <SelectTrigger id="organisme">
                  <SelectValue placeholder="Tous les organismes" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les organismes</SelectItem>
                  {organismes?.map((org) => (
                    <SelectItem key={org.id} value={org.id.toString()}>
                      {org.code} - {org.nom}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Filtres par importateur et pays */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="importateur" className="flex items-center gap-2">
                <User className="h-4 w-4" />
                Importateur
              </Label>
              <Input
                id="importateur"
                placeholder="Nom de l'importateur..."
                value={importateur}
                onChange={(e) => setImportateur(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="pays">Pays d'origine</Label>
              <Input
                id="pays"
                placeholder="Pays d'origine..."
                value={paysOrigine}
                onChange={(e) => setPaysOrigine(e.target.value)}
              />
            </div>
          </div>

          {/* Boutons d'action */}
          <div className="flex gap-2 pt-4">
            <Button onClick={resetFilters} variant="outline">
              Réinitialiser
            </Button>
            <Button onClick={handleExportExcel} className="ml-auto" disabled={!filteredDums || filteredDums.length === 0}>
              <Download className="h-4 w-4 mr-2" />
              Exporter Excel ({filteredDums?.length || 0} résultats)
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Résultats */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Résultats de recherche
          </CardTitle>
          <CardDescription>
            {filteredDums?.length || 0} DUM trouvées
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Chargement...</div>
          ) : filteredDums && filteredDums.length > 0 ? (
            <div className="space-y-4">
              {filteredDums.map((dum) => {
                const controles = getControlesInfo(dum.id);
                return (
                  <div key={dum.id} className="p-4 border rounded-lg hover:bg-accent transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold">{dum.numeroDUM}</h3>
                          {getStatusBadge(dum.statut)}
                          {dum.niveauRisque && (
                            <Badge variant="outline" className={
                              dum.niveauRisque === "eleve" ? "border-red-500 text-red-500" :
                              dum.niveauRisque === "moyen" ? "border-orange-500 text-orange-500" :
                              "border-green-500 text-green-500"
                            }>
                              Risque {dum.niveauRisque}
                            </Badge>
                          )}
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-muted-foreground">
                          <p><strong>Date:</strong> {new Date(dum.dateReception).toLocaleDateString('fr-FR')}</p>
                          <p><strong>Importateur:</strong> {dum.importateurNom}</p>
                          <p><strong>Marchandise:</strong> {dum.descriptionMarchandise}</p>
                          <p><strong>Pays:</strong> {dum.paysOrigine}</p>
                          <p><strong>Valeur:</strong> {dum.valeurDouaniere ? `${dum.valeurDouaniere} MAD` : 'N/A'}</p>
                          <p><strong>Organisme:</strong> {getOrganismeName(dum.organismeId)}</p>
                        </div>

                        {controles.total > 0 && (
                          <div className="mt-2 flex gap-2 text-sm">
                            {controles.doc > 0 && <Badge variant="outline">{controles.doc} Doc</Badge>}
                            {controles.phys > 0 && <Badge variant="outline">{controles.phys} Phys</Badge>}
                            {controles.anal > 0 && <Badge variant="outline">{controles.anal} Anal</Badge>}
                          </div>
                        )}
                      </div>
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.location.href = `/dum/${dum.id}`}
                      >
                        Voir détails
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <Search className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Aucun résultat trouvé</p>
              <p className="text-sm mt-2">Essayez de modifier vos critères de recherche</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
