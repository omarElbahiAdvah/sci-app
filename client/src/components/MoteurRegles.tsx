import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { 
  Settings, 
  CheckCircle, 
  XCircle,
  AlertTriangle,
  FileText,
  Search,
  FlaskConical,
  ArrowRight,
  Info,
  Lightbulb
} from "lucide-react";

interface Regle {
  id: number;
  nom: string;
  description: string;
  type: "affectation" | "risque" | "controle";
  priorite: number;
  conditions: string[];
  action: string;
  applicable: boolean;
  resultat?: string;
}

interface DecisionControle {
  type: "documentaire" | "physique" | "prelevement" | "physique_et_prelevement";
  justification: string;
  reglesAppliquees: number[];
  priorite: "normale" | "urgente";
}

interface MoteurReglesProps {
  regles: Regle[];
  decision?: DecisionControle;
  onAppliquerRegles?: () => void;
  loading?: boolean;
}

function getTypeControleConfig(type: string) {
  switch (type) {
    case "documentaire":
      return {
        label: "Contrôle Documentaire",
        description: "Vérification des documents uniquement",
        icon: <FileText className="h-6 w-6" />,
        color: "bg-blue-500",
        bgColor: "bg-blue-50 dark:bg-blue-950"
      };
    case "physique":
      return {
        label: "Contrôle Physique",
        description: "Inspection physique de la marchandise",
        icon: <Search className="h-6 w-6" />,
        color: "bg-purple-500",
        bgColor: "bg-purple-50 dark:bg-purple-950"
      };
    case "prelevement":
      return {
        label: "Prélèvement",
        description: "Analyse en laboratoire requise",
        icon: <FlaskConical className="h-6 w-6" />,
        color: "bg-orange-500",
        bgColor: "bg-orange-50 dark:bg-orange-950"
      };
    case "physique_et_prelevement":
      return {
        label: "Contrôle Physique + Prélèvement",
        description: "Inspection physique avec analyse laboratoire",
        icon: <FlaskConical className="h-6 w-6" />,
        color: "bg-red-500",
        bgColor: "bg-red-50 dark:bg-red-950"
      };
    default:
      return {
        label: "Non déterminé",
        description: "Type de contrôle à définir",
        icon: <Settings className="h-6 w-6" />,
        color: "bg-gray-500",
        bgColor: "bg-gray-50 dark:bg-gray-950"
      };
  }
}

function getTypeRegleBadge(type: string) {
  switch (type) {
    case "affectation":
      return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">Affectation</Badge>;
    case "risque":
      return <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200">Risque</Badge>;
    case "controle":
      return <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">Contrôle</Badge>;
    default:
      return <Badge variant="outline">{type}</Badge>;
  }
}

