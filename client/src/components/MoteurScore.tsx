import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { 
  Calculator, 
  TrendingUp, 
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  Info,
  History,
  Building2,
  MapPin,
  Package,
  DollarSign,
  Scale
} from "lucide-react";

interface CritereScore {
  nom: string;
  description: string;
  score: number;
  maxScore: number;
  details?: string;
  icone?: string;
}

interface HistoriqueScore {
  date: string;
  score: number;
  motif?: string;
}

interface MoteurScoreProps {
  scoreTotal: number;
  niveauRisque: "faible" | "moyen" | "eleve";
  criteres: CritereScore[];
  historiqueScores?: HistoriqueScore[];
  importateurIce?: string;
  nombreDumTraitees?: number;
  tauxConformite?: number;
}

function getNiveauRisqueConfig(niveau: string) {
  switch (niveau) {
    case "faible":
      return { 
        label: "Faible", 
        color: "bg-green-500", 
        textColor: "text-green-600",
        bgColor: "bg-green-50 dark:bg-green-950",
        icon: <CheckCircle className="h-6 w-6" />
      };
    case "moyen":
      return { 
        label: "Moyen", 
        color: "bg-orange-500", 
        textColor: "text-orange-600",
        bgColor: "bg-orange-50 dark:bg-orange-950",
        icon: <AlertTriangle className="h-6 w-6" />
      };
    case "eleve":
      return { 
        label: "Élevé", 
        color: "bg-red-500", 
        textColor: "text-red-600",
        bgColor: "bg-red-50 dark:bg-red-950",
        icon: <AlertTriangle className="h-6 w-6" />
      };
    default:
      return { 
        label: "Non évalué", 
        color: "bg-gray-500", 
        textColor: "text-gray-600",
        bgColor: "bg-gray-50 dark:bg-gray-950",
        icon: <Info className="h-6 w-6" />
      };
  }
}

function getCritereIcon(icone?: string) {
  switch (icone) {
    case "building": return <Building2 className="h-4 w-4" />;
    case "map": return <MapPin className="h-4 w-4" />;
    case "package": return <Package className="h-4 w-4" />;
    case "dollar": return <DollarSign className="h-4 w-4" />;
    case "scale": return <Scale className="h-4 w-4" />;
    default: return <Calculator className="h-4 w-4" />;
  }
}

