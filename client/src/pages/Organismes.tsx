import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { toast as showToast } from "sonner";
import { Building2, Plus, Edit, Trash2, Mail, Phone } from "lucide-react";

export default function Organismes() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingOrganisme, setEditingOrganisme] = useState<any>(null);
  
  const [formData, setFormData] = useState({
    code: "",
    nom: "",
    type: "sanitaire" as const,
    adresse: "",
    telephone: "",
    email: "",
    specialisations: "",
    zoneGeographique: "",
  });

  const { data: organismes, isLoading } = trpc.organismes.list.useQuery();
  const utils = trpc.useUtils();

  const createMutation = trpc.organismes.create.useMutation({
    onSuccess: () => {
      showToast.success("Organisme créé avec succès");
      utils.organismes.list.invalidate();
      setIsDialogOpen(false);
      resetForm();
    },
    onError: (error: any) => {
      showToast.error("Erreur", { description: error.message });
    },
  });

  const updateMutation = trpc.organismes.update.useMutation({
    onSuccess: () => {
      showToast.success("Organisme modifié avec succès");
      utils.organismes.list.invalidate();
      setIsDialogOpen(false);
      resetForm();
    },
    onError: (error: any) => {
      showToast.error("Erreur", { description: error.message });
    },
  });

  // Delete mutation removed - not available in API

  const resetForm = () => {
    setFormData({
      code: "",
      nom: "",
      type: "sanitaire",
      adresse: "",
      telephone: "",
      email: "",
      specialisations: "",
      zoneGeographique: "",
    });
    setEditingOrganisme(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingOrganisme) {
      updateMutation.mutate({
        id: editingOrganisme.id,
        data: {
          nom: formData.nom,
          adresse: formData.adresse || undefined,
          telephone: formData.telephone || undefined,
          email: formData.email || undefined,
          specialisations: formData.specialisations ? formData.specialisations.split(',').map(s => s.trim()) : [],
          zonesGeographiques: formData.zoneGeographique ? formData.zoneGeographique.split(',').map(s => s.trim()) : [],
        },
      });
    } else {
      createMutation.mutate({
        ...formData,
        specialisations: formData.specialisations ? formData.specialisations.split(',').map(s => s.trim()) : [],
        zonesGeographiques: formData.zoneGeographique ? formData.zoneGeographique.split(',').map(s => s.trim()) : [],
      });
    }
  };

  const handleEdit = (org: any) => {
    setEditingOrganisme(org);
    setFormData({
      code: org.code,
      nom: org.nom,
      type: org.type,
      adresse: org.adresse || "",
      telephone: org.telephone || "",
      email: org.email || "",
      specialisations: String(org.specialisations || ""),
      zoneGeographique: org.zoneGeographique || "",
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (id: number) => {
    showToast.error("Fonction non disponible", {
      description: "La suppression d'organismes n'est pas autorisée"
    });
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const typeLabels = {
    sanitaire: "Sanitaire",
    phytosanitaire: "Phytosanitaire",
    veterinaire: "Vétérinaire",
    qualite: "Qualité",
    autre: "Autre",
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Organismes de Contrôle</h1>
          <p className="text-muted-foreground mt-2">
            Gérer les organismes de contrôle à l'importation
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Nouvel organisme
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingOrganisme ? "Modifier l'organisme" : "Nouvel organisme"}
              </DialogTitle>
              <DialogDescription>
                Remplissez les informations de l'organisme de contrôle
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="code">Code *</Label>
                  <Input
                    id="code"
                    value={formData.code}
                    onChange={(e) => handleChange("code", e.target.value)}
                    placeholder="Ex: ONSSA"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="type">Type *</Label>
                  <Select value={formData.type} onValueChange={(value) => handleChange("type", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sanitaire">Sanitaire</SelectItem>
                      <SelectItem value="phytosanitaire">Phytosanitaire</SelectItem>
                      <SelectItem value="veterinaire">Vétérinaire</SelectItem>
                      <SelectItem value="qualite">Qualité</SelectItem>
                      <SelectItem value="autre">Autre</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="nom">Nom complet *</Label>
                <Input
                  id="nom"
                  value={formData.nom}
                  onChange={(e) => handleChange("nom", e.target.value)}
                  placeholder="Nom officiel de l'organisme"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="adresse">Adresse</Label>
                <Input
                  id="adresse"
                  value={formData.adresse}
                  onChange={(e) => handleChange("adresse", e.target.value)}
                  placeholder="Adresse complète"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="telephone">Téléphone</Label>
                  <Input
                    id="telephone"
                    value={formData.telephone}
                    onChange={(e) => handleChange("telephone", e.target.value)}
                    placeholder="+212 5XX-XXXXXX"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleChange("email", e.target.value)}
                    placeholder="contact@organisme.ma"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="specialisations">Spécialisations</Label>
                <Input
                  id="specialisations"
                  value={formData.specialisations}
                  onChange={(e) => handleChange("specialisations", e.target.value)}
                  placeholder="Ex: Produits alimentaires, Médicaments"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="zoneGeographique">Zone géographique</Label>
                <Input
                  id="zoneGeographique"
                  value={formData.zoneGeographique}
                  onChange={(e) => handleChange("zoneGeographique", e.target.value)}
                  placeholder="Ex: Casablanca, Rabat"
                />
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Annuler
                </Button>
                <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                  {editingOrganisme ? "Modifier" : "Créer"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground">
          Chargement...
        </div>
      ) : organismes && organismes.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {organismes.map((org) => (
            <Card key={org.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Building2 className="h-5 w-5" />
                      {org.nom}
                    </CardTitle>
                    <CardDescription className="mt-2">
                      <Badge variant="outline">{org.code}</Badge>
                      <Badge variant="secondary" className="ml-2">{typeLabels[org.type]}</Badge>
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {org.adresse && (
                  <p className="text-sm text-muted-foreground">{org.adresse}</p>
                )}
                {org.telephone && (
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="h-4 w-4" />
                    {org.telephone}
                  </div>
                )}
                {org.email && (
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="h-4 w-4" />
                    {org.email}
                  </div>
                )}
                {Array.isArray(org.specialisations) && org.specialisations.length > 0 ? (
                  <div className="pt-2">
                    <p className="text-xs font-semibold mb-1">Spécialisations:</p>
                    <p className="text-xs text-muted-foreground">{org.specialisations.join(', ')}</p>
                  </div>
                ) : null}
                <div className="pt-2 flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold">{org.chargeActuelle || 0}</div>
                    <p className="text-xs text-muted-foreground">DUM en cours</p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => handleEdit(org)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button 
                      size="sm" 
                      variant="destructive" 
                      onClick={() => handleDelete(org.id)}
                      disabled={true}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="text-center py-12">
            <Building2 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">Aucun organisme enregistré</p>
            <Button className="mt-4" onClick={() => setIsDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Créer le premier organisme
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
