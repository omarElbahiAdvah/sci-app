import { useState, useEffect } from "react";
import { Bell, Check, CheckCheck, Trash2, X } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

import { Link } from "wouter";

export function NotificationBell() {

  const [open, setOpen] = useState(false);
  
  // Récupérer le nombre de notifications non lues
  const { data: countNonLues = 0, refetch: refetchCount } = trpc.notifications.countNonLues.useQuery(undefined, {
    refetchInterval: 30000, // Rafraîchir toutes les 30 secondes
  });
  
  // Récupérer toutes les notifications
  const { data: notifications = [], refetch: refetchNotifications } = trpc.notifications.list.useQuery(
    { nonLuesOnly: false },
    { enabled: open }
  );
  
  // Mutations
  const marquerLueMutation = trpc.notifications.marquerLue.useMutation({
    onSuccess: () => {
      refetchCount();
      refetchNotifications();
    },
  });
  
  const marquerToutesLuesMutation = trpc.notifications.marquerToutesLues.useMutation({
    onSuccess: () => {
      console.log("Toutes les notifications ont été marquées comme lues");
      refetchCount();
      refetchNotifications();
    },
  });
  
  const supprimerMutation = trpc.notifications.supprimer.useMutation({
    onSuccess: () => {
      refetchCount();
      refetchNotifications();
    },
  });
  
  const handleMarquerLue = (id: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    marquerLueMutation.mutate({ id });
  };
  
  const handleSupprimer = (id: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    supprimerMutation.mutate({ id });
  };
  
  const getTypeColor = (type: string) => {
    switch (type) {
      case "success":
        return "text-green-600 bg-green-50";
      case "warning":
        return "text-yellow-600 bg-yellow-50";
      case "error":
        return "text-red-600 bg-red-50";
      default:
        return "text-blue-600 bg-blue-50";
    }
  };
  
  const formatDate = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - new Date(date).getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (minutes < 1) return "À l'instant";
    if (minutes < 60) return `Il y a ${minutes} min`;
    if (hours < 24) return `Il y a ${hours}h`;
    if (days < 7) return `Il y a ${days}j`;
    return new Date(date).toLocaleDateString("fr-FR");
  };
  
  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {countNonLues > 0 && (
            <Badge 
              className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
              variant="destructive"
            >
              {countNonLues > 9 ? "9+" : countNonLues}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-96 p-0">
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="font-semibold">Notifications</h3>
          {countNonLues > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => marquerToutesLuesMutation.mutate()}
              disabled={marquerToutesLuesMutation.isPending}
            >
              <CheckCheck className="h-4 w-4 mr-2" />
              Tout marquer comme lu
            </Button>
          )}
        </div>
        
        <ScrollArea className="h-96">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Bell className="h-12 w-12 mb-4 opacity-50" />
              <p>Aucune notification</p>
            </div>
          ) : (
            <div className="divide-y">
              {notifications.map((notif) => (
                <div
                  key={notif.id}
                  className={`p-4 hover:bg-accent transition-colors ${
                    !notif.lue ? "bg-blue-50/50" : ""
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-full ${getTypeColor(notif.type)}`}>
                      <Bell className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className={`text-sm font-medium ${!notif.lue ? "font-semibold" : ""}`}>
                          {notif.titre}
                        </h4>
                        <div className="flex items-center gap-1">
                          {!notif.lue && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6"
                              onClick={(e) => handleMarquerLue(notif.id, e)}
                            >
                              <Check className="h-3 w-3" />
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 text-muted-foreground hover:text-destructive"
                            onClick={(e) => handleSupprimer(notif.id, e)}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {notif.message}
                      </p>
                      {notif.dumId && (
                        <Link href={`/dum/${notif.dumId}`}>
                          <Button
                            variant="link"
                            size="sm"
                            className="h-auto p-0 mt-2 text-xs"
                            onClick={() => setOpen(false)}
                          >
                            Voir la DUM →
                          </Button>
                        </Link>
                      )}
                      <p className="text-xs text-muted-foreground mt-2">
                        {formatDate(notif.createdAt)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
