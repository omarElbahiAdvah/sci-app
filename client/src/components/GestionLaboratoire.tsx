import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { 
  FlaskConical, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  Building2,
  Calendar,
  FileText,
  Send,
  RefreshCw,
  MapPin,
  Phone,
  Mail,
  Timer,
  Beaker,
  ClipboardList
} from "lucide-react";
import { toast } from "sonner";

interface Laboratoire {
  id: number;
  nom: string;
  code: string;
  adresse?: string;
  telephone?: string;
  email?: string;
  specialites: string[];
  delaiMoyen: number; // en jours
  actif: boolean;
}

interface Prelevement {
  id: number;
  dumId: number;
  numeroEchantillon: string;
  typeAnalyse: string;
  laboratoireId?: number;
  laboratoireNom?: string;
  datePrelevement: string;
  dateEnvoi?: string;
  dateReceptionLabo?: string;
  dateResultatPrevu?: string;
  dateResultat?: string;
  statut: "preleve" | "envoye" | "en_analyse" | "termine";
  resultat?: "conforme" | "non_conforme";
  rapportUrl?: string;
  observations?: string;
  modeAffectation: "automatique" | "manuel";
}

interface GestionLaboratoireProps {
  dumId: number;
  prelevements: Prelevement[];
  laboratoires: Laboratoire[];
  onAffecterLabo?: (prelevementId: number, laboratoireId: number) => Promise<void>;
  onEnvoyerEchantillon?: (prelevementId: number) => Promise<void>;
  onSaisirResultat?: (prelevementId: number, resultat: string, observations: string) => Promise<void>;
  readOnly?: boolean;
}

// Laboratoires par défaut (à remplacer par les données réelles)
const defaultLaboratoires: Laboratoire[] = [
  { id: 1, nom: "LPEE - Laboratoire Public d'Essais et d'Études", code: "LPEE", specialites: ["chimie", "materiaux", "alimentaire"], delaiMoyen: 7, actif: true },
  { id: 2, nom: "ONSSA - Laboratoire Régional Casablanca", code: "ONSSA-CASA", specialites: ["sanitaire", "phytosanitaire"], delaiMoyen: 5, actif: true },
  { id: 3, nom: "IMANOR - Laboratoire de Métrologie", code: "IMANOR-LM", specialites: ["metrologie", "qualite"], delaiMoyen: 10, actif: true },
  { id: 4, nom: "Institut Pasteur du Maroc", code: "IPM", specialites: ["microbiologie", "virologie"], delaiMoyen: 14, actif: true },
  { id: 5, nom: "Laboratoire National de Contrôle des Médicaments", code: "LNCM", specialites: ["pharmaceutique", "cosmetique"], delaiMoyen: 21, actif: true },
];

function getStatutBadge(statut: string) {
  switch (statut) {
    case "preleve":
      return <Badge variant="secondary"><Beaker className="h-3 w-3 mr-1" />Prélevé</Badge>;
    case "envoye":
      return <Badge className="bg-blue-500"><Send className="h-3 w-3 mr-1" />Envoyé</Badge>;
    case "en_analyse":
      return <Badge className="bg-purple-500"><FlaskConical className="h-3 w-3 mr-1" />En analyse</Badge>;
    case "termine":
      return <Badge className="bg-green-500"><CheckCircle className="h-3 w-3 mr-1" />Terminé</Badge>;
    default:
      return <Badge variant="outline">{statut}</Badge>;
  }
}

function getResultatBadge(resultat?: string) {
  if (!resultat) return null;
  return resultat === "conforme" 
    ? <Badge className="bg-green-500">Conforme</Badge>
    : <Badge variant="destructive">Non conforme</Badge>;
}

function calculateProgress(prelevement: Prelevement): number {
  switch (prelevement.statut) {
    case "preleve": return 25;
    case "envoye": return 50;
    case "en_analyse": return 75;
    case "termine": return 100;
    default: return 0;
  }
}

