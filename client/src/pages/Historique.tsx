import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  History, 
  Search, 
  FileText, 
  ClipboardList, 
  FileCheck, 
  Package, 
  FlaskConical, 
  AlertTriangle, 
  CheckCircle, 
  XCircle,
  User,
  Calendar,
  Clock,
  ArrowRight,
  Filter
} from "lucide-react";
import { Link } from "wouter";

interface TimelineEvent {
  id: number;
  type: string;
  action: string;
  description: string;
  timestamp: Date;
  userId?: number;
  userName?: string;
  dumId: number;
  numeroDUM: string;
  details?: string;
}

export default function Historique() {
  const [searchTerm, setSearchTerm] = useState("");
  const [dateDebut, setDateDebut] = useState("");
  const [dateFin, setDateFin] = useState("");
  const [typeAction, setTypeAction] = useState<string>("all");
  const [selectedDUM, setSelectedDUM] = useState<string>("all");

  const historiqueLoading = false;
  const { data: dums } = trpc.dums.list.useQuery({});
  const { data: controlesDoc } = trpc.controlesDocumentaires.list.useQuery();
  const { data: controlesPhys } = trpc.controlesPhysiques.list.useQuery();
  const { data: controlesAnal } = trpc.controlesAnalyse.list.useQuery();
  const { data: misesEnConformite } = trpc.misesEnConformite.list.useQuery();

  // Construire la timeline complète à partir de toutes les sources
  const buildTimeline = (): TimelineEvent[] => {
    const events: TimelineEvent[] = [];

    // Ajouter les DUM (réception)
    dums?.forEach(dum => {
      events.push({
        id: dum.id * 1000,
        type: "reception",
        action: "Réception DUM",
        description: `Déclaration ${dum.numeroDUM} reçue`,
        timestamp: new Date(dum.dateReception),
        dumId: dum.id,
        numeroDUM: dum.numeroDUM,
        details: `Importateur: ${dum.importateurNom}, Marchandise: ${dum.descriptionMarchandise}`,
      });

      // Ajouter l'affectation si elle existe
      if (dum.dateAffectation && dum.organismeId) {
        events.push({
          id: dum.id * 1000 + 1,
          type: "affectation",
          action: "Affectation",
          description: `DUM ${dum.numeroDUM} affectée`,
          timestamp: new Date(dum.dateAffectation),
          dumId: dum.id,
          numeroDUM: dum.numeroDUM,
          details: `Mode: ${dum.modeAffectation || 'Manuel'}`,
        });
      }
    });

    // Ajouter les contrôles documentaires
    controlesDoc?.forEach(ctrl => {
      const dum = dums?.find(d => d.id === ctrl.dumId);
      if (ctrl.dateDebut) {
        events.push({
          id: ctrl.id * 1000 + 100,
          type: "controle_documentaire",
          action: "Contrôle documentaire",
          description: `Contrôle documentaire ${ctrl.statut === 'termine' ? 'terminé' : 'en cours'}`,
          timestamp: new Date(ctrl.dateFin || ctrl.dateDebut),
          userId: ctrl.controleurId || undefined,
          dumId: ctrl.dumId,
          numeroDUM: dum?.numeroDUM || `DUM-${ctrl.dumId}`,
          details: ctrl.resultat ? `Résultat: ${ctrl.resultat}` : undefined,
        });
      }
    });

    // Ajouter les contrôles physiques
    controlesPhys?.forEach(ctrl => {
      const dum = dums?.find(d => d.id === ctrl.dumId);
      if (ctrl.datePlanifiee) {
        events.push({
          id: ctrl.id * 1000 + 200,
          type: "controle_physique",
          action: "Contrôle physique",
          description: `Contrôle physique ${ctrl.statut === 'termine' ? 'terminé' : ctrl.statut === 'planifie' ? 'planifié' : 'en cours'}`,
          timestamp: new Date(ctrl.dateRealisation || ctrl.datePlanifiee),
          userId: ctrl.controleurId || undefined,
          dumId: ctrl.dumId,
          numeroDUM: dum?.numeroDUM || `DUM-${ctrl.dumId}`,
          details: ctrl.resultat ? `Résultat: ${ctrl.resultat}` : undefined,
        });
      }
    });

    // Ajouter les analyses
    controlesAnal?.forEach(ctrl => {
      const dum = dums?.find(d => d.id === ctrl.dumId);
      if (ctrl.dateEnvoi) {
        events.push({
          id: ctrl.id * 1000 + 300,
          type: "controle_analyse",
          action: "Analyse laboratoire",
          description: `Analyse ${ctrl.statut === 'termine' ? 'terminée' : ctrl.statut === 'en_cours' ? 'en cours' : 'en attente'}`,
          timestamp: new Date(ctrl.dateResultat || ctrl.dateEnvoi),
          dumId: ctrl.dumId,
          numeroDUM: dum?.numeroDUM || `DUM-${ctrl.dumId}`,
          details: ctrl.resultat ? `Résultat: ${ctrl.resultat}` : undefined,
        });
      }
    });

    // Ajouter les mises en conformité
    misesEnConformite?.forEach(mec => {
      const dum = dums?.find(d => d.id === mec.dumId);
      events.push({
        id: mec.id * 1000 + 400,
        type: "mise_en_conformite",
        action: "Mise en conformité",
        description: `Non-conformité détectée: ${mec.typeNonConformite}`,
        timestamp: new Date(mec.createdAt),
        dumId: mec.dumId,
        numeroDUM: dum?.numeroDUM || `DUM-${mec.dumId}`,
        details: mec.descriptionNonConformite || undefined,
      });

      if (mec.statut === 'conforme') {
        events.push({
          id: mec.id * 1000 + 401,
          type: "validation",
          action: "Validation conformité",
          description: `Mise en conformité validée`,
          timestamp: new Date(mec.updatedAt),
          dumId: mec.dumId,
          numeroDUM: dum?.numeroDUM || `DUM-${mec.dumId}`,
        });
      }
    });

    // Note: L'historique des actions sera ajouté ici quand le router sera disponible

    // Trier par date décroissante
    return events.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  };

  const getActionLabel = (type: string): string => {
    const labels: Record<string, string> = {
      reception: "Réception DUM",
      affectation: "Affectation",
      controle_documentaire: "Contrôle documentaire",
      controle_physique: "Contrôle physique",
      controle_analyse: "Analyse laboratoire",
      mise_en_conformite: "Mise en conformité",
      validation: "Validation",
      changement_statut: "Changement de statut",
      commentaire: "Commentaire",
    };
    return labels[type] || type;
  };

  const getActionIcon = (type: string) => {
    const icons: Record<string, React.ReactNode> = {
      reception: <FileText className="h-4 w-4" />,
      affectation: <ClipboardList className="h-4 w-4" />,
      controle_documentaire: <FileCheck className="h-4 w-4" />,
      controle_physique: <Package className="h-4 w-4" />,
      controle_analyse: <FlaskConical className="h-4 w-4" />,
      mise_en_conformite: <AlertTriangle className="h-4 w-4" />,
      validation: <CheckCircle className="h-4 w-4" />,
      changement_statut: <ArrowRight className="h-4 w-4" />,
      commentaire: <History className="h-4 w-4" />,
    };
    return icons[type] || <History className="h-4 w-4" />;
  };

  const getActionColor = (type: string): string => {
    const colors: Record<string, string> = {
      reception: "bg-blue-500",
      affectation: "bg-purple-500",
      controle_documentaire: "bg-cyan-500",
      controle_physique: "bg-indigo-500",
      controle_analyse: "bg-pink-500",
      mise_en_conformite: "bg-orange-500",
      validation: "bg-green-500",
      changement_statut: "bg-gray-500",
      commentaire: "bg-slate-500",
    };
    return colors[type] || "bg-gray-500";
  };

  const timeline = buildTimeline();

  // Filtrer les événements
  const filteredTimeline = timeline.filter(event => {
    // Recherche textuelle
    const matchesSearch = 
      searchTerm === "" ||
      event.numeroDUM.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.description.toLowerCase().includes(searchTerm.toLowerCase());

    // Filtre par dates
    const matchesDateDebut = !dateDebut || event.timestamp >= new Date(dateDebut);
    const matchesDateFin = !dateFin || event.timestamp <= new Date(dateFin + "T23:59:59");

    // Filtre par type d'action
    const matchesType = typeAction === "all" || event.type === typeAction;

    // Filtre par DUM
    const matchesDUM = selectedDUM === "all" || event.dumId.toString() === selectedDUM;

    return matchesSearch && matchesDateDebut && matchesDateFin && matchesType && matchesDUM;
  });

  const resetFilters = () => {
    setSearchTerm("");
    setDateDebut("");
    setDateFin("");
    setTypeAction("all");
    setSelectedDUM("all");
  };

  // Grouper par date
  const groupedByDate = filteredTimeline.reduce((acc, event) => {
    const dateKey = event.timestamp.toLocaleDateString('fr-FR');
    if (!acc[dateKey]) {
      acc[dateKey] = [];
    }
    acc[dateKey].push(event);
    return acc;
  }, {} as Record<string, TimelineEvent[]>);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Historique et traçabilité</h1>
        <p className="text-muted-foreground mt-2">
          Timeline complète de toutes les actions sur les DUM
        </p>
      </div>

      {/* Filtres */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filtres
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Recherche textuelle */}
          <div className="space-y-2">
            <Label htmlFor="search">Recherche</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="search"
                placeholder="Numéro DUM, action, description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Filtre par dates */}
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

            {/* Filtre par type */}
            <div className="space-y-2">
              <Label>Type d'action</Label>
              <Select value={typeAction} onValueChange={setTypeAction}>
                <SelectTrigger>
                  <SelectValue placeholder="Tous les types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les types</SelectItem>
                  <SelectItem value="reception">Réception DUM</SelectItem>
                  <SelectItem value="affectation">Affectation</SelectItem>
                  <SelectItem value="controle_documentaire">Contrôle documentaire</SelectItem>
                  <SelectItem value="controle_physique">Contrôle physique</SelectItem>
                  <SelectItem value="controle_analyse">Analyse laboratoire</SelectItem>
                  <SelectItem value="mise_en_conformite">Mise en conformité</SelectItem>
                  <SelectItem value="validation">Validation</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Filtre par DUM */}
            <div className="space-y-2">
              <Label>DUM spécifique</Label>
              <Select value={selectedDUM} onValueChange={setSelectedDUM}>
                <SelectTrigger>
                  <SelectValue placeholder="Toutes les DUM" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toutes les DUM</SelectItem>
                  {dums?.map((dum) => (
                    <SelectItem key={dum.id} value={dum.id.toString()}>
                      {dum.numeroDUM}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <Button onClick={resetFilters} variant="outline">
              Réinitialiser
            </Button>
            <div className="ml-auto text-sm text-muted-foreground flex items-center gap-2">
              <History className="h-4 w-4" />
              {filteredTimeline.length} événements
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Timeline */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="h-5 w-5" />
            Timeline des actions
          </CardTitle>
          <CardDescription>
            Historique chronologique de toutes les opérations
          </CardDescription>
        </CardHeader>
        <CardContent>
          {historiqueLoading ? (
            <div className="text-center py-8 text-muted-foreground">Chargement...</div>
          ) : Object.keys(groupedByDate).length > 0 ? (
            <div className="space-y-8">
              {Object.entries(groupedByDate).map(([date, events]) => (
                <div key={date}>
                  {/* En-tête de date */}
                  <div className="flex items-center gap-4 mb-4">
                    <div className="flex items-center gap-2 bg-muted px-3 py-1 rounded-full">
                      <Calendar className="h-4 w-4" />
                      <span className="font-medium">{date}</span>
                    </div>
                    <div className="flex-1 h-px bg-border"></div>
                    <Badge variant="outline">{events.length} événements</Badge>
                  </div>

                  {/* Événements de la journée */}
                  <div className="relative pl-8 space-y-4">
                    {/* Ligne verticale */}
                    <div className="absolute left-3 top-0 bottom-0 w-0.5 bg-border"></div>

                    {events.map((event, index) => (
                      <div key={event.id} className="relative">
                        {/* Point sur la timeline */}
                        <div className={`absolute -left-5 w-4 h-4 rounded-full ${getActionColor(event.type)} flex items-center justify-center`}>
                          <div className="w-2 h-2 bg-white rounded-full"></div>
                        </div>

                        {/* Carte de l'événement */}
                        <div className="ml-4 p-4 border rounded-lg hover:bg-accent transition-colors">
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-3">
                              <div className={`p-2 rounded-lg ${getActionColor(event.type)} text-white`}>
                                {getActionIcon(event.type)}
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <h4 className="font-semibold">{event.action}</h4>
                                  <Badge variant="outline" className="text-xs">
                                    {event.numeroDUM}
                                  </Badge>
                                </div>
                                <p className="text-sm text-muted-foreground">{event.description}</p>
                              </div>
                            </div>
                            <div className="text-right text-sm text-muted-foreground">
                              <div className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {event.timestamp.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                              </div>
                            </div>
                          </div>

                          {/* Détails supplémentaires */}
                          {(event.details || event.userId) && (
                            <div className="mt-3 pt-3 border-t text-sm">
                              {event.details && (
                                <p className="text-muted-foreground">{event.details}</p>
                              )}
                              {event.userId && (
                                <div className="flex items-center gap-1 mt-1 text-muted-foreground">
                                  <User className="h-3 w-3" />
                                  <span>Utilisateur #{event.userId}</span>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Lien vers la DUM */}
                          <div className="mt-3">
                            <Link href={`/dum/${event.dumId}`}>
                              <Button variant="ghost" size="sm" className="text-xs">
                                Voir la DUM <ArrowRight className="h-3 w-3 ml-1" />
                              </Button>
                            </Link>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <History className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Aucun événement trouvé</p>
              <p className="text-sm mt-2">Essayez de modifier vos critères de recherche</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
