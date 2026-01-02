import { CheckCircle, Circle, Clock, AlertTriangle, FileText, Search, Calculator, Settings, Users, FlaskConical, Send } from "lucide-react";
import { cn } from "@/lib/utils";

interface WorkflowStep {
  id: number;
  title: string;
  description: string;
  icon: React.ReactNode;
  status: "completed" | "current" | "pending" | "error";
  date?: string;
  details?: string;
}

interface WorkflowStepsProps {
  currentStep: number;
  dumStatus: string;
  steps?: Partial<WorkflowStep>[];
  orientation?: "horizontal" | "vertical";
}

const defaultSteps: Omit<WorkflowStep, "status">[] = [
  {
    id: 1,
    title: "Réception DUM",
    description: "Réception de la DUM et des pièces jointes",
    icon: <FileText className="h-5 w-5" />,
  },
  {
    id: 2,
    title: "Contrôle Documentaire",
    description: "Vérification de conformité documents/factures",
    icon: <Search className="h-5 w-5" />,
  },
  {
    id: 3,
    title: "Calcul Score",
    description: "Évaluation du score de risque",
    icon: <Calculator className="h-5 w-5" />,
  },
  {
    id: 4,
    title: "Moteur de Règles",
    description: "Détermination du type de contrôle requis",
    icon: <Settings className="h-5 w-5" />,
  },
  {
    id: 5,
    title: "Affectation",
    description: "Attribution au contrôleur",
    icon: <Users className="h-5 w-5" />,
  },
  {
    id: 6,
    title: "Contrôle/Prélèvement",
    description: "Contrôle physique et/ou analyse laboratoire",
    icon: <FlaskConical className="h-5 w-5" />,
  },
  {
    id: 7,
    title: "Résultat PortNet",
    description: "Communication du résultat final",
    icon: <Send className="h-5 w-5" />,
  },
];

function getStepStatus(stepId: number, currentStep: number, dumStatus: string): "completed" | "current" | "pending" | "error" {
  // Mapping du statut DUM vers l'étape du workflow
  const statusToStep: Record<string, number> = {
    "en_attente": 1,
    "affectee": 5,
    "controle_documentaire": 2,
    "controle_physique": 6,
    "controle_analyse": 6,
    "mise_en_conformite": 6,
    "conforme": 7,
    "non_conforme": 7,
    "enlevement_conditionne": 7,
  };

  const activeStep = statusToStep[dumStatus] || currentStep;

  if (dumStatus === "non_conforme" && stepId === 7) {
    return "error";
  }
  
  if (stepId < activeStep) {
    return "completed";
  } else if (stepId === activeStep) {
    return "current";
  }
  return "pending";
}

function StepIcon({ status, icon }: { status: string; icon: React.ReactNode }) {
  switch (status) {
    case "completed":
      return (
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-600 text-white">
          <CheckCircle className="h-6 w-6" />
        </div>
      );
    case "current":
      return (
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground animate-pulse">
          {icon}
        </div>
      );
    case "error":
      return (
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-600 text-white">
          <AlertTriangle className="h-6 w-6" />
        </div>
      );
    default:
      return (
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
          {icon}
        </div>
      );
  }
}

export function WorkflowSteps({ currentStep, dumStatus, steps, orientation = "horizontal" }: WorkflowStepsProps) {
  const workflowSteps = defaultSteps.map((step, index) => ({
    ...step,
    ...steps?.[index],
    status: getStepStatus(step.id, currentStep, dumStatus),
  }));

  if (orientation === "vertical") {
    return (
      <div className="space-y-4">
        {workflowSteps.map((step, index) => (
          <div key={step.id} className="flex gap-4">
            <div className="flex flex-col items-center">
              <StepIcon status={step.status} icon={step.icon} />
              {index < workflowSteps.length - 1 && (
                <div
                  className={cn(
                    "w-0.5 flex-1 min-h-[40px]",
                    step.status === "completed" ? "bg-green-600" : "bg-muted"
                  )}
                />
              )}
            </div>
            <div className="flex-1 pb-4">
              <div className="flex items-center gap-2">
                <h4
                  className={cn(
                    "font-semibold",
                    step.status === "completed" && "text-green-600",
                    step.status === "current" && "text-primary",
                    step.status === "error" && "text-red-600",
                    step.status === "pending" && "text-muted-foreground"
                  )}
                >
                  Étape {step.id}: {step.title}
                </h4>
                {step.status === "current" && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                    <Clock className="h-3 w-3" />
                    En cours
                  </span>
                )}
              </div>
              <p className="text-sm text-muted-foreground mt-1">{step.description}</p>
              {step.date && (
                <p className="text-xs text-muted-foreground mt-1">
                  {step.status === "completed" ? "Terminé le" : "Prévu le"}: {step.date}
                </p>
              )}
              {step.details && (
                <p className="text-sm mt-2 p-2 bg-muted rounded-md">{step.details}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Horizontal layout
  return (
    <div className="w-full">
      <div className="flex items-center justify-between">
        {workflowSteps.map((step, index) => (
          <div key={step.id} className="flex items-center flex-1">
            <div className="flex flex-col items-center">
              <StepIcon status={step.status} icon={step.icon} />
              <div className="mt-2 text-center">
                <p
                  className={cn(
                    "text-xs font-medium",
                    step.status === "completed" && "text-green-600",
                    step.status === "current" && "text-primary",
                    step.status === "error" && "text-red-600",
                    step.status === "pending" && "text-muted-foreground"
                  )}
                >
                  {step.title}
                </p>
              </div>
            </div>
            {index < workflowSteps.length - 1 && (
              <div
                className={cn(
                  "flex-1 h-0.5 mx-2",
                  step.status === "completed" ? "bg-green-600" : "bg-muted"
                )}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// Composant pour afficher le détail d'une étape
export function WorkflowStepDetail({
  step,
  children,
}: {
  step: WorkflowStep;
  children?: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border p-4">
      <div className="flex items-center gap-3 mb-3">
        <StepIcon status={step.status} icon={step.icon} />
        <div>
          <h3 className="font-semibold">Étape {step.id}: {step.title}</h3>
          <p className="text-sm text-muted-foreground">{step.description}</p>
        </div>
      </div>
      {children}
    </div>
  );
}

export default WorkflowSteps;
