import React, { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { FileText, Building2, Lock, Mail, Phone, MapPin, Eye, EyeOff } from "lucide-react";

// Stockage du token dans localStorage
const TOKEN_KEY = "sci_importateur_token";

export function getImportateurToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setImportateurToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function removeImportateurToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

export default function PortailLogin() {
  const [, navigate] = useLocation();
  const [activeTab, setActiveTab] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  
  // État du formulaire de connexion
  const [loginForm, setLoginForm] = useState({
    ice: "",
    password: "",
  });
  
  // État du formulaire d'inscription
  const [registerForm, setRegisterForm] = useState({
    ice: "",
    raisonSociale: "",
    email: "",
    telephone: "",
    adresse: "",
    password: "",
    confirmPassword: "",
  });

  const loginMutation = trpc.importateurs.login.useMutation({
    onSuccess: (data) => {
      if (data.token) {
        setImportateurToken(data.token);
        toast.success("Connexion réussie", {
          description: `Bienvenue ${data.importateur?.raisonSociale}`,
        });
        navigate("/portail");
      }
    },
    onError: (error) => {
      toast.error("Erreur de connexion", {
        description: error.message,
      });
    },
  });

  const registerMutation = trpc.importateurs.register.useMutation({
    onSuccess: () => {
      toast.success("Inscription réussie", {
        description: "Vous pouvez maintenant vous connecter avec votre ICE et mot de passe",
      });
      setActiveTab("login");
      setLoginForm({ ice: registerForm.ice, password: "" });
    },
    onError: (error) => {
      toast.error("Erreur d'inscription", {
        description: error.message,
      });
    },
  });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginForm.ice || !loginForm.password) {
      toast.error("Veuillez remplir tous les champs");
      return;
    }
    loginMutation.mutate(loginForm);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!registerForm.ice || !registerForm.raisonSociale || !registerForm.password) {
      toast.error("Veuillez remplir les champs obligatoires");
      return;
    }
    if (registerForm.password !== registerForm.confirmPassword) {
      toast.error("Les mots de passe ne correspondent pas");
      return;
    }
    if (registerForm.password.length < 6) {
      toast.error("Le mot de passe doit contenir au moins 6 caractères");
      return;
    }
    registerMutation.mutate({
      ice: registerForm.ice,
      raisonSociale: registerForm.raisonSociale,
      email: registerForm.email || undefined,
      telephone: registerForm.telephone || undefined,
      adresse: registerForm.adresse || undefined,
      password: registerForm.password,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo et titre */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <FileText className="h-7 w-7" />
            </div>
            <div className="text-left">
              <h1 className="text-2xl font-bold text-gray-900">SCI Maroc</h1>
              <p className="text-sm text-gray-600">Portail Importateurs</p>
            </div>
          </div>
          <p className="text-gray-600">
            Système de Contrôle à l'Importation
          </p>
        </div>

        <Card className="shadow-xl">
          <CardHeader className="pb-4">
            <CardTitle>Accès Importateurs</CardTitle>
            <CardDescription>
              Connectez-vous ou créez un compte pour suivre vos déclarations
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="login">Connexion</TabsTrigger>
                <TabsTrigger value="register">Inscription</TabsTrigger>
              </TabsList>

              {/* Formulaire de connexion */}
              <TabsContent value="login">
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="login-ice">ICE (Identifiant Commun de l'Entreprise)</Label>
                    <div className="relative">
                      <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        id="login-ice"
                        placeholder="Entrez votre ICE"
                        value={loginForm.ice}
                        onChange={(e) => setLoginForm({ ...loginForm, ice: e.target.value })}
                        className="pl-10"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="login-password">Mot de passe</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        id="login-password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Entrez votre mot de passe"
                        value={loginForm.password}
                        onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                        className="pl-10 pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full" 
                    disabled={loginMutation.isPending}
                  >
                    {loginMutation.isPending ? "Connexion en cours..." : "Se connecter"}
                  </Button>
                </form>
              </TabsContent>

              {/* Formulaire d'inscription */}
              <TabsContent value="register">
                <form onSubmit={handleRegister} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="register-ice">ICE *</Label>
                    <div className="relative">
                      <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        id="register-ice"
                        placeholder="Identifiant Commun de l'Entreprise"
                        value={registerForm.ice}
                        onChange={(e) => setRegisterForm({ ...registerForm, ice: e.target.value })}
                        className="pl-10"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="register-raison">Raison sociale *</Label>
                    <Input
                      id="register-raison"
                      placeholder="Nom de votre entreprise"
                      value={registerForm.raisonSociale}
                      onChange={(e) => setRegisterForm({ ...registerForm, raisonSociale: e.target.value })}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="register-email">Email</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <Input
                          id="register-email"
                          type="email"
                          placeholder="email@exemple.com"
                          value={registerForm.email}
                          onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                          className="pl-10"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="register-tel">Téléphone</Label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <Input
                          id="register-tel"
                          placeholder="+212..."
                          value={registerForm.telephone}
                          onChange={(e) => setRegisterForm({ ...registerForm, telephone: e.target.value })}
                          className="pl-10"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="register-adresse">Adresse</Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="register-adresse"
                        placeholder="Adresse de l'entreprise"
                        value={registerForm.adresse}
                        onChange={(e) => setRegisterForm({ ...registerForm, adresse: e.target.value })}
                        className="pl-10"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="register-password">Mot de passe *</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <Input
                          id="register-password"
                          type="password"
                          placeholder="Min. 6 caractères"
                          value={registerForm.password}
                          onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                          className="pl-10"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="register-confirm">Confirmer *</Label>
                      <Input
                        id="register-confirm"
                        type="password"
                        placeholder="Confirmer"
                        value={registerForm.confirmPassword}
                        onChange={(e) => setRegisterForm({ ...registerForm, confirmPassword: e.target.value })}
                      />
                    </div>
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full" 
                    disabled={registerMutation.isPending}
                  >
                    {registerMutation.isPending ? "Inscription en cours..." : "Créer mon compte"}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Lien vers l'interface admin */}
        <div className="text-center mt-6">
          <p className="text-sm text-gray-600">
            Vous êtes un agent SCI ?{" "}
            <a href="/" className="text-primary hover:underline font-medium">
              Accéder à l'interface administration
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
