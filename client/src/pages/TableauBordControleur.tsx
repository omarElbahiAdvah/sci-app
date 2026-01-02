import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Link } from "wouter";
import { 
  User, 
  ClipboardCheck, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle,
  TrendingUp,
  Calendar,
  FileText,
  ArrowRight,
  Activity,
  Target,
  Award,
  BarChart3
} from "lucide-react";

export default function TableauBordControleur() {
  const { data: dashboard, isLoading } = trpc.controleurs.monTableauDeBord.useQuery();
  const { data: statsGlobales } = trpc.controleurs.stats.useQuery();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Chargement du tableau de bord...</div>
      </div>
    );
  }

  if (!dashboard) {
    return (
      <div className="space-y-6">
        <div className="text-center py-12">
          <User className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-700">Accès non autorisé</h2>
          <p className="text-gray-500 mt-2">
            Vous n'êtes pas enregistré en tant que contrôleur dans le système.
          </p>
          <p className="text-gray-400 text-sm mt-4">
            Contactez l'administrateur pour obtenir un accès contrôleur.
          </p>
        </div>
      </div>
    );
  }

  const { controleur, dumsEnCours, dumsTerminees, stats } = dashboard;
  const tauxCharge = (stats.chargeActuelle / stats.chargeMaximale) * 100;

  const getStatutBadge = (statut: string) => {
    const badges: Record<string, { variant: "default" | "secondary" | "destructive" | "outline"; label: string }> = {
      en_attente: { variant: "secondary", label: "En attente" },
      affectee: { variant: "outline", label: "Affectée" },
      controle_documentaire: { variant: "default", label: "Contrôle doc." },
      controle_physique: { variant: "default", label: "Contrôle phys." },
      controle_analyse: { variant: "default", label: "Analyse" },
      mise_en_conformite: { variant: "destructive", label: "Mise en conformité" },
      conforme: { variant: "default", label: "Conforme" },
      non_conforme: { variant: "destructive", label: "Non conforme" },
    };
    const badge = badges[statut] || { variant: "outline" as const, label: statut };
    return <Badge variant={badge.variant}>{badge.label}</Badge>;
  };

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <ClipboardCheck className="h-7 w-7 text-green-600" />
            Mon Tableau de Bord
          </h1>
          <p className="text-gray-600 mt-1">
            Bienvenue, {controleur.matricule} - Vue personnalisée de votre activité
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={controleur.disponible ? "default" : "destructive"} className="text-sm">
            {controleur.disponible ? "Disponible" : "Indisponible"}
          </Badge>
          {controleur.grade && (
            <Badge variant="outline" className="text-sm">{controleur.grade}</Badge>
          )}
        </div>
      </div>

      {/* Statistiques rapides */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">DUM en cours</p>
                <p className="text-3xl font-bold text-blue-600">{stats.enCours}</p>
              </div>
              <Clock className="h-10 w-10 text-blue-200" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Terminées ce mois</p>
                <p className="text-3xl font-bold text-green-600">{stats.terminesMois}</p>
              </div>
              <CheckCircle2 className="h-10 w-10 text-green-200" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-emerald-500">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Conformes</p>
                <p className="text-3xl font-bold text-emerald-600">{stats.conformesMois}</p>
              </div>
              <Award className="h-10 w-10 text-emerald-200" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-red-500">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Non conformes</p>
                <p className="text-3xl font-bold text-red-600">{stats.nonConformesMois}</p>
              </div>
              <XCircle className="h-10 w-10 text-red-200" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charge de travail et performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-blue-600" />
              Charge de travail
            </CardTitle>
            <CardDescription>
              Votre capacité actuelle de traitement
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>DUM assignées</span>
                <span className="font-medium">{stats.chargeActuelle} / {stats.chargeMaximale}</span>
              </div>
              <Progress 
                value={tauxCharge} 
                className={`h-3 ${tauxCharge > 80 ? 'bg-red-100' : tauxCharge > 60 ? 'bg-yellow-100' : 'bg-green-100'}`}
              />
              <p className="text-xs text-gray-500">
                {tauxCharge < 50 ? "Capacité disponible" : 
                 tauxCharge < 80 ? "Charge modérée" : 
                 "Charge élevée"}
              </p>
            </div>

            <div className="pt-4 border-t">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <p className="text-2xl font-bold text-gray-700">
                    {parseFloat(stats.tauxConformite?.toString() || "0").toFixed(0)}%
                  </p>
                  <p className="text-xs text-gray-500">Taux de conformité</p>
                </div>
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <p className="text-2xl font-bold text-gray-700">
                    {controleur.nombreControlesMois || 0}
                  </p>
                  <p className="text-xs text-gray-500">Contrôles ce mois</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-purple-600" />
              Statistiques globales
            </CardTitle>
            <CardDescription>
              Performance de l'ensemble des contrôleurs
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {statsGlobales && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <p className="text-xl font-bold text-blue-700">{statsGlobales.totalActifs}</p>
                    <p className="text-xs text-blue-600">Contrôleurs actifs</p>
                  </div>
                  <div className="p-3 bg-green-50 rounded-lg">
                    <p className="text-xl font-bold text-green-700">{statsGlobales.disponibles}</p>
                    <p className="text-xs text-green-600">Disponibles</p>
                  </div>
                </div>
                <div className="pt-2">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-500">Charge globale</span>
                    <span>{statsGlobales.chargeGlobale} / {statsGlobales.capaciteGlobale}</span>
                  </div>
                  <Progress 
                    value={(statsGlobales.chargeGlobale / statsGlobales.capaciteGlobale) * 100} 
                    className="h-2"
                  />
                </div>
                <div className="text-center p-3 bg-purple-50 rounded-lg">
                  <p className="text-xl font-bold text-purple-700">{statsGlobales.controlesMois}</p>
                  <p className="text-xs text-purple-600">Contrôles ce mois (tous)</p>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* DUM en cours */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-orange-600" />
                DUM en cours de traitement
              </CardTitle>
              <CardDescription>
                {dumsEnCours.length} dossier(s) en attente de traitement
              </CardDescription>
            </div>
            <Link href="/liste-dum">
              <Button variant="outline" size="sm">
                Voir toutes les DUM
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          {dumsEnCours.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <CheckCircle2 className="h-12 w-12 mx-auto mb-3 text-green-300" />
              <p>Aucune DUM en cours de traitement</p>
              <p className="text-sm">Vous êtes à jour !</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>N° DUM</TableHead>
                  <TableHead>Importateur</TableHead>
                  <TableHead>Marchandise</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Date assignation</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {dumsEnCours.slice(0, 10).map((dum: any) => (
                  <TableRow key={dum.id}>
                    <TableCell className="font-medium">{dum.numeroDUM}</TableCell>
                    <TableCell>{dum.importateurNom}</TableCell>
                    <TableCell className="max-w-[200px] truncate">
                      {dum.descriptionMarchandise}
                    </TableCell>
                    <TableCell>{getStatutBadge(dum.statut)}</TableCell>
                    <TableCell>
                      {dum.dateAssignation 
                        ? new Date(dum.dateAssignation).toLocaleDateString('fr-FR')
                        : '-'}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Link href={`/dum-workflow/${dum.id}`}>
                          <Button size="sm" variant="outline">
                            <FileText className="h-4 w-4 mr-1" />
                            Workflow
                          </Button>
                        </Link>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Historique récent */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-gray-600" />
            Dossiers récemment traités
          </CardTitle>
          <CardDescription>
            Vos 10 derniers dossiers terminés
          </CardDescription>
        </CardHeader>
        <CardContent>
          {dumsTerminees.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <FileText className="h-12 w-12 mx-auto mb-3 text-gray-300" />
              <p>Aucun dossier terminé récemment</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>N° DUM</TableHead>
                  <TableHead>Importateur</TableHead>
                  <TableHead>Décision</TableHead>
                  <TableHead>Date décision</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {dumsTerminees.map((dum: any) => (
                  <TableRow key={dum.id}>
                    <TableCell className="font-medium">{dum.numeroDUM}</TableCell>
                    <TableCell>{dum.importateurNom}</TableCell>
                    <TableCell>
                      {dum.decisionFinale === 'conforme' ? (
                        <Badge className="bg-green-100 text-green-800">
                          <CheckCircle2 className="h-3 w-3 mr-1" />
                          Conforme
                        </Badge>
                      ) : (
                        <Badge className="bg-red-100 text-red-800">
                          <XCircle className="h-3 w-3 mr-1" />
                          Non conforme
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      {dum.dateDecision 
                        ? new Date(dum.dateDecision).toLocaleDateString('fr-FR')
                        : '-'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Informations du profil */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5 text-gray-600" />
            Mon profil contrôleur
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-gray-500">Matricule</p>
              <p className="font-medium">{controleur.matricule}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Grade</p>
              <p className="font-medium">{controleur.grade || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Bureau de douane</p>
              <p className="font-medium">{controleur.bureauDouane || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Zone</p>
              <p className="font-medium">{controleur.zone || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Contrôles totaux</p>
              <p className="font-medium">{controleur.nombreControlesTotal || 0}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Note performance</p>
              <p className="font-medium">
                {controleur.notePerformance ? `${controleur.notePerformance}/5` : '-'}
              </p>
            </div>
            <div className="col-span-2">
              <p className="text-sm text-gray-500">Spécialisations</p>
              <div className="flex flex-wrap gap-1 mt-1">
                {(controleur.specialisations as string[])?.map((spec: string) => (
                  <Badge key={spec} variant="secondary" className="text-xs">
                    {spec}
                  </Badge>
                )) || <span className="text-gray-400">Aucune</span>}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
