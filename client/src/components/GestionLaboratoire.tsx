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
  ClipboardList,
  Download,
  Printer
} from "lucide-react";
import { RapportPrelevementPDF } from "./RapportPrelevementPDF";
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
  laboratoireCode?: string;
  laboratoireTelephone?: string;
  laboratoireEmail?: string;
  laboratoireDelai?: number;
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

interface DUMInfo {
  numeroDUM: string;
  importateurNom: string;
  importateurICE?: string;
  descriptionMarchandise: string;
  paysOrigine?: string;
  valeurDeclaree?: number;
  dateReception: string;
}

interface ControleurInfo {
  nom: string;
  matricule: string;
  grade?: string;
  organisme?: string;
}

interface GestionLaboratoireProps {
  dumId: number;
  prelevements: Prelevement[];
  laboratoires: Laboratoire[];
  dumInfo?: DUMInfo;
  controleurInfo?: ControleurInfo;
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
  dumInfo,
  controleurInfo,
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
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <FlaskConical className="h-5 w-5" />
                Gestion des Prélèvements et Laboratoires
              </CardTitle>
              <CardDescription>
                Suivi des analyses en laboratoire pour la DUM
              </CardDescription>
            </div>
            {dumInfo && prelevements.length > 0 && (
              <RapportPrelevementPDF
                dum={dumInfo}
                echantillons={prelevements.map(p => ({
                  id: p.id,
                  numeroEchantillon: p.numeroEchantillon,
                  typeAnalyse: p.typeAnalyse,
                  statut: p.statut,
                  resultat: p.resultat,
                  laboratoireNom: p.laboratoireNom,
                  datePrelevement: p.datePrelevement,
                  dateResultat: p.dateResultat,
                  observations: p.observations,
                }))}
                controleur={controleurInfo}
              />
            )}
          </div>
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
            <div className={`text-center p-3 rounded-lg ${stats.nonConformes > 0 ? 'bg-red-100 dark:bg-red-900 border-2 border-red-500 animate-pulse' : 'bg-red-50 dark:bg-red-950'}`}>
              <div className="text-2xl font-bold text-red-600">{stats.nonConformes}</div>
              <div className="text-sm text-muted-foreground">Non conformes</div>
            </div>
          </div>
          
          {/* Alerte si résultats non conformes */}
          {stats.nonConformes > 0 && (
            <div className="mt-4 p-4 bg-red-100 dark:bg-red-900/50 border border-red-300 dark:border-red-700 rounded-lg">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-6 w-6 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-red-800 dark:text-red-300">
                    Attention : {stats.nonConformes} résultat{stats.nonConformes > 1 ? 's' : ''} non conforme{stats.nonConformes > 1 ? 's' : ''} détecté{stats.nonConformes > 1 ? 's' : ''}
                  </h4>
                  <p className="text-sm text-red-700 dark:text-red-400 mt-1">
                    Des analyses ont révélé des non-conformités. Une action corrective est requise avant la mainlevée de la marchandise.
                    L'importateur a été notifié automatiquement.
                  </p>
                  <div className="flex gap-2 mt-3">
                    <Badge variant="destructive">Blocage douanier actif</Badge>
                    <Badge variant="outline" className="border-red-300 text-red-700 dark:border-red-700 dark:text-red-400">
                      Mise en conformité requise
                    </Badge>
                  </div>
                </div>
              </div>
            </div>
          )}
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
                          <div className="text-muted-foreground">{labo?.code || prelevement.laboratoireCode}</div>
                          {(labo?.telephone || prelevement.laboratoireTelephone) && (
                            <div className="flex items-center gap-1">
                              <Phone className="h-3 w-3" />
                              {labo?.telephone || prelevement.laboratoireTelephone}
                            </div>
                          )}
                          {(labo?.email || prelevement.laboratoireEmail) && (
                            <div className="flex items-center gap-1">
                              <Mail className="h-3 w-3" />
                              {labo?.email || prelevement.laboratoireEmail}
                            </div>
                          )}
                          <div className="flex items-center gap-1 text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            Délai moyen: {labo?.delaiMoyen || prelevement.laboratoireDelai || 5} jours
                          </div>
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
                    <div className={`mt-4 pt-4 border-t ${prelevement.resultat === 'non_conforme' ? 'bg-red-50 dark:bg-red-950/30 -mx-6 px-6 pb-4 border-red-200 dark:border-red-800' : ''}`}>
                      {prelevement.resultat === 'non_conforme' ? (
                        <div className="space-y-3">
                          <div className="flex items-center gap-2 text-red-700 dark:text-red-400">
                            <AlertCircle className="h-5 w-5" />
                            <span className="font-semibold">ALERTE : Résultat Non Conforme</span>
                          </div>
                          <div className="p-3 bg-red-100 dark:bg-red-900/50 rounded-lg border border-red-300 dark:border-red-700">
                            <div className="text-sm font-medium text-red-800 dark:text-red-300 mb-2">Détails de la non-conformité :</div>
                            <p className="text-sm text-red-700 dark:text-red-400 whitespace-pre-wrap">{prelevement.observations}</p>
                          </div>
                          <div className="flex gap-2 mt-2">
                            <Badge variant="destructive" className="text-xs">
                              Action corrective requise
                            </Badge>
                            <Badge variant="outline" className="text-xs border-red-300 text-red-700 dark:border-red-700 dark:text-red-400">
                              Notification envoyée à l'importateur
                            </Badge>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="text-sm text-muted-foreground mb-1">Observations</div>
                          <p className="text-sm">{prelevement.observations}</p>
                        </>
                      )}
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

