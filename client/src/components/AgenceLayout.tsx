import React from "react";
import { Link, useLocation } from "wouter";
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
  MessageSquare,
  User,
  LogOut,
  Home,
  Building2,
  History,
  Bell,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface AgenceLayoutProps {
  children: React.ReactNode;
  organisme?: {
    id: number;
    code: string;
    nom: string;
    type: string;
  };
  onLogout?: () => void;
}

export function AgenceLayout({ children, organisme, onLogout }: AgenceLayoutProps) {
  const [location] = useLocation();

  const navigationItems = [
    {
      title: "Tableau de bord",
      href: "/agence",
      icon: Home,
    },
    {
      title: "Dossiers affectés",
      href: "/agence/dossiers",
      icon: ClipboardList,
    },
    {
      title: "Contrôle documentaire",
      href: "/agence/controle-documentaire",
      icon: FileCheck,
    },
    {
      title: "Contrôle physique",
      href: "/agence/controle-physique",
      icon: Package,
    },
    {
      title: "Analyses",
      href: "/agence/analyses",
      icon: FlaskConical,
    },
    {
      title: "Messages",
      href: "/agence/messages",
      icon: MessageSquare,
    },
    {
      title: "Historique",
      href: "/agence/historique",
      icon: History,
    },
  ];

  const isActive = (href: string) => {
    if (href === "/agence") return location === "/agence";
    return location.startsWith(href);
  };

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r border-border bg-card">
        <div className="flex h-full flex-col">
          {/* Logo */}
          <div className="flex h-16 items-center border-b border-border px-6">
            <Link href="/agence">
              <a className="flex items-center gap-2 font-semibold text-lg">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-600 text-white">
                  <Building2 className="h-5 w-5" />
                </div>
                <span className="text-sm">Portail Agence</span>
              </a>
            </Link>
          </div>

          {/* Info organisme */}
          {organisme && (
            <div className="border-b border-border p-4">
              <div className="text-xs text-muted-foreground mb-1">Organisme connecté</div>
              <div className="font-medium text-sm">{organisme.code}</div>
              <div className="text-xs text-muted-foreground truncate">{organisme.nom}</div>
              <Badge variant="outline" className="mt-2 text-xs">
                {organisme.type}
              </Badge>
            </div>
          )}

          {/* Navigation */}
          <nav className="flex-1 space-y-1 overflow-y-auto p-4">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              
              return (
                <Link key={item.href} href={item.href}>
                  <a
                    className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      active
                        ? "bg-green-600 text-white"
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
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-600 text-white">
                    <User className="h-4 w-4" />
                  </div>
                  <div className="flex flex-1 flex-col items-start text-left">
                    <span className="text-sm font-medium">{organisme?.code || "Agence"}</span>
                    <span className="text-xs text-muted-foreground">
                      Organisme de contrôle
                    </span>
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>Mon compte</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={onLogout}>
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
              Portail Agence de Contrôle
            </h1>
          </div>
          
          {/* Notifications */}
          <Button variant="ghost" size="icon" className="relative">
            <Bell className="h-5 w-5" />
            <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] text-white">
              3
            </span>
          </Button>
        </header>

        {/* Page content */}
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}

export default AgenceLayout;
