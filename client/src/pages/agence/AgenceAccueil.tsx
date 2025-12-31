import React, { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { AgenceLayout } from "@/components/AgenceLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  ClipboardList, 
  FileCheck, 
  Package, 
  FlaskConical,
  Clock,
  CheckCircle,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  Calendar
} from "lucide-react";

// Récupérer l'organisme connecté depuis localStorage
const AGENCE_KEY = "sci_agence_organisme";

export function getAgenceOrganisme(): { id: number; code: string; nom: string; type: string } | null {
  const stored = localStorage.getItem(AGENCE_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      return null;
    }
  }
  return null;
}

export function setAgenceOrganisme(organisme: { id: number; code: string; nom: string; type: string }): void {
  localStorage.setItem(AGENCE_KEY, JSON.stringify(organisme));
}

export function removeAgenceOrganisme(): void {
  localStorage.removeItem(AGENCE_KEY);
}

export default function AgenceAccueil() {
  const [, navigate] = useLocation();
  const [organisme, setOrganisme] = useState<{ id: number; code: string; nom: string; type: string } | null>(null);

  useEffect(() => {
    const org = getAgenceOrganisme();
    if (!org) {
      navigate("/agence/login");
    } else {
      setOrganisme(org);
    }
  }, [navigate]);

  // Queries pour les statistiques de l'organisme
  const { data: dums } = trpc.dums.list.useQuery();
  const { data: controlesDoc } = trpc.controlesDocumentaires.list.useQuery();
  const { data: controlesPhys } = trpc.controlesPhysiques.list.useQuery();
  const { data: controlesAnalyse } = trpc.controlesAnalyse.list.useQuery();

  // Filtrer les DUM affectées à cet organisme
  const dumsOrganisme = dums?.filter(dum => dum.organismeId === organisme?.id) || [];
  const dumsEnAttente = dumsOrganisme.filter(dum => dum.statut === "affectee" || dum.statut === "controle_documentaire" || dum.statut === "controle_physique" || dum.statut === "controle_analyse");
  const dumsTerminees = dumsOrganisme.filter(dum => dum.statut === "conforme" || dum.statut === "non_conforme");

  // Contrôles de cet organisme
  const controlesDocOrg = controlesDoc?.filter(c => 
    dumsOrganisme.some(d => d.id === c.dumId)
  ) || [];
  const controlesPhysOrg = controlesPhys?.filter(c => 
    dumsOrganisme.some(d => d.id === c.dumId)
  ) || [];
  const controlesAnalyseOrg = controlesAnalyse?.filter(c => 
    dumsOrganisme.some(d => d.id === c.dumId)
  ) || [];

  const handleLogout = () => {
    removeAgenceOrganisme();
    navigate("/agence/login");
  };

  if (!organisme) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent"></div>
          <p className="mt-4 text-muted-foreground">Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <AgenceLayout organisme={organisme} onLogout={handleLogout}>
      <div className="space-y-6">
        {/* En-tête */}
        <div>
          <h1 className="text-2xl font-bold">Tableau de bord</h1>
          <p className="text-muted-foreground">
            Bienvenue sur le portail de {organisme.nom}
          </p>
        </div>

        {/* Statistiques principales */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Dossiers affectés</CardTitle>
              <ClipboardList className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{dumsOrganisme.length}</div>
              <p className="text-xs text-muted-foreground">
                Total des DUM assignées
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">En attente</CardTitle>
              <Clock className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{dumsEnAttente.length}</div>
              <p className="text-xs text-muted-foreground">
                Dossiers à traiter
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Traités</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{dumsTerminees.length}</div>
              <p className="text-xs text-muted-foreground">
                Dossiers terminés
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Taux de conformité</CardTitle>
              <TrendingUp className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                {dumsTerminees.length > 0 
                  ? Math.round((dumsTerminees.filter(d => d.statut === "conforme").length / dumsTerminees.length) * 100)
                  : 0}%
              </div>
              <p className="text-xs text-muted-foreground">
                Sur les dossiers traités
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Contrôles par type */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <FileCheck className="h-5 w-5 text-blue-500" />
                Contrôles documentaires
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">En cours</span>
                  <Badge variant="outline">
                    {controlesDocOrg.filter(c => c.statut === "en_cours").length}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Terminés</span>
                  <Badge variant="secondary">
                    {controlesDocOrg.filter(c => c.statut === "termine").length}
                  </Badge>
                </div>
              </div>
              <Button 
                variant="link" 
                className="mt-4 p-0 h-auto"
                onClick={() => navigate("/agence/controle-documentaire")}
              >
                Voir les contrôles <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Package className="h-5 w-5 text-purple-500" />
                Contrôles physiques
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Planifiés</span>
                  <Badge variant="outline">
                    {controlesPhysOrg.filter(c => c.statut === "planifie").length}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Terminés</span>
                  <Badge variant="secondary">
                    {controlesPhysOrg.filter(c => c.statut === "termine").length}
                  </Badge>
                </div>
              </div>
              <Button 
                variant="link" 
                className="mt-4 p-0 h-auto"
                onClick={() => navigate("/agence/controle-physique")}
              >
                Voir les contrôles <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <FlaskConical className="h-5 w-5 text-green-500" />
                Analyses laboratoire
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">En cours</span>
                  <Badge variant="outline">
                    {controlesAnalyseOrg.filter(c => c.statut === "en_cours").length}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Terminées</span>
                  <Badge variant="secondary">
                    {controlesAnalyseOrg.filter(c => c.statut === "termine").length}
                  </Badge>
                </div>
              </div>
              <Button 
                variant="link" 
                className="mt-4 p-0 h-auto"
                onClick={() => navigate("/agence/analyses")}
              >
                Voir les analyses <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Dossiers récents à traiter */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-500" />
              Dossiers prioritaires à traiter
            </CardTitle>
            <CardDescription>
              Les dossiers en attente de contrôle par ordre de priorité
            </CardDescription>
          </CardHeader>
          <CardContent>
            {dumsEnAttente.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <CheckCircle className="h-12 w-12 mx-auto mb-4 text-green-500" />
                <p>Tous les dossiers ont été traités !</p>
              </div>
            ) : (
              <div className="space-y-4">
                {dumsEnAttente.slice(0, 5).map((dum) => (
                  <div 
                    key={dum.id} 
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 cursor-pointer"
                    onClick={() => navigate(`/agence/dossiers/${dum.id}`)}
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100">
                        <ClipboardList className="h-5 w-5 text-orange-600" />
                      </div>
                      <div>
                        <div className="font-medium">{dum.numeroDUM}</div>
                        <div className="text-sm text-muted-foreground">
                          {dum.importateurNom} - {dum.descriptionMarchandise}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="text-sm text-muted-foreground flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(dum.createdAt).toLocaleDateString("fr-FR")}
                        </div>
                        <Badge variant={dum.niveauRisque === "eleve" ? "destructive" : dum.niveauRisque === "moyen" ? "secondary" : "outline"}>
                          Risque {dum.niveauRisque}
                        </Badge>
                      </div>
                      <ArrowRight className="h-5 w-5 text-muted-foreground" />
                    </div>
                  </div>
                ))}
                
                {dumsEnAttente.length > 5 && (
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => navigate("/agence/dossiers")}
                  >
                    Voir tous les dossiers ({dumsEnAttente.length})
                  </Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AgenceLayout>
  );
}
