import React, { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Search, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  XCircle,
  FileText,
  Package,
  Calendar,
  MapPin,
  Eye
} from "lucide-react";
import { Link, useSearch } from "wouter";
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

export default function PortailRecherche() {
  const searchParams = useSearch();
  const urlQuery = new URLSearchParams(searchParams).get('q') || '';
  
  const [numeroDUM, setNumeroDUM] = useState(urlQuery);
  const [ice, setIce] = useState("");
  const [dateDebut, setDateDebut] = useState("");
  const [dateFin, setDateFin] = useState("");
  const [hasSearched, setHasSearched] = useState(!!urlQuery);

  const { data: dums, isLoading } = trpc.dums.list.useQuery({});

  // Filtrer les DUM selon les critères
  const filteredDums = hasSearched ? dums?.filter(dum => {
    const matchesNumero = !numeroDUM || dum.numeroDUM.toLowerCase().includes(numeroDUM.toLowerCase());
    const matchesICE = !ice || (dum.importateurICE && dum.importateurICE.toLowerCase().includes(ice.toLowerCase()));
    
    const dumDate = new Date(dum.dateReception);
    const matchesDateDebut = !dateDebut || dumDate >= new Date(dateDebut);
    const matchesDateFin = !dateFin || dumDate <= new Date(dateFin + "T23:59:59");

    return matchesNumero && matchesICE && matchesDateDebut && matchesDateFin;
  }) || [] : [];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setHasSearched(true);
  };

  const handleReset = () => {
    setNumeroDUM("");
    setIce("");
    setDateDebut("");
    setDateFin("");
    setHasSearched(false);
  };

  return (
    <ImportateurLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold">Recherche de DUM</h1>
          <p className="text-muted-foreground">
            Recherchez une déclaration par son numéro, ICE ou date
          </p>
        </div>

        {/* Formulaire de recherche */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              Critères de recherche
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSearch} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="numeroDUM">Numéro DUM</Label>
                  <Input
                    id="numeroDUM"
                    placeholder="Ex: DUM-2025-000001"
                    value={numeroDUM}
                    onChange={(e) => setNumeroDUM(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ice">ICE Importateur</Label>
                  <Input
                    id="ice"
                    placeholder="Ex: 001234567000089"
                    value={ice}
                    onChange={(e) => setIce(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="dateDebut" className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    Date début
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
                    Date fin
                  </Label>
                  <Input
                    id="dateFin"
                    type="date"
                    value={dateFin}
                    onChange={(e) => setDateFin(e.target.value)}
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <Button type="submit">
                  <Search className="h-4 w-4 mr-2" />
                  Rechercher
                </Button>
                <Button type="button" variant="outline" onClick={handleReset}>
                  Réinitialiser
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Résultats */}
        {hasSearched && (
          <Card>
            <CardHeader>
              <CardTitle>Résultats de recherche</CardTitle>
              <CardDescription>
                {filteredDums.length} déclaration(s) trouvée(s)
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Clock className="h-8 w-8 animate-spin mx-auto mb-4" />
                  <p>Recherche en cours...</p>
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
                                {dum.importateurICE && (
                                  <span>ICE: {dum.importateurICE}</span>
                                )}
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
                  <Search className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p className="font-medium">Aucune DUM trouvée</p>
                  <p className="text-sm mt-1">Essayez de modifier vos critères de recherche</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Instructions */}
        {!hasSearched && (
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="p-6">
              <h3 className="font-medium text-blue-900 mb-2">Comment rechercher ?</h3>
              <ul className="text-sm text-blue-700 space-y-2">
                <li>• Entrez le numéro complet ou partiel de votre DUM</li>
                <li>• Utilisez votre ICE pour retrouver toutes vos déclarations</li>
                <li>• Filtrez par période en spécifiant les dates de début et fin</li>
                <li>• Combinez plusieurs critères pour affiner votre recherche</li>
              </ul>
            </CardContent>
          </Card>
        )}
      </div>
    </ImportateurLayout>
  );
}
