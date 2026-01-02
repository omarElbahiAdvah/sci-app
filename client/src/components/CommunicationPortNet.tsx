import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { 
  Send, 
  CheckCircle, 
  XCircle,
  Clock,
  AlertTriangle,
  RefreshCw,
  History,
  ExternalLink,
  FileText,
  Building2,
  Calendar
} from "lucide-react";
import { toast } from "sonner";

interface TransmissionPortNet {
  id: number;
  dateTransmission: string;
  typeMessage: "resultat_controle" | "demande_info" | "notification" | "correction";
  statut: "en_attente" | "envoye" | "confirme" | "erreur";
  contenu: string;
  reponsePortNet?: string;
  codeRetour?: string;
  erreurMessage?: string;
}

interface ResultatControle {
  decision: "conforme" | "non_conforme" | "mise_en_conformite" | "enlevement_conditionne";
  motif?: string;
  dateDecision: string;
  controleurNom?: string;
  organismeNom?: string;
}

interface CommunicationPortNetProps {
  dumId: number;
  numeroDUM: string;
  resultatControle?: ResultatControle;
  transmissions: TransmissionPortNet[];
  onEnvoyerResultat?: (decision: string, motif: string) => Promise<void>;
  onRetransmettre?: (transmissionId: number) => Promise<void>;
  readOnly?: boolean;
}

function getStatutTransmissionBadge(statut: string) {
  switch (statut) {
    case "en_attente":
      return <Badge variant="secondary"><Clock className="h-3 w-3 mr-1" />En attente</Badge>;
    case "envoye":
      return <Badge className="bg-blue-500"><Send className="h-3 w-3 mr-1" />Envoyé</Badge>;
    case "confirme":
      return <Badge className="bg-green-500"><CheckCircle className="h-3 w-3 mr-1" />Confirmé</Badge>;
    case "erreur":
      return <Badge variant="destructive"><XCircle className="h-3 w-3 mr-1" />Erreur</Badge>;
    default:
      return <Badge variant="outline">{statut}</Badge>;
  }
}

function getDecisionConfig(decision: string) {
  switch (decision) {
    case "conforme":
      return {
        label: "Conforme",
        description: "La marchandise est conforme aux normes",
        icon: <CheckCircle className="h-6 w-6" />,
        color: "bg-green-500",
        bgColor: "bg-green-50 dark:bg-green-950",
        textColor: "text-green-600"
      };
    case "non_conforme":
      return {
        label: "Non Conforme",
        description: "La marchandise ne respecte pas les normes",
        icon: <XCircle className="h-6 w-6" />,
        color: "bg-red-500",
        bgColor: "bg-red-50 dark:bg-red-950",
        textColor: "text-red-600"
      };
    case "mise_en_conformite":
      return {
        label: "Mise en Conformité",
        description: "Actions correctives requises",
        icon: <AlertTriangle className="h-6 w-6" />,
        color: "bg-orange-500",
        bgColor: "bg-orange-50 dark:bg-orange-950",
        textColor: "text-orange-600"
      };
    case "enlevement_conditionne":
      return {
        label: "Enlèvement Conditionné",
        description: "Enlèvement autorisé sous conditions",
        icon: <AlertTriangle className="h-6 w-6" />,
        color: "bg-amber-500",
        bgColor: "bg-amber-50 dark:bg-amber-950",
        textColor: "text-amber-600"
      };
    default:
      return {
        label: "Non déterminé",
        description: "Décision en attente",
        icon: <Clock className="h-6 w-6" />,
        color: "bg-gray-500",
        bgColor: "bg-gray-50 dark:bg-gray-950",
        textColor: "text-gray-600"
      };
  }
}

