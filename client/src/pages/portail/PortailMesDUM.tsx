import React, { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  FileText, 
  Search, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  XCircle,
  ArrowRight,
  Filter,
  Package,
  Calendar,
  MapPin,
  Eye
} from "lucide-react";
import { Link } from "wouter";
import ImportateurLayout from "@/components/ImportateurLayout";

const statusConfig: Record<string, { label: string; color: string; bgColor: string; icon: any }> = {
  en_attente: { label: "En attente", color: "text-yellow-700", bgColor: "bg-yellow-100", icon: Clock },
  affectee: { label: "Affectée", color: "text-blue-700", bgColor: "bg-blue-100", icon: Clock },
  controle_documentaire: { label: "Contrôle documentaire", color: "text-purple-700", bgColor: "bg-purple-100", icon: FileText },
  controle_physique: { label: "Contrôle physique", color: "text-indigo-700", bgColor: "bg-indigo-100", icon: Package },
  controle_analyse: { label: "Analyse en cours", color: "text-pink-700", bgColor: "bg-pink-100", icon: FileText },
  mise_en_conformite: { label: "Mise en conformité", color: "text-orange-700", bgColor: "bg-orange-100", icon: AlertCircle },
  conforme: { label: "Conforme", color: "text-green-700", bgColor: "bg-green-100", icon: CheckCircle },
  non_conforme: { label: "Non conforme", color: "text-red-700", bgColor: "bg-red-100", icon: XCircle },
  enlevement_conditionne: { label: "Enlèvement conditionné", color: "text-amber-700", bgColor: "bg-amber-100", icon: AlertCircle },
};

export default function PortailMesDUM() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const { data: dums, isLoading } = trpc.dums.list.useQuery({});

  // Filtrer les DUM
  const filteredDums = dums?.filter(dum => {
    const matchesSearch = 
      searchTerm === "" ||
      dum.numeroDUM.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dum.descriptionMarchandise.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dum.codeSH.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === "all" || dum.statut === statusFilter;

    return matchesSearch && matchesStatus;
  }) || [];

  // Statistiques
  const stats = {
    total: dums?.length || 0,
    enCours: dums?.filter(d => !['conforme', 'non_conforme'].includes(d.statut)).length || 0,
    conformes: dums?.filter(d => d.statut === 'conforme').length || 0,
  };

  return (
    <ImportateurLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold">Mes déclarations</h1>
          <p className="text-muted-foreground">
            Consultez et suivez toutes vos déclarations d'importation
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold">{stats.total}</p>
              <p className="text-sm text-muted-foreground">Total</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-yellow-600">{stats.enCours}</p>
              <p className="text-sm text-muted-foreground">En cours</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-green-600">{stats.conformes}</p>
              <p className="text-sm text-muted-foreground">Conformes</p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Rechercher par numéro DUM, marchandise, code SH..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full md:w-48">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Filtrer par statut" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les statuts</SelectItem>
                  <SelectItem value="en_attente">En attente</SelectItem>
                  <SelectItem value="affectee">Affectée</SelectItem>
                  <SelectItem value="controle_documentaire">Contrôle documentaire</SelectItem>
                  <SelectItem value="controle_physique">Contrôle physique</SelectItem>
                  <SelectItem value="controle_analyse">Analyse</SelectItem>
                  <SelectItem value="mise_en_conformite">Mise en conformité</SelectItem>
                  <SelectItem value="conforme">Conforme</SelectItem>
                  <SelectItem value="non_conforme">Non conforme</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Liste des DUM */}
        <Card>
          <CardHeader>
            <CardTitle>Liste des DUM</CardTitle>
            <CardDescription>{filteredDums.length} déclaration(s) trouvée(s)</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-12 text-muted-foreground">
                <Clock className="h-8 w-8 animate-spin mx-auto mb-4" />
                <p>Chargement...</p>
              </div>
            ) : filteredDums.length > 0 ? (
              <div className="space-y-4">
                {filteredDums.map((dum) => {
                  const status = statusConfig[dum.statut] || statusConfig.en_attente;
                  const StatusIcon = status.icon;
                  return (
                    <div key={dum.id} className="border rounded-lg p-4 hover:bg-accent/50 transition-colors">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-start gap-4">
                          <div className={`h-12 w-12 rounded-lg ${status.bgColor} flex items-center justify-center flex-shrink-0`}>
                            <StatusIcon className={`h-6 w-6 ${status.color}`} />
                          </div>
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-semibold">{dum.numeroDUM}</h3>
                              <Badge className={`${status.bgColor} ${status.color}`}>
                                {status.label}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">
                              {dum.descriptionMarchandise}
                            </p>
                            <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                {new Date(dum.dateReception).toLocaleDateString('fr-FR')}
                              </span>
                              <span className="flex items-center gap-1">
                                <MapPin className="h-3 w-3" />
                                {dum.paysOrigine}
                              </span>
                              <span className="flex items-center gap-1">
                                <Package className="h-3 w-3" />
                                Code SH: {dum.codeSH}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 md:flex-shrink-0">
                          <Link href={`/portail/dum/${dum.id}`}>
                            <Button variant="outline" size="sm">
                              <Eye className="h-4 w-4 mr-2" />
                              Voir détails
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="font-medium">Aucune DUM trouvée</p>
                <p className="text-sm mt-1">Essayez de modifier vos critères de recherche</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </ImportateurLayout>
  );
}