export function MoteurRegles({
  regles,
  decision,
  onAppliquerRegles,
  loading = false
}: MoteurReglesProps) {
  const reglesApplicables = regles.filter(r => r.applicable);
  const reglesNonApplicables = regles.filter(r => !r.applicable);

  return (
    <div className="space-y-6">
      {/* Décision de contrôle */}
      {decision && (
        <Card className={getTypeControleConfig(decision.type).bgColor}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="h-5 w-5" />
              Décision du Moteur de Règles
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-6">
              <div className={`p-4 rounded-full ${getTypeControleConfig(decision.type).color} text-white`}>
                {getTypeControleConfig(decision.type).icon}
              </div>
              <div className="flex-1">
                <div className="text-2xl font-bold">
                  {getTypeControleConfig(decision.type).label}
                </div>
                <div className="text-muted-foreground mt-1">
                  {getTypeControleConfig(decision.type).description}
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <Badge variant={decision.priorite === "urgente" ? "destructive" : "secondary"}>
                    Priorité {decision.priorite}
                  </Badge>
                  <span className="text-sm text-muted-foreground">
                    {decision.reglesAppliquees.length} règle(s) appliquée(s)
                  </span>
                </div>
              </div>
            </div>
            
            {decision.justification && (
              <div className="mt-4 p-3 bg-background rounded-lg border">
                <div className="text-sm font-medium mb-1">Justification</div>
                <div className="text-sm text-muted-foreground">{decision.justification}</div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Instructions de contrôle */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Info className="h-5 w-5" />
            Instructions de Contrôle
          </CardTitle>
          <CardDescription>
            Actions à effectuer selon le type de contrôle déterminé
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {decision?.type === "documentaire" && (
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3 bg-muted rounded-lg">
                  <div className="mt-0.5 text-blue-500">
                    <CheckCircle className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-medium">1. Vérifier les pièces jointes</div>
                    <div className="text-sm text-muted-foreground">
                      S'assurer que tous les documents obligatoires sont présents et lisibles
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 bg-muted rounded-lg">
                  <div className="mt-0.5 text-blue-500">
                    <CheckCircle className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-medium">2. Comparer DUM et facture</div>
                    <div className="text-sm text-muted-foreground">
                      Vérifier la cohérence entre les informations de la DUM et la facture commerciale
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 bg-muted rounded-lg">
                  <div className="mt-0.5 text-blue-500">
                    <CheckCircle className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-medium">3. Valider le certificat d'origine</div>
                    <div className="text-sm text-muted-foreground">
                      Confirmer l'authenticité et la validité du certificat d'origine
                    </div>
                  </div>
                </div>
              </div>
            )}

            {decision?.type === "physique" && (
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3 bg-muted rounded-lg">
                  <div className="mt-0.5 text-purple-500">
                    <CheckCircle className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-medium">1. Planifier la visite</div>
                    <div className="text-sm text-muted-foreground">
                      Coordonner avec l'importateur pour accéder au lieu de stockage
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 bg-muted rounded-lg">
                  <div className="mt-0.5 text-purple-500">
                    <CheckCircle className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-medium">2. Inspecter la marchandise</div>
                    <div className="text-sm text-muted-foreground">
                      Vérifier la conformité physique avec la description de la DUM
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 bg-muted rounded-lg">
                  <div className="mt-0.5 text-purple-500">
                    <CheckCircle className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-medium">3. Documenter l'inspection</div>
                    <div className="text-sm text-muted-foreground">
                      Prendre des photos et rédiger le rapport d'inspection
                    </div>
                  </div>
                </div>
              </div>
            )}

            {(decision?.type === "prelevement" || decision?.type === "physique_et_prelevement") && (
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3 bg-muted rounded-lg">
                  <div className="mt-0.5 text-orange-500">
                    <CheckCircle className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-medium">1. Effectuer le prélèvement</div>
                    <div className="text-sm text-muted-foreground">
                      Prélever les échantillons selon les protocoles en vigueur
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 bg-muted rounded-lg">
                  <div className="mt-0.5 text-orange-500">
                    <CheckCircle className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-medium">2. Affecter au laboratoire</div>
                    <div className="text-sm text-muted-foreground">
                      Sélectionner le laboratoire approprié et envoyer les échantillons
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 bg-muted rounded-lg">
                  <div className="mt-0.5 text-orange-500">
                    <CheckCircle className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-medium">3. Suivre l'analyse</div>
                    <div className="text-sm text-muted-foreground">
                      Monitorer l'avancement et récupérer les résultats
                    </div>
                  </div>
                </div>
              </div>
            )}

            {!decision && (
              <div className="text-center py-8 text-muted-foreground">
                <Settings className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Aucune décision de contrôle</p>
                <p className="text-sm mt-1">Appliquez les règles pour déterminer le type de contrôle</p>
                {onAppliquerRegles && (
                  <Button className="mt-4" onClick={onAppliquerRegles} disabled={loading}>
                    Appliquer les règles
                  </Button>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Règles applicables */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Règles Évaluées
          </CardTitle>
          <CardDescription>
            {reglesApplicables.length} règle(s) applicable(s) sur {regles.length}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {regles.length > 0 ? (
            <div className="space-y-4">
              {/* Règles applicables */}
              {reglesApplicables.length > 0 && (
                <div>
                  <h4 className="font-medium text-green-600 flex items-center gap-2 mb-3">
                    <CheckCircle className="h-4 w-4" />
                    Règles applicables ({reglesApplicables.length})
                  </h4>
                  <div className="space-y-3">
                    {reglesApplicables
                      .sort((a, b) => b.priorite - a.priorite)
                      .map((regle) => (
                        <div key={regle.id} className="p-3 border border-green-200 bg-green-50 dark:bg-green-950 dark:border-green-800 rounded-lg">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <span className="font-medium">{regle.nom}</span>
                                {getTypeRegleBadge(regle.type)}
                                <Badge variant="outline">Priorité {regle.priorite}</Badge>
                              </div>
                              <p className="text-sm text-muted-foreground mt-1">{regle.description}</p>
                            </div>
                            <CheckCircle className="h-5 w-5 text-green-600" />
                          </div>
                          
                          {regle.conditions.length > 0 && (
                            <div className="mt-3 pt-3 border-t border-green-200 dark:border-green-800">
                              <div className="text-xs font-medium text-muted-foreground mb-1">Conditions vérifiées:</div>
                              <ul className="text-sm space-y-1">
                                {regle.conditions.map((condition, idx) => (
                                  <li key={idx} className="flex items-center gap-2">
                                    <CheckCircle className="h-3 w-3 text-green-600" />
                                    {condition}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                          
                          <div className="mt-3 flex items-center gap-2 text-sm">
                            <ArrowRight className="h-4 w-4" />
                            <span className="font-medium">Action:</span>
                            <span>{regle.action}</span>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {/* Règles non applicables */}
              {reglesNonApplicables.length > 0 && (
                <div>
                  <h4 className="font-medium text-muted-foreground flex items-center gap-2 mb-3">
                    <XCircle className="h-4 w-4" />
                    Règles non applicables ({reglesNonApplicables.length})
                  </h4>
                  <div className="space-y-2">
                    {reglesNonApplicables.map((regle) => (
                      <div key={regle.id} className="p-3 border bg-muted/50 rounded-lg opacity-60">
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-medium">{regle.nom}</span>
                              {getTypeRegleBadge(regle.type)}
                            </div>
                            <p className="text-sm text-muted-foreground mt-1">{regle.description}</p>
                          </div>
                          <XCircle className="h-5 w-5 text-muted-foreground" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Settings className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Aucune règle configurée</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default MoteurRegles;