export function CommunicationPortNet({
  dumId,
  numeroDUM,
  resultatControle,
  transmissions,
  onEnvoyerResultat,
  onRetransmettre,
  readOnly = false
}: CommunicationPortNetProps) {
  const [showEnvoiDialog, setShowEnvoiDialog] = useState(false);
  const [decision, setDecision] = useState<string>("");
  const [motif, setMotif] = useState("");
  const [loading, setLoading] = useState(false);

  const handleEnvoyerResultat = async () => {
    if (!decision) {
      toast.error("Veuillez sélectionner une décision");
      return;
    }

    setLoading(true);
    try {
      if (onEnvoyerResultat) {
        await onEnvoyerResultat(decision, motif);
      }
      toast.success("Résultat transmis à PortNet");
      setShowEnvoiDialog(false);
      setDecision("");
      setMotif("");
    } catch (error) {
      toast.error("Erreur lors de la transmission");
    } finally {
      setLoading(false);
    }
  };

  const handleRetransmettre = async (transmissionId: number) => {
    setLoading(true);
    try {
      if (onRetransmettre) {
        await onRetransmettre(transmissionId);
      }
      toast.success("Retransmission effectuée");
    } catch (error) {
      toast.error("Erreur lors de la retransmission");
    } finally {
      setLoading(false);
    }
  };

  const derniereTransmissionConfirmee = transmissions.find(t => t.statut === "confirme");
  const transmissionsEnErreur = transmissions.filter(t => t.statut === "erreur");

  return (
    <div className="space-y-6">
      {/* Résultat du contrôle */}
      {resultatControle && (
        <Card className={getDecisionConfig(resultatControle.decision).bgColor}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Résultat du Contrôle
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-6">
              <div className={`p-4 rounded-full ${getDecisionConfig(resultatControle.decision).color} text-white`}>
                {getDecisionConfig(resultatControle.decision).icon}
              </div>
              <div className="flex-1">
                <div className={`text-2xl font-bold ${getDecisionConfig(resultatControle.decision).textColor}`}>
                  {getDecisionConfig(resultatControle.decision).label}
                </div>
                <div className="text-muted-foreground mt-1">
                  {getDecisionConfig(resultatControle.decision).description}
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    {new Date(resultatControle.dateDecision).toLocaleDateString('fr-FR', {
                      day: '2-digit',
                      month: 'long',
                      year: 'numeric'
                    })}
                  </div>
                  {resultatControle.controleurNom && (
                    <div className="flex items-center gap-1">
                      <Building2 className="h-4 w-4 text-muted-foreground" />
                      {resultatControle.controleurNom}
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            {resultatControle.motif && (
              <div className="mt-4 p-3 bg-background rounded-lg border">
                <div className="text-sm font-medium mb-1">Motif de la décision</div>
                <div className="text-sm text-muted-foreground">{resultatControle.motif}</div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Statut de transmission PortNet */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Send className="h-5 w-5" />
                Communication PortNet
              </CardTitle>
              <CardDescription>
                Transmission des résultats au système PortNet
              </CardDescription>
            </div>
            {!readOnly && resultatControle && !derniereTransmissionConfirmee && (
              <Button onClick={() => setShowEnvoiDialog(true)}>
                <Send className="h-4 w-4 mr-2" />
                Transmettre le résultat
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {/* Statut actuel */}
          {derniereTransmissionConfirmee ? (
            <div className="p-4 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg mb-4">
              <div className="flex items-center gap-3">
                <CheckCircle className="h-8 w-8 text-green-600" />
                <div>
                  <div className="font-semibold text-green-800 dark:text-green-200">
                    Résultat transmis avec succès
                  </div>
                  <div className="text-sm text-green-700 dark:text-green-300">
                    Confirmé par PortNet le {new Date(derniereTransmissionConfirmee.dateTransmission).toLocaleDateString('fr-FR')}
                  </div>
                  {derniereTransmissionConfirmee.codeRetour && (
                    <div className="text-xs text-muted-foreground mt-1">
                      Code retour: {derniereTransmissionConfirmee.codeRetour}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : transmissionsEnErreur.length > 0 ? (
            <div className="p-4 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg mb-4">
              <div className="flex items-center gap-3">
                <AlertTriangle className="h-8 w-8 text-red-600" />
                <div className="flex-1">
                  <div className="font-semibold text-red-800 dark:text-red-200">
                    Erreur de transmission
                  </div>
                  <div className="text-sm text-red-700 dark:text-red-300">
                    {transmissionsEnErreur[0].erreurMessage || "La transmission a échoué"}
                  </div>
                </div>
                {!readOnly && (
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => handleRetransmettre(transmissionsEnErreur[0].id)}
                    disabled={loading}
                  >
                    <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                    Réessayer
                  </Button>
                )}
              </div>
            </div>
          ) : !resultatControle ? (
            <div className="p-4 bg-muted rounded-lg text-center">
              <Clock className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
              <div className="font-medium">En attente du résultat de contrôle</div>
              <div className="text-sm text-muted-foreground">
                Le résultat doit être saisi avant la transmission à PortNet
              </div>
            </div>
          ) : (
            <div className="p-4 bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 rounded-lg">
              <div className="flex items-center gap-3">
                <Clock className="h-8 w-8 text-amber-600" />
                <div>
                  <div className="font-semibold text-amber-800 dark:text-amber-200">
                    Résultat non transmis
                  </div>
                  <div className="text-sm text-amber-700 dark:text-amber-300">
                    Le résultat du contrôle n'a pas encore été communiqué à PortNet
                  </div>
                </div>
              </div>
            </div>
          )}

          <Separator className="my-4" />

          {/* Historique des transmissions */}
          <div>
            <h4 className="font-medium flex items-center gap-2 mb-3">
              <History className="h-4 w-4" />
              Historique des transmissions
            </h4>
            
            {transmissions.length > 0 ? (
              <div className="space-y-3">
                {transmissions.map((transmission) => (
                  <div 
                    key={transmission.id} 
                    className="p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          {getStatutTransmissionBadge(transmission.statut)}
                          <span className="text-sm text-muted-foreground">
                            {new Date(transmission.dateTransmission).toLocaleString('fr-FR')}
                          </span>
                        </div>
                        <div className="mt-2 text-sm">
                          <span className="font-medium">Type:</span>{' '}
                          {transmission.typeMessage.replace(/_/g, ' ')}
                        </div>
                        {transmission.contenu && (
                          <div className="mt-1 text-sm text-muted-foreground line-clamp-2">
                            {transmission.contenu}
                          </div>
                        )}
                        {transmission.erreurMessage && (
                          <div className="mt-2 text-sm text-red-600">
                            Erreur: {transmission.erreurMessage}
                          </div>
                        )}
                        {transmission.reponsePortNet && (
                          <div className="mt-2 text-sm text-green-600">
                            Réponse: {transmission.reponsePortNet}
                          </div>
                        )}
                      </div>
                      {transmission.statut === "erreur" && !readOnly && (
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleRetransmettre(transmission.id)}
                          disabled={loading}
                        >
                          <RefreshCw className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 text-muted-foreground">
                <History className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">Aucune transmission effectuée</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Lien vers PortNet */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium">Accès PortNet</div>
              <div className="text-sm text-muted-foreground">
                Consulter la DUM {numeroDUM} sur le portail PortNet
              </div>
            </div>
            <Button variant="outline" asChild>
              <a 
                href={`https://portnet.ma/dum/${numeroDUM}`} 
                target="_blank" 
                rel="noopener noreferrer"
              >
                <ExternalLink className="h-4 w-4 mr-2" />
                Ouvrir PortNet
              </a>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Dialog d'envoi */}
      <Dialog open={showEnvoiDialog} onOpenChange={setShowEnvoiDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Transmettre le résultat à PortNet</DialogTitle>
            <DialogDescription>
              DUM: {numeroDUM}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Décision</Label>
              <Select value={decision} onValueChange={setDecision}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner la décision" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="conforme">Conforme</SelectItem>
                  <SelectItem value="non_conforme">Non conforme</SelectItem>
                  <SelectItem value="mise_en_conformite">Mise en conformité</SelectItem>
                  <SelectItem value="enlevement_conditionne">Enlèvement conditionné</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Motif / Observations</Label>
              <Textarea
                value={motif}
                onChange={(e) => setMotif(e.target.value)}
                placeholder="Détails de la décision..."
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEnvoiDialog(false)}>
              Annuler
            </Button>
            <Button onClick={handleEnvoyerResultat} disabled={loading || !decision}>
              {loading ? (
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Send className="h-4 w-4 mr-2" />
              )}
              Transmettre
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default CommunicationPortNet;
