import React, { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  FileText, 
  Search, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  XCircle,
  ArrowRight,
  TrendingUp,
  Calendar,
  Package
} from "lucide-react";
import { Link } from "wouter";
import ImportateurLayout from "@/components/ImportateurLayout";

const statusConfig: Record<string, { label: string; color: string; icon: any }> = {
  en_attente: { label: "En attente", color: "bg-yellow-500", icon: Clock },
  affectee: { label: "Affectée", color: "bg-blue-500", icon: Clock },
  controle_documentaire: { label: "Contrôle documentaire", color: "bg-purple-500", icon: FileText },
  controle_physique: { label: "Contrôle physique", color: "bg-indigo-500", icon: Package },
  controle_analyse: { label: "Analyse en cours", color: "bg-pink-500", icon: FileText },
  mise_en_conformite: { label: "Mise en conformité", color: "bg-orange-500", icon: AlertCircle },
  conforme: { label: "Conforme", color: "bg-green-500", icon: CheckCircle },
  non_conforme: { label: "Non conforme", color: "bg-red-500", icon: XCircle },
  enlevement_conditionne: { label: "Enlèvement conditionné", color: "bg-amber-500", icon: AlertCircle },
};

export default function PortailAccueil() {
  const [searchQuery, setSearchQuery] = useState("");
  const { data: dums, isLoading } = trpc.dums.list.useQuery({});

  // Statistiques
  const stats = {
    total: dums?.length || 0,
    enCours: dums?.filter(d => !['conforme', 'non_conforme'].includes(d.statut)).length || 0,
    conformes: dums?.filter(d => d.statut === 'conforme').length || 0,
    nonConformes: dums?.filter(d => d.statut === 'non_conforme').length || 0,
  };

  // DUM récentes (5 dernières)
  const recentDums = dums?.slice(0, 5) || [];

  // DUM en cours de traitement
  const dumsEnCours = dums?.filter(d => !['conforme', 'non_conforme'].includes(d.statut)).slice(0, 3) || [];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/portail/recherche?q=${encodeURIComponent(searchQuery)}`;
    }
  };

  return (
    <ImportateurLayout>
      <div className="space-y-6">
        {/* Welcome banner */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-6 text-white">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold mb-2">Bienvenue sur le Portail Importateur</h1>
              <p className="text-blue-100">
                Suivez vos déclarations d'importation en temps réel et accédez à vos documents.
              </p>
            </div>
            <form onSubmit={handleSearch} className="w-full md:w-auto">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Rechercher une DUM..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 w-full md:w-80 bg-white/10 border-white/20 text-white placeholder:text-blue-200 focus:bg-white focus:text-gray-900 focus:placeholder:text-gray-400"
                />
              </div>
            </form>
          </div>
        </div>

        {/* Stats cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="bg-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total DUM</p>
                  <p className="text-2xl font-bold">{stats.total}</p>
                </div>
                <div className="h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <FileText className="h-5 w-5 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">En cours</p>
                  <p className="text-2xl font-bold text-yellow-600">{stats.enCours}</p>
                </div>
                <div className="h-10 w-10 bg-yellow-100 rounded-full flex items-center justify-center">
                  <Clock className="h-5 w-5 text-yellow-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Conformes</p>
                  <p className="text-2xl font-bold text-green-600">{stats.conformes}</p>
                </div>
                <div className="h-10 w-10 bg-green-100 rounded-full flex items-center justify-center">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Non conformes</p>
                  <p className="text-2xl font-bold text-red-600">{stats.nonConformes}</p>
                </div>
                <div className="h-10 w-10 bg-red-100 rounded-full flex items-center justify-center">
                  <XCircle className="h-5 w-5 text-red-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* DUM en cours */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-yellow-500" />
                  DUM en cours de traitement
                </CardTitle>
                <CardDescription>Vos déclarations actuellement en cours de contrôle</CardDescription>
              </div>
              <Link href="/portail/mes-dum?statut=en_cours">
                <Button variant="ghost" size="sm">
                  Voir tout <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="text-center py-8 text-muted-foreground">Chargement...</div>
              ) : dumsEnCours.length > 0 ? (
                <div className="space-y-3">
                  {dumsEnCours.map((dum) => {
                    const status = statusConfig[dum.statut] || statusConfig.en_attente;
                    const StatusIcon = status.icon;
                    return (
                      <Link key={dum.id} href={`/portail/dum/${dum.id}`}>
                        <div className="flex items-center justify-between p-3 rounded-lg border hover:bg-accent transition-colors cursor-pointer">
                          <div className="flex items-center gap-3">
                            <div className={`h-10 w-10 rounded-full ${status.color} flex items-center justify-center`}>
                              <StatusIcon className="h-5 w-5 text-white" />
                            </div>
                            <div>
                              <div className="font-medium">{dum.numeroDUM}</div>
                              <div className="text-sm text-muted-foreground">{dum.descriptionMarchandise}</div>
                            </div>
                          </div>
                          <Badge variant="outline">{status.label}</Badge>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <CheckCircle className="h-12 w-12 mx-auto mb-4 text-green-500" />
                  <p>Aucune DUM en cours de traitement</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* DUM récentes */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-blue-500" />
                  DUM récentes
                </CardTitle>
                <CardDescription>Vos 5 dernières déclarations</CardDescription>
              </div>
              <Link href="/portail/mes-dum">
                <Button variant="ghost" size="sm">
                  Voir tout <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="text-center py-8 text-muted-foreground">Chargement...</div>
              ) : recentDums.length > 0 ? (
                <div className="space-y-3">
                  {recentDums.map((dum) => {
                    const status = statusConfig[dum.statut] || statusConfig.en_attente;
                    return (
                      <Link key={dum.id} href={`/portail/dum/${dum.id}`}>
                        <div className="flex items-center justify-between p-3 rounded-lg border hover:bg-accent transition-colors cursor-pointer">
                          <div>
                            <div className="font-medium">{dum.numeroDUM}</div>
                            <div className="text-sm text-muted-foreground">
                              {new Date(dum.dateReception).toLocaleDateString('fr-FR')}
                            </div>
                          </div>
                          <Badge className={`${status.color} text-white`}>{status.label}</Badge>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Aucune DUM trouvée</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick actions */}
        <Card>
          <CardHeader>
            <CardTitle>Actions rapides</CardTitle>
            <CardDescription>Accédez rapidement aux fonctionnalités principales</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Link href="/portail/mes-dum">
                <Button variant="outline" className="w-full h-auto py-4 flex flex-col items-center gap-2">
                  <FileText className="h-6 w-6 text-blue-500" />
                  <span>Mes DUM</span>
                </Button>
              </Link>
              <Link href="/portail/recherche">
                <Button variant="outline" className="w-full h-auto py-4 flex flex-col items-center gap-2">
                  <Search className="h-6 w-6 text-purple-500" />
                  <span>Rechercher</span>
                </Button>
              </Link>
              <Link href="/portail/documents">
                <Button variant="outline" className="w-full h-auto py-4 flex flex-col items-center gap-2">
                  <TrendingUp className="h-6 w-6 text-green-500" />
                  <span>Documents</span>
                </Button>
              </Link>
              <Link href="/portail/historique">
                <Button variant="outline" className="w-full h-auto py-4 flex flex-col items-center gap-2">
                  <Clock className="h-6 w-6 text-orange-500" />
                  <span>Historique</span>
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </ImportateurLayout>
  );
}