export function MoteurScore({
  scoreTotal,
  niveauRisque,
  criteres,
  historiqueScores,
  importateurIce,
  nombreDumTraitees,
  tauxConformite
}: MoteurScoreProps) {
  const config = getNiveauRisqueConfig(niveauRisque);
  const maxScoreTotal = criteres.reduce((acc, c) => acc + c.maxScore, 0);
  const pourcentageScore = Math.round((scoreTotal / maxScoreTotal) * 100);

  return (
    <div className="space-y-6">
      {/* Score principal */}
      <Card className={config.bgColor}>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-full ${config.color} text-white`}>
                {config.icon}
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Score de risque</div>
                <div className="text-4xl font-bold">{scoreTotal}</div>
                <div className="text-sm text-muted-foreground">sur {maxScoreTotal} points</div>
              </div>
            </div>
            <div className="text-right">
              <Badge className={`${config.color} text-white text-lg px-4 py-1`}>
                Risque {config.label}
              </Badge>
              <div className="mt-2 text-sm text-muted-foreground">
                {pourcentageScore}% du score maximum
              </div>
            </div>
          </div>

          {/* Barre de progression globale */}
          <div className="mt-6">
            <div className="flex justify-between text-sm mb-2">
              <span>0</span>
              <span className="text-muted-foreground">Seuil moyen: 40</span>
              <span className="text-muted-foreground">Seuil élevé: 70</span>
              <span>{maxScoreTotal}</span>
            </div>
            <div className="relative h-4 bg-gradient-to-r from-green-200 via-orange-200 to-red-200 rounded-full overflow-hidden">
              <div 
                className="absolute top-0 left-0 h-full bg-black/20 rounded-full transition-all duration-500"
                style={{ width: `${pourcentageScore}%` }}
              />
              <div 
                className="absolute top-1/2 -translate-y-1/2 w-1 h-6 bg-black rounded-full transition-all duration-500"
                style={{ left: `${pourcentageScore}%` }}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Statistiques importateur */}
      {(importateurIce || nombreDumTraitees !== undefined || tauxConformite !== undefined) && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <History className="h-5 w-5" />
              Historique Importateur
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              {importateurIce && (
                <div className="text-center p-3 bg-muted rounded-lg">
                  <div className="text-sm text-muted-foreground">ICE</div>
                  <div className="font-semibold">{importateurIce}</div>
                </div>
              )}
              {nombreDumTraitees !== undefined && (
                <div className="text-center p-3 bg-muted rounded-lg">
                  <div className="text-sm text-muted-foreground">DUM traitées</div>
                  <div className="text-2xl font-bold">{nombreDumTraitees}</div>
                </div>
              )}
              {tauxConformite !== undefined && (
                <div className="text-center p-3 bg-muted rounded-lg">
                  <div className="text-sm text-muted-foreground">Taux conformité</div>
                  <div className={`text-2xl font-bold ${tauxConformite >= 80 ? 'text-green-600' : tauxConformite >= 50 ? 'text-orange-600' : 'text-red-600'}`}>
                    {tauxConformite}%
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Détail des critères */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            Détail des Critères de Scoring
          </CardTitle>
          <CardDescription>
            Analyse des facteurs contribuant au score de risque
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {criteres.map((critere, index) => {
              const pourcentage = Math.round((critere.score / critere.maxScore) * 100);
              const isHigh = pourcentage >= 70;
              const isMedium = pourcentage >= 40 && pourcentage < 70;
              
              return (
                <div key={index}>
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-start gap-2">
                      <div className="mt-0.5 text-muted-foreground">
                        {getCritereIcon(critere.icone)}
                      </div>
                      <div>
                        <div className="font-medium">{critere.nom}</div>
                        <div className="text-sm text-muted-foreground">{critere.description}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`font-bold ${isHigh ? 'text-red-600' : isMedium ? 'text-orange-600' : 'text-green-600'}`}>
                        {critere.score} / {critere.maxScore}
                      </div>
                      <div className="text-xs text-muted-foreground">{pourcentage}%</div>
                    </div>
                  </div>
                  <Progress 
                    value={pourcentage} 
                    className={`h-2 ${isHigh ? '[&>div]:bg-red-500' : isMedium ? '[&>div]:bg-orange-500' : '[&>div]:bg-green-500'}`}
                  />
                  {critere.details && (
                    <div className="mt-2 text-sm text-muted-foreground bg-muted p-2 rounded">
                      {critere.details}
                    </div>
                  )}
                  {index < criteres.length - 1 && <Separator className="mt-4" />}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Historique des scores */}
      {historiqueScores && historiqueScores.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Évolution du Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {historiqueScores.map((item, index) => {
                const precedent = historiqueScores[index + 1];
                const evolution = precedent ? item.score - precedent.score : 0;
                
                return (
                  <div key={index} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div>
                      <div className="font-medium">
                        {new Date(item.date).toLocaleDateString('fr-FR', {
                          day: '2-digit',
                          month: 'long',
                          year: 'numeric'
                        })}
                      </div>
                      {item.motif && (
                        <div className="text-sm text-muted-foreground">{item.motif}</div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xl font-bold">{item.score}</span>
                      {evolution !== 0 && (
                        <Badge variant={evolution > 0 ? "destructive" : "secondary"} className="flex items-center gap-1">
                          {evolution > 0 ? (
                            <TrendingUp className="h-3 w-3" />
                          ) : (
                            <TrendingDown className="h-3 w-3" />
                          )}
                          {evolution > 0 ? '+' : ''}{evolution}
                        </Badge>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default MoteurScore;
