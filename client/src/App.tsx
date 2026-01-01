import { Route, Switch, Redirect } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { SCILayout } from "@/components/SCILayout";
import Home from "@/pages/Home";
import ReceptionDUM from "@/pages/ReceptionDUM";
import Affectation from "@/pages/Affectation";
import ControleDocumentaire from "@/pages/ControleDocumentaire";
import ControlePhysique from "@/pages/ControlePhysique";
import ControleAnalyse from "@/pages/ControleAnalyse";
import MiseEnConformite from "@/pages/MiseEnConformite";
import Organismes from "@/pages/Organismes";
import Rapports from "./pages/Rapports";
import Recherche from "./pages/Recherche";
import Historique from "./pages/Historique";
import Communication from "./pages/Communication";
import PortNetSimulation from "./pages/PortNetSimulation";
import DUMDetail from "@/pages/DUMDetail";
import ListeDUM from "@/pages/ListeDUM";
import PortailAccueil from "@/pages/portail/PortailAccueil";
import PortailMesDUM from "@/pages/portail/PortailMesDUM";
import PortailDUMDetail from "@/pages/portail/PortailDUMDetail";
import PortailRecherche from "@/pages/portail/PortailRecherche";
import PortailDocuments from "@/pages/portail/PortailDocuments";
import PortailLogin from "@/pages/portail/PortailLogin";
import AgenceLogin from "@/pages/agence/AgenceLogin";
import AgenceAccueil from "@/pages/agence/AgenceAccueil";
import AgenceDossiers from "@/pages/agence/AgenceDossiers";
import AgenceDossierDetail from "@/pages/agence/AgenceDossierDetail";
import ValidationHistory from "@/pages/ValidationHistory";
import AdminNomenclature from "@/pages/AdminNomenclature";
import AlertesDashboard from "@/pages/AlertesDashboard";
import SimulateurRegles from "@/pages/SimulateurRegles";
import EchantillonnageAleatoire from "@/pages/EchantillonnageAleatoire";
import ModuleOCR from "@/pages/ModuleOCR";
import ClassementImportateurs from "@/pages/ClassementImportateurs";

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite]"></div>
          <p className="mt-4 text-muted-foreground">Chargement...</p>
        </div>
      </div>
    );
  }

  // Authentification désactivée pour accès direct
  /*
  if (!user) {
    return (
      <div className="flex h-screen items-center justify-center bg-muted/30">
        <div className="max-w-md text-center space-y-4">
          <h1 className="text-3xl font-bold">Système de Contrôle à l'Importation</h1>
          <p className="text-muted-foreground">
            Veuillez vous connecter pour accéder à l'application
          </p>
          <a
            href={`${import.meta.env.VITE_OAUTH_PORTAL_URL}?app_id=${import.meta.env.VITE_APP_ID}`}
            className="inline-flex items-center justify-center rounded-md bg-primary px-8 py-3 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
          >
            Se connecter
          </a>
        </div>
      </div>
    );
  }
  */

  return (
    <SCILayout>
      <Switch>
          <Route path="/" component={Home} />
          <Route path="/reception-dum" component={ReceptionDUM} />
          <Route path="/affectation" component={Affectation} />
          <Route path="/controle-documentaire" component={ControleDocumentaire} />
          <Route path="/controle-physique" component={ControlePhysique} />
          <Route path="/controle-analyse" component={ControleAnalyse} />
          <Route path="/mise-en-conformite" component={MiseEnConformite} />
          <Route path="/organismes" component={Organismes} />
          <Route path="/rapports" component={Rapports} />
          <Route path="/recherche" component={Recherche} />
          <Route path="/historique" component={Historique} />
          <Route path="/validation-history" component={ValidationHistory} />
          <Route path="/admin-nomenclature" component={AdminNomenclature} />
          <Route path="/alertes-dashboard" component={AlertesDashboard} />
          <Route path="/simulateur-regles" component={SimulateurRegles} />
          <Route path="/echantillonnage" component={EchantillonnageAleatoire} />
          <Route path="/module-ocr" component={ModuleOCR} />
          <Route path="/classement-importateurs" component={ClassementImportateurs} />
              <Route path="/communication" component={Communication} />
        <Route path="/portnet" component={PortNetSimulation} />
          <Route path="/dum/:id" component={DUMDetail} />
          <Route path="/liste-dum" component={ListeDUM} />
          
          {/* Portail Importateurs */}
          <Route path="/portail/login" component={PortailLogin} />
          <Route path="/portail" component={PortailAccueil} />
          <Route path="/portail/mes-dum" component={PortailMesDUM} />
          <Route path="/portail/dum/:id" component={PortailDUMDetail} />
          <Route path="/portail/recherche" component={PortailRecherche} />
          <Route path="/portail/documents" component={PortailDocuments} />
          <Route path="/portail/historique" component={PortailMesDUM} />
          
          {/* Portail Agences de Contrôle */}
          <Route path="/agence/login" component={AgenceLogin} />
          <Route path="/agence" component={AgenceAccueil} />
          <Route path="/agence/dossiers" component={AgenceDossiers} />
          <Route path="/agence/dossiers/:id" component={AgenceDossierDetail} />
        
        {/* Routes placeholder - à implémenter */}
        <Route path="/reception">
          <PlaceholderPage title="Réception DUM" description="Module de réception et enregistrement des déclarations" />
        </Route>
        
        <Route path="/affectation">
          <PlaceholderPage title="Affectation" description="Module d'affectation automatique aux organismes" />
        </Route>
        
        <Route path="/controle-documentaire">
          <PlaceholderPage title="Contrôle documentaire" description="Module de contrôle des documents" />
        </Route>
        
        <Route path="/controle-physique">
          <PlaceholderPage title="Contrôle physique" description="Module de contrôle physique des marchandises" />
        </Route>
        
        <Route path="/controle-analyse">
          <PlaceholderPage title="Contrôle analyse" description="Module de contrôle d'analyse en laboratoire" />
        </Route>
        
        <Route path="/mise-en-conformite">
          <PlaceholderPage title="Mise en conformité" description="Module de gestion des non-conformités" />
        </Route>
        
        <Route path="/organismes">
          <PlaceholderPage title="Organismes" description="Gestion des organismes de contrôle" />
        </Route>
        
        <Route path="/rapports">
          <PlaceholderPage title="Rapports" description="Statistiques et tableaux de bord" />
        </Route>
        
        <Route path="/dum/:id">
          {(params) => (
            <PlaceholderPage 
              title={`DUM #${params.id}`} 
              description="Détails de la déclaration unique de marchandises" 
            />
          )}
        </Route>
        
        {/* 404 */}
        <Route>
          <div className="flex h-[50vh] items-center justify-center">
            <div className="text-center">
              <h1 className="text-4xl font-bold">404</h1>
              <p className="mt-2 text-muted-foreground">Page non trouvée</p>
            </div>
          </div>
        </Route>
      </Switch>
    </SCILayout>
  );
}

function PlaceholderPage({ title, description }: { title: string; description: string }) {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-3xl font-bold">{title}</h1>
        <p className="text-muted-foreground mt-1">{description}</p>
      </div>
      <div className="rounded-lg border border-dashed border-border bg-muted/50 p-12 text-center">
        <p className="text-muted-foreground">
          Ce module est en cours de développement
        </p>
      </div>
    </div>
  );
}

export default App;
