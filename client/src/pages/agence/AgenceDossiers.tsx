import React, { useState, useEffect, useMemo } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { AgenceLayout } from "@/components/AgenceLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
  Search, 
  Filter,
  Eye,
  FileCheck,
  Package,
  FlaskConical,
  Calendar,
  AlertTriangle,
  CheckCircle,
  Clock
} from "lucide-react";
import { getAgenceOrganisme, removeAgenceOrganisme } from "./AgenceAccueil";

const statutLabels: Record<string, string> = {
  en_attente: "En attente",
  affectee: "Affectée",
  controle_documentaire: "Contrôle doc.",
  controle_physique: "Contrôle physique",
  controle_analyse: "Analyse",
  mise_en_conformite: "Mise en conformité",
  conforme: "Conforme",
  non_conforme: "Non conforme",
  enlevement_conditionne: "Enlèvement conditionné",
};

const getStatutBadgeClass = (statut: string) => {
  switch (statut) {
    case "conforme":
      return "bg-green-100 text-green-800";
    case "non_conforme":
      return "bg-red-100 text-red-800";
    case "affectee":
    case "controle_documentaire":
    case "controle_physique":
    case "controle_analyse":
      return "bg-blue-100 text-blue-800";
    case "mise_en_conformite":
      return "bg-orange-100 text-orange-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
};

export default function AgenceDossiers() {
  const [, navigate] = useLocation();
  const [organisme, setOrganisme] = useState<{ id: number; code: string; nom: string; type: string } | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatut, setFilterStatut] = useState("all");
  const [filterRisque, setFilterRisque] = useState("all");

  useEffect(() => {
    const org = getAgenceOrganisme();
    if (!org) {
      navigate("/agence/login");
    } else {
      setOrganisme(org);
    }
  }, [navigate]);

  const { data: dums, isLoading } = trpc.dums.list.useQuery();

  // Filtrer les DUM de cet organisme
  const dumsOrganisme = useMemo(() => {
    if (!dums || !organisme) return [];
    return dums.filter(dum => dum.organismeId === organisme.id);
  }, [dums, organisme]);

  // Appliquer les filtres
  const filteredDums = useMemo(() => {
    return dumsOrganisme.filter(dum => {
      const matchSearch = 
        dum.numeroDUM.toLowerCase().includes(searchTerm.toLowerCase()) ||
        dum.importateurNom.toLowerCase().includes(searchTerm.toLowerCase()) ||
        dum.descriptionMarchandise.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchStatut = filterStatut === "all" || dum.statut === filterStatut;
      const matchRisque = filterRisque === "all" || dum.niveauRisque === filterRisque;
      
      return matchSearch && matchStatut && matchRisque;
    });
  }, [dumsOrganisme, searchTerm, filterStatut, filterRisque]);

  const handleLogout = () => {
    removeAgenceOrganisme();
    navigate("/agence/login");
  };

  if (!organisme) {
    return null;
  }

  return (
    <AgenceLayout organisme={organisme} onLogout={handleLogout}>
      <div className="space-y-6">
        {/* En-tête */}
        <div>
          <h1 className="text-2xl font-bold">Dossiers affectés</h1>
          <p className="text-muted-foreground">
            Liste des DUM assignées à votre organisme pour contrôle
          </p>
        </div>

        {/* Statistiques rapides */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100">
                  <Clock className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold">
                    {dumsOrganisme.filter(d => d.statut === "affectee").length}
                  </div>
                  <div className="text-sm text-muted-foreground">À traiter</div>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-100">
                  <FileCheck className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold">
                    {dumsOrganisme.filter(d => d.statut === "controle_documentaire" || d.statut === "controle_physique" || d.statut === "controle_analyse").length}
                  </div>
                  <div className="text-sm text-muted-foreground">En cours</div>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold">
                    {dumsOrganisme.filter(d => d.statut === "conforme").length}
                  </div>
                  <div className="text-sm text-muted-foreground">Conformes</div>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100">
                  <AlertTriangle className="h-5 w-5 text-red-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold">
                    {dumsOrganisme.filter(d => d.statut === "non_conforme" || d.statut === "mise_en_conformite").length}
                  </div>
                  <div className="text-sm text-muted-foreground">Non conformes</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filtres */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-wrap gap-4">
              <div className="flex-1 min-w-[200px]">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Rechercher par N° DUM, importateur, marchandise..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <Select value={filterStatut} onValueChange={setFilterStatut}>
                <SelectTrigger className="w-[180px]">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Statut" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les statuts</SelectItem>
                  <SelectItem value="affectee">Affectée</SelectItem>
                  <SelectItem value="controle_documentaire">Contrôle doc.</SelectItem>
                  <SelectItem value="controle_physique">Contrôle physique</SelectItem>
                  <SelectItem value="controle_analyse">Analyse</SelectItem>
                  <SelectItem value="conforme">Conforme</SelectItem>
                  <SelectItem value="non_conforme">Non conforme</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterRisque} onValueChange={setFilterRisque}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Risque" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous niveaux</SelectItem>
                  <SelectItem value="faible">Faible</SelectItem>
                  <SelectItem value="moyen">Moyen</SelectItem>
                  <SelectItem value="eleve">Élevé</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Liste des dossiers */}
        <Card>
          <CardHeader>
            <CardTitle>Liste des dossiers ({filteredDums.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">
                <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent"></div>
                <p className="mt-4 text-muted-foreground">Chargement...</p>
              </div>
            ) : filteredDums.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <FileCheck className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Aucun dossier trouvé</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>N° DUM</TableHead>
                    <TableHead>Importateur</TableHead>
                    <TableHead>Marchandise</TableHead>
                    <TableHead>Date réception</TableHead>
                    <TableHead>Risque</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDums.map((dum) => (
                    <TableRow key={dum.id}>
                      <TableCell className="font-medium">
                        {dum.numeroDUM}
                        {dum.prioritaire && (
                          <Badge variant="destructive" className="ml-2 text-xs">
                            Prioritaire
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{dum.importateurNom}</div>
                          <div className="text-xs text-muted-foreground">{dum.importateurICE}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-[200px] truncate" title={dum.descriptionMarchandise}>
                          {dum.descriptionMarchandise}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-sm">
                          <Calendar className="h-3 w-3" />
                          {new Date(dum.dateReception).toLocaleDateString("fr-FR")}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={
                          dum.niveauRisque === "eleve" ? "destructive" : 
                          dum.niveauRisque === "moyen" ? "secondary" : "outline"
                        }>
                          {dum.niveauRisque}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatutBadgeClass(dum.statut)}>
                          {statutLabels[dum.statut] || dum.statut}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => navigate(`/agence/dossiers/${dum.id}`)}
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          Voir
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </AgenceLayout>
  );
}
