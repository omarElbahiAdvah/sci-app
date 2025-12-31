import React, { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Building2, LogIn, FileText } from "lucide-react";
import { setAgenceOrganisme } from "./AgenceAccueil";

export default function AgenceLogin() {
  const [, navigate] = useLocation();
  const [selectedOrganismeId, setSelectedOrganismeId] = useState("");

  const { data: organismes, isLoading } = trpc.organismes.listActifs.useQuery();

  const handleLogin = () => {
    if (!selectedOrganismeId) {
      toast.error("Veuillez sélectionner un organisme");
      return;
    }

    const organisme = organismes?.find(o => o.id.toString() === selectedOrganismeId);
    if (organisme) {
      setAgenceOrganisme({
        id: organisme.id,
        code: organisme.code,
        nom: organisme.nom,
        type: organisme.type,
      });
      toast.success("Connexion réussie", {
        description: `Bienvenue sur le portail de ${organisme.nom}`,
      });
      navigate("/agence");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo et titre */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-600 text-white">
              <Building2 className="h-7 w-7" />
            </div>
            <div className="text-left">
              <h1 className="text-2xl font-bold text-gray-900">SCI Maroc</h1>
              <p className="text-sm text-gray-600">Portail Agences de Contrôle</p>
            </div>
          </div>
          <p className="text-gray-600">
            Système de Contrôle à l'Importation
          </p>
        </div>

        <Card className="shadow-xl">
          <CardHeader className="pb-4">
            <CardTitle>Accès Organisme de Contrôle</CardTitle>
            <CardDescription>
              Sélectionnez votre organisme pour accéder au portail de traitement des dossiers
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="organisme">Organisme de contrôle</Label>
                <Select value={selectedOrganismeId} onValueChange={setSelectedOrganismeId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner votre organisme" />
                  </SelectTrigger>
                  <SelectContent>
                    {isLoading ? (
                      <SelectItem value="loading" disabled>Chargement...</SelectItem>
                    ) : (
                      organismes?.map(org => (
                        <SelectItem key={org.id} value={org.id.toString()}>
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{org.code}</span>
                            <span className="text-muted-foreground">- {org.nom}</span>
                          </div>
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>

              {selectedOrganismeId && organismes && (
                <div className="p-4 bg-muted rounded-lg">
                  {(() => {
                    const org = organismes.find(o => o.id.toString() === selectedOrganismeId);
                    if (!org) return null;
                    return (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Building2 className="h-4 w-4 text-green-600" />
                          <span className="font-medium">{org.nom}</span>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          <p>Code: {org.code}</p>
                          <p>Type: {org.type}</p>
                          
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}

              <Button 
                className="w-full bg-green-600 hover:bg-green-700" 
                onClick={handleLogin}
                disabled={!selectedOrganismeId}
              >
                <LogIn className="h-4 w-4 mr-2" />
                Accéder au portail
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Liens vers autres portails */}
        <div className="text-center mt-6 space-y-2">
          <p className="text-sm text-gray-600">
            Vous êtes un importateur ?{" "}
            <a href="/portail/login" className="text-green-600 hover:underline font-medium">
              Accéder au portail importateurs
            </a>
          </p>
          <p className="text-sm text-gray-600">
            Vous êtes un agent SCI ?{" "}
            <a href="/" className="text-green-600 hover:underline font-medium">
              Accéder à l'interface administration
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
