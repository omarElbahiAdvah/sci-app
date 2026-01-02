import { Link, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  FileText,
  ClipboardList,
  FileCheck,
  Package,
  FlaskConical,
  AlertTriangle,
  BarChart3,
  Building2,
  Bell,
  User,
  LogOut,
  Home,
  Settings,
  Network,
  Search,
  History,
  MessageSquare,
  FileWarning,
  Play,
  Dice5,
  Scan,
  Award,
  Bot,
  Beaker,
  UserCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { NotificationBell } from "@/components/NotificationBell";
import { Footer } from "@/components/Footer";

interface SCILayoutProps {
  children: React.ReactNode;
}

export function SCILayout({ children }: SCILayoutProps) {
  const { user, logout } = useAuth();
  const [location] = useLocation();
  


  const navigationItems = [
    {
      title: "Tableau de bord",
      href: "/",
      icon: Home,
      roles: ["admin", "agent_cellule", "controleur"],
    },
    {
      title: "Liste des DUM",
      href: "/liste-dum",
      icon: FileText,
      roles: ["admin", "agent_cellule", "controleur", "importateur"],
    },
    {
      title: "Réception DUM",
      href: "/reception-dum",
      icon: FileText,
      roles: ["admin", "agent_cellule"],
    },
    {
      title: "Affectation",
      href: "/affectation",
      icon: ClipboardList,
      roles: ["admin", "agent_cellule"],
    },
    {
      title: "Contrôle documentaire",
      href: "/controle-documentaire",
      icon: FileCheck,
      roles: ["admin", "agent_cellule", "controleur"],
    },
    {
      title: "Contrôle physique",
      href: "/controle-physique",
      icon: Package,
      roles: ["admin", "agent_cellule", "controleur"],
    },
    {
      title: "Contrôle analyse",
      href: "/controle-analyse",
      icon: FlaskConical,
      roles: ["admin", "agent_cellule", "controleur"],
    },
    {
      title: "Mise en conformité",
      href: "/mise-en-conformite",
      icon: AlertTriangle,
      roles: ["admin", "agent_cellule", "controleur"],
    },
    {
      title: "Organismes",
      href: "/organismes",
      icon: Building2,
      roles: ["admin", "agent_cellule"],
    },
    {
      title: "Recherche",
      href: "/recherche",
      icon: Search,
      roles: ["admin", "agent_cellule", "controleur"],
    },
    {
      title: "Historique",
      href: "/historique",
      icon: History,
      roles: ["admin", "agent_cellule", "controleur"],
    },
    {
      title: "Communication",
      href: "/communication",
      icon: MessageSquare,
      roles: ["admin", "agent_cellule", "controleur"],
    },
    {
      title: "Rapports",
      href: "/rapports",
      icon: BarChart3,
      roles: ["admin", "agent_cellule"],
    },
    {
      title: "PortNet",
      href: "/portnet",
      icon: Network,
      roles: ["admin", "agent_cellule"],
    },
    {
      title: "Analyse Validations",
      href: "/validation-history",
      icon: FileWarning,
      roles: ["admin", "agent_cellule"],
    },
    {
      title: "Admin Nomenclature",
      href: "/admin-nomenclature",
      icon: Settings,
      roles: ["admin"],
    },
    {
      title: "Alertes Dashboard",
      href: "/alertes-dashboard",
      icon: AlertTriangle,
      roles: ["admin", "agent_cellule"],
    },
    {
      title: "Simulateur Règles",
      href: "/simulateur-regles",
      icon: Play,
      roles: ["admin", "agent_cellule"],
    },
    {
      title: "Échantillonnage",
      href: "/echantillonnage",
      icon: Dice5,
      roles: ["admin", "agent_cellule"],
    },
    {
      title: "Module OCR",
      href: "/module-ocr",
      icon: Scan,
      roles: ["admin", "agent_cellule", "controleur"],
    },
    {
      title: "Classement Importateurs",
      href: "/classement-importateurs",
      icon: Award,
      roles: ["admin", "agent_cellule"],
    },
    {
      title: "Assistant IA",
      href: "/chatbot",
      icon: Bot,
      roles: ["admin", "agent_cellule", "controleur"],
    },
    {
      title: "Laboratoires",
      href: "/laboratoires",
      icon: Beaker,
      roles: ["admin", "agent_cellule"],
    },
    {
      title: "Mon Tableau de Bord",
      href: "/mon-tableau-de-bord",
      icon: UserCheck,
      roles: ["controleur"],
    },
  ];

  // Afficher tous les éléments de navigation en mode démo
  const filteredNavItems = user
    ? navigationItems.filter((item) => item.roles.includes(user.role))
    : navigationItems; // Accès complet en mode démo

  const isActive = (href: string) => {
    if (href === "/") return location === "/";
    return location.startsWith(href);
  };

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r border-border bg-card">
        <div className="flex h-full flex-col">
          {/* Logo */}
          <div className="flex h-20 items-center border-b border-border px-4">
            <Link href="/">
              <a className="flex items-center">
                <img 
                  src="/logo-ministere.png" 
                  alt="Ministère de l'Industrie et du Commerce - Royaume du Maroc" 
                  className="h-16 w-auto object-contain"
                />
              </a>
            </Link>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-1 overflow-y-auto p-4">
            {filteredNavItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              
              return (
                <Link key={item.href} href={item.href}>
                  <a
                    className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      active
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.title}
                  </a>
                </Link>
              );
            })}
          </nav>

          {/* User menu */}
          <div className="border-t border-border p-4">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="w-full justify-start gap-2 px-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <User className="h-4 w-4" />
                  </div>
                  <div className="flex flex-1 flex-col items-start text-left">
                    <span className="text-sm font-medium">{user?.name || "Utilisateur Invité"}</span>
                    <span className="text-xs text-muted-foreground capitalize">
                      {user?.role?.replace("_", " ") || "Mode démo"}
                    </span>
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>Mon compte</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <Settings className="mr-2 h-4 w-4" />
                  Paramètres
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  Déconnexion
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="pl-64">
        {/* Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-border bg-card px-6">
          <div className="flex flex-1 items-center gap-4">
            <h1 className="text-lg font-semibold">
              Système de Contrôle à l'Importation
            </h1>
          </div>
          
          {/* Notifications */}
          <NotificationBell />
        </header>

        {/* Page content */}
        <main className="p-6 min-h-[calc(100vh-16rem)]">{children}</main>
        
        {/* Footer */}
        <Footer />
      </div>
    </div>
  );
}