function calculateDelaiRestant(dateResultatPrevu?: string): { jours: number; depasse: boolean } {
  if (!dateResultatPrevu) return { jours: 0, depasse: false };
  const maintenant = new Date();
  const datePrevue = new Date(dateResultatPrevu);
  const diff = Math.ceil((datePrevue.getTime() - maintenant.getTime()) / (1000 * 60 * 60 * 24));
  return { jours: Math.abs(diff), depasse: diff < 0 };
}

export function GestionLaboratoire({
  dumId,
  prelevements,
  laboratoires = defaultLaboratoires,
  onAffecterLabo,
  onEnvoyerEchantillon,
  onSaisirResultat,
  readOnly = false
}: GestionLaboratoireProps) {
  const [showAffectationDialog, setShowAffectationDialog] = useState(false);
  const [showResultatDialog, setShowResultatDialog] = useState(false);
  const [selectedPrelevement, setSelectedPrelevement] = useState<Prelevement | null>(null);
  const [selectedLabo, setSelectedLabo] = useState<string>("");
  const [resultat, setResultat] = useState<string>("");
  const [observations, setObservations] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAffectation = async () => {
    if (!selectedPrelevement || !selectedLabo) return;
    
    setLoading(true);
    try {
      if (onAffecterLabo) {
        await onAffecterLabo(selectedPrelevement.id, parseInt(selectedLabo));
      }
      toast.success("Laboratoire affecté avec succès");
      setShowAffectationDialog(false);
      setSelectedLabo("");
    } catch (error) {
      toast.error("Erreur lors de l'affectation");
    } finally {
      setLoading(false);
    }
  };

  const handleSaisirResultat = async () => {
    if (!selectedPrelevement || !resultat) return;
    
    setLoading(true);
    try {
      if (onSaisirResultat) {
        await onSaisirResultat(selectedPrelevement.id, resultat, observations);
      }
      toast.success("Résultat enregistré");
      setShowResultatDialog(false);
      setResultat("");
      setObservations("");
    } catch (error) {
      toast.error("Erreur lors de l'enregistrement");
    } finally {
      setLoading(false);
    }
  };

  // Statistiques
  const stats = {
    total: prelevements.length,
    enCours: prelevements.filter(p => p.statut !== "termine").length,
    termines: prelevements.filter(p => p.statut === "termine").length,
    conformes: prelevements.filter(p => p.resultat === "conforme").length,
    nonConformes: prelevements.filter(p => p.resultat === "non_conforme").length,
  };

  return (
    <div className="space-y-6">
      {/* En-tête avec statistiques */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FlaskConical className="h-5 w-5" />
            Gestion des Prélèvements et Laboratoires
          </CardTitle>
          <CardDescription>
            Suivi des analyses en laboratoire pour la DUM
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="text-center p-3 bg-muted rounded-lg">
              <div className="text-2xl font-bold">{stats.total}</div>
              <div className="text-sm text-muted-foreground">Total</div>
            </div>
            <div className="text-center p-3 bg-blue-50 dark:bg-blue-950 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{stats.enCours}</div>
              <div className="text-sm text-muted-foreground">En cours</div>
            </div>
            <div className="text-center p-3 bg-green-50 dark:bg-green-950 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{stats.termines}</div>
              <div className="text-sm text-muted-foreground">Terminés</div>
            </div>
            <div className="text-center p-3 bg-emerald-50 dark:bg-emerald-950 rounded-lg">
              <div className="text-2xl font-bold text-emerald-600">{stats.conformes}</div>
              <div className="text-sm text-muted-foreground">Conformes</div>
            </div>
            <div className="text-center p-3 bg-red-50 dark:bg-red-950 rounded-lg">
              <div className="text-2xl font-bold text-red-600">{stats.nonConformes}</div>
              <div className="text-sm text-muted-foreground">Non conformes</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Liste des prélèvements */}
      {prelevements.length > 0 ? (
        <div className="space-y-4">
          {prelevements.map((prelevement) => {
            const labo = laboratoires.find(l => l.id === prelevement.laboratoireId);
            const delai = calculateDelaiRestant(prelevement.dateResultatPrevu);
            const progress = calculateProgress(prelevement);

            return (
              <Card key={prelevement.id}>
                <CardContent className="pt-6">
                  <div className="flex flex-col lg:flex-row lg:items-start gap-6">
                    {/* Informations principales */}
                    <div className="flex-1 space-y-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-lg">{prelevement.numeroEchantillon}</h3>
                            {getStatutBadge(prelevement.statut)}
                            {getResultatBadge(prelevement.resultat)}
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">
                            {prelevement.typeAnalyse}
                          </p>
                        </div>
                        <Badge variant="outline">
                          {prelevement.modeAffectation === "automatique" ? "Auto" : "Manuel"}
                        </Badge>
                      </div>

                      {/* Barre de progression */}
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Progression</span>
                          <span>{progress}%</span>
                        </div>
                        <Progress value={progress} className="h-2" />
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>Prélevé</span>
                          <span>Envoyé</span>
                          <span>En analyse</span>
                          <span>Terminé</span>
                        </div>
                      </div>

                      {/* Dates */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                        <div>
                          <div className="text-muted-foreground flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            Prélèvement
                          </div>
                          <div className="font-medium">
                            {new Date(prelevement.datePrelevement).toLocaleDateString('fr-FR')}
                          </div>
                        </div>
                        {prelevement.dateEnvoi && (
                          <div>
                            <div className="text-muted-foreground flex items-center gap-1">
                              <Send className="h-3 w-3" />
                              Envoi
                            </div>
                            <div className="font-medium">
                              {new Date(prelevement.dateEnvoi).toLocaleDateString('fr-FR')}
                            </div>
                          </div>
                        )}
                        {prelevement.dateResultatPrevu && (
                          <div>
                            <div className="text-muted-foreground flex items-center gap-1">
                              <Timer className="h-3 w-3" />
                              Résultat prévu
                            </div>
                            <div className={`font-medium ${delai.depasse ? 'text-red-600' : ''}`}>
                              {new Date(prelevement.dateResultatPrevu).toLocaleDateString('fr-FR')}
                              {delai.depasse && <span className="text-xs ml-1">(+{delai.jours}j)</span>}
                            </div>
                          </div>
                        )}
                        {prelevement.dateResultat && (
                          <div>
                            <div className="text-muted-foreground flex items-center gap-1">
                              <CheckCircle className="h-3 w-3" />
                              Résultat
                            </div>
                            <div className="font-medium">
                              {new Date(prelevement.dateResultat).toLocaleDateString('fr-FR')}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <Separator orientation="vertical" className="hidden lg:block h-auto" />

                    {/* Informations laboratoire */}
                    <div className="lg:w-72 space-y-4">
                      <h4 className="font-medium flex items-center gap-2">
                        <Building2 className="h-4 w-4" />
                        Laboratoire
                      </h4>
                      
                      {labo || prelevement.laboratoireNom ? (
                        <div className="space-y-2 text-sm">
                          <div className="font-semibold">{labo?.nom || prelevement.laboratoireNom}</div>
                          {labo && (
                            <>
                              <div className="text-muted-foreground">{labo.code}</div>
                              {labo.telephone && (
                                <div className="flex items-center gap-1">
                                  <Phone className="h-3 w-3" />
                                  {labo.telephone}
                                </div>
                              )}
                              {labo.email && (
                                <div className="flex items-center gap-1">
                                  <Mail className="h-3 w-3" />
                                  {labo.email}
                                </div>
                              )}
                              <div className="flex items-center gap-1 text-muted-foreground">
                                <Clock className="h-3 w-3" />
                                Délai moyen: {labo.delaiMoyen} jours
                              </div>
                            </>
                          )}
                        </div>
                      ) : (
                        <div className="text-center py-4 text-muted-foreground">
                          <Building2 className="h-8 w-8 mx-auto mb-2 opacity-50" />
                          <p className="text-sm">Non affecté</p>
                          {!readOnly && (
                            <Button 
                              size="sm" 
                              className="mt-2"
                              onClick={() => {
                                setSelectedPrelevement(prelevement);
                                setShowAffectationDialog(true);
                              }}
                            >
                              Affecter un laboratoire
                            </Button>
                          )}
                        </div>
                      )}

                      {/* Actions */}
                      {!readOnly && prelevement.statut !== "termine" && (
                        <div className="space-y-2">
                          {prelevement.statut === "preleve" && prelevement.laboratoireId && (
                            <Button 
                              size="sm" 
                              className="w-full"
                              onClick={() => onEnvoyerEchantillon?.(prelevement.id)}
                            >
                              <Send className="h-4 w-4 mr-2" />
                              Envoyer au laboratoire
                            </Button>
                          )}
                          {prelevement.statut === "en_analyse" && (
                            <Button 
                              size="sm" 
                              className="w-full"
                              onClick={() => {
                                setSelectedPrelevement(prelevement);
                                setShowResultatDialog(true);
                              }}
                            >
                              <ClipboardList className="h-4 w-4 mr-2" />
                              Saisir le résultat
                            </Button>
                          )}
                        </div>
                      )}

                      {/* Rapport */}
                      {prelevement.rapportUrl && (
                        <Button variant="outline" size="sm" className="w-full" asChild>
                          <a href={prelevement.rapportUrl} target="_blank" rel="noopener noreferrer">
                            <FileText className="h-4 w-4 mr-2" />
                            Voir le rapport
                          </a>
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Observations */}
                  {prelevement.observations && (
                    <div className="mt-4 pt-4 border-t">
                      <div className="text-sm text-muted-foreground mb-1">Observations</div>
                      <p className="text-sm">{prelevement.observations}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <FlaskConical className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Aucun prélèvement pour cette DUM</p>
            <p className="text-sm mt-1">Les analyses en laboratoire apparaîtront ici</p>
          </CardContent>
        </Card>
      )}

      {/* Dialog d'affectation */}
      <Dialog open={showAffectationDialog} onOpenChange={setShowAffectationDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Affecter un laboratoire</DialogTitle>
            <DialogDescription>
              Sélectionnez le laboratoire pour l'analyse de l'échantillon {selectedPrelevement?.numeroEchantillon}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Laboratoire</Label>
              <Select value={selectedLabo} onValueChange={setSelectedLabo}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner un laboratoire" />
                </SelectTrigger>
                <SelectContent>
                  {laboratoires.filter(l => l.actif).map(labo => (
                    <SelectItem key={labo.id} value={labo.id.toString()}>
                      <div className="flex flex-col">
                        <span>{labo.nom}</span>
                        <span className="text-xs text-muted-foreground">
                          Délai moyen: {labo.delaiMoyen} jours
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAffectationDialog(false)}>
              Annuler
            </Button>
            <Button onClick={handleAffectation} disabled={loading || !selectedLabo}>
              {loading ? <RefreshCw className="h-4 w-4 mr-2 animate-spin" /> : null}
              Affecter
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog de saisie résultat */}
      <Dialog open={showResultatDialog} onOpenChange={setShowResultatDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Saisir le résultat d'analyse</DialogTitle>
            <DialogDescription>
              Échantillon: {selectedPrelevement?.numeroEchantillon}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Résultat</Label>
              <Select value={resultat} onValueChange={setResultat}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner le résultat" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="conforme">Conforme</SelectItem>
                  <SelectItem value="non_conforme">Non conforme</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Observations</Label>
              <Textarea
                value={observations}
                onChange={(e) => setObservations(e.target.value)}
                placeholder="Observations sur l'analyse..."
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowResultatDialog(false)}>
              Annuler
            </Button>
            <Button onClick={handleSaisirResultat} disabled={loading || !resultat}>
              {loading ? <RefreshCw className="h-4 w-4 mr-2 animate-spin" /> : null}
              Enregistrer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default GestionLaboratoire;