      {/* Dialog de saisie résultat amélioré */}
      <Dialog open={showResultatDialog} onOpenChange={setShowResultatDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ClipboardList className="h-5 w-5" />
              Saisir le résultat d'analyse
            </DialogTitle>
            <DialogDescription>
              Échantillon: <strong>{selectedPrelevement?.numeroEchantillon}</strong> - {selectedPrelevement?.typeAnalyse}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6">
            {/* Informations de l'échantillon */}
            <div className="p-4 bg-muted rounded-lg">
              <h4 className="font-medium mb-2">Informations de l'échantillon</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Type d'analyse:</span>
                  <span className="ml-2 font-medium">{selectedPrelevement?.typeAnalyse}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Date prélèvement:</span>
                  <span className="ml-2 font-medium">
                    {selectedPrelevement?.datePrelevement ? new Date(selectedPrelevement.datePrelevement).toLocaleDateString('fr-FR') : 'N/A'}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">Laboratoire:</span>
                  <span className="ml-2 font-medium">{selectedPrelevement?.laboratoireNom || 'Non affecté'}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Mode:</span>
                  <span className="ml-2 font-medium">
                    {selectedPrelevement?.modeAffectation === 'automatique' ? 'Automatique' : 'Manuel'}
                  </span>
                </div>
              </div>
            </div>

            {/* Résultat de l'analyse */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-base font-semibold">Résultat de l'analyse *</Label>
                <div className="grid grid-cols-2 gap-4">
                  <div
                    className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                      resultat === 'conforme'
                        ? 'border-green-500 bg-green-50 dark:bg-green-950'
                        : 'border-muted hover:border-green-300'
                    }`}
                    onClick={() => setResultat('conforme')}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`h-10 w-10 rounded-full flex items-center justify-center ${
                        resultat === 'conforme' ? 'bg-green-500 text-white' : 'bg-muted'
                      }`}>
                        <CheckCircle className="h-6 w-6" />
                      </div>
                      <div>
                        <div className="font-semibold">Conforme</div>
                        <div className="text-sm text-muted-foreground">L'échantillon respecte les normes</div>
                      </div>
                    </div>
                  </div>
                  <div
                    className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                      resultat === 'non_conforme'
                        ? 'border-red-500 bg-red-50 dark:bg-red-950'
                        : 'border-muted hover:border-red-300'
                    }`}
                    onClick={() => setResultat('non_conforme')}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`h-10 w-10 rounded-full flex items-center justify-center ${
                        resultat === 'non_conforme' ? 'bg-red-500 text-white' : 'bg-muted'
                      }`}>
                        <AlertCircle className="h-6 w-6" />
                      </div>
                      <div>
                        <div className="font-semibold">Non conforme</div>
                        <div className="text-sm text-muted-foreground">L'échantillon ne respecte pas les normes</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Paramètres analysés (si non conforme) */}
              {resultat === 'non_conforme' && (
                <div className="space-y-2 p-4 border border-red-200 dark:border-red-800 rounded-lg bg-red-50/50 dark:bg-red-950/50">
                  <Label className="text-red-700 dark:text-red-400">Paramètres non conformes *</Label>
                  <Input
                    placeholder="Ex: Taux de pesticides, Métaux lourds, Micro-organismes..."
                    className="border-red-200 dark:border-red-800"
                  />
                  <p className="text-xs text-red-600 dark:text-red-400">
                    Indiquez les paramètres qui ne respectent pas les normes
                  </p>
                </div>
              )}

              {/* Observations détaillées */}
              <div className="space-y-2">
                <Label>Observations détaillées</Label>
                <Textarea
                  value={observations}
                  onChange={(e) => setObservations(e.target.value)}
                  placeholder="Décrivez les résultats de l'analyse, les méthodes utilisées, les valeurs mesurées..."
                  rows={4}
                />
              </div>

              {/* Upload du rapport */}
              <div className="space-y-2">
                <Label>Rapport d'analyse (PDF)</Label>
                <div className="border-2 border-dashed rounded-lg p-6 text-center hover:border-primary/50 transition-colors cursor-pointer">
                  <FileText className="h-10 w-10 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    Cliquez pour téléverser le rapport d'analyse du laboratoire
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Formats acceptés: PDF (max 10 Mo)
                  </p>
                  <input type="file" accept=".pdf" className="hidden" />
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowResultatDialog(false)}>
              Annuler
            </Button>
            <Button 
              onClick={handleSaisirResultat} 
              disabled={loading || !resultat}
              className={resultat === 'conforme' ? 'bg-green-600 hover:bg-green-700' : resultat === 'non_conforme' ? 'bg-red-600 hover:bg-red-700' : ''}
            >
              {loading ? <RefreshCw className="h-4 w-4 mr-2 animate-spin" /> : <CheckCircle className="h-4 w-4 mr-2" />}
              Enregistrer le résultat
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default GestionLaboratoire;
