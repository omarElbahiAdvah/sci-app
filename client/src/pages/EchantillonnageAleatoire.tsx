import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";
import { Settings, Percent, CheckCircle, Clock, Dice5, Plus, Save } from "lucide-react";
import { toast } from "sonner";

const BUREAUX_CONTROLE = [
  "Casablanca Port",
  "Casablanca Aéroport",
  "Tanger Med",
  "Agadir",
  "Marrakech",
  "Fès",
  "Oujda",
  "Nador",
  "Rabat",
  "Kenitra",
];

export default function EchantillonnageAleatoire() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedBureau, setSelectedBureau] = useState("");
  const [pourcentage, setPourcentage] = useState(5);

  const { data: parametres, refetch: refetchParametres } = trpc.echantillonnage.parametres.useQuery();
  const { data: echantillonnages, refetch: refetchEchantillonnages } = trpc.echantillonnage.list.useQuery({});
  
  const upsertParametre = trpc.echantillonnage.upsertParametre.useMutation({
    onSuccess: () => {
      toast.success("Paramètre d'échantillonnage mis à jour");
      refetchParametres();
      setDialogOpen(false);
    },
    onError: (error) => {
      toast.error("Erreur: " + error.message);
    },
  });

  const marquerEffectue = trpc.echantillonnage.marquerEffectue.useMutation({
    onSuccess: () => {
      toast.success("Prélèvement marqué comme effectué");
      refetchEchantillonnages();
    },
    onError: (error) => {
      toast.error("Erreur: " + error.message);
    },
  });

  const handleSaveParametre = () => {
    if (!selectedBureau) {
      toast.error("Veuillez sélectionner un bureau de contrôle");
      return;
    }
    upsertParametre.mutate({ bureauControle: selectedBureau, pourcentage });
  };

  const openEditDialog = (bureau: string, currentPourcentage: number) => {
    setSelectedBureau(bureau);
    setPourcentage(currentPourcentage);
    setDialogOpen(true);
  };

  const openNewDialog = () => {
    setSelectedBureau("");
    setPourcentage(5);
    setDialogOpen(true);
  };

  const getParametreForBureau = (bureau: string) => {
    return parametres?.find((p: any) => p.bureauControle === bureau);
  };

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Échantillonnage Aléatoire</h1>
          <p className="text-muted-foreground mt-1">
            Configuration du prélèvement aléatoire par bureau de contrôle
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openNewDialog}>
              <Plus className="mr-2 h-4 w-4" />
              Configurer un bureau
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Configuration de l'échantillonnage</DialogTitle>
              <DialogDescription>
                Définissez le pourcentage de DUM à sélectionner aléatoirement pour prélèvement
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Bureau de contrôle</Label>
                <select
                  className="w-full p-2 border rounded-md"
                  value={selectedBureau}
                  onChange={(e) => setSelectedBureau(e.target.value)}
                >
                  <option value="">Sélectionner un bureau...</option>
                  {BUREAUX_CONTROLE.map((bureau) => (
                    <option key={bureau} value={bureau}>
                      {bureau}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-4">
                <Label>Pourcentage d'échantillonnage: {pourcentage}%</Label>
                <Slider
                  value={[pourcentage]}
                  onValueChange={(v) => setPourcentage(v[0])}
                  min={0}
                  max={100}
                  step={1}
                  className="w-full"
                />
                <p className="text-sm text-muted-foreground">
                  {pourcentage}% des DUM seront sélectionnées aléatoirement pour un prélèvement obligatoire
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Annuler
              </Button>
              <Button onClick={handleSaveParametre} disabled={upsertParametre.isPending}>
                <Save className="mr-2 h-4 w-4" />
                Enregistrer
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Paramètres par bureau */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Paramètres par Bureau de Contrôle
          </CardTitle>
          <CardDescription>
            Pourcentage de DUM sélectionnées aléatoirement pour prélèvement obligatoire
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {BUREAUX_CONTROLE.map((bureau) => {
              const parametre = getParametreForBureau(bureau);
              const pourcentageBureau = parametre ? Number(parametre.pourcentage) : 0;
              
              return (
                <Card
                  key={bureau}
                  className={`cursor-pointer transition-colors hover:border-primary ${
                    pourcentageBureau > 0 ? "border-green-200 bg-green-50/50" : ""
                  }`}
                  onClick={() => openEditDialog(bureau, pourcentageBureau)}
                >
                  <CardContent className="pt-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium">{bureau}</div>
                        <div className="text-sm text-muted-foreground mt-1">
                          {pourcentageBureau > 0 ? (
                            <span className="text-green-600 flex items-center gap-1">
                              <Percent className="h-3 w-3" />
                              {pourcentageBureau}% d'échantillonnage
                            </span>
                          ) : (
                            <span className="text-gray-500">Non configuré</span>
                          )}
                        </div>
                      </div>
                      <div className="text-3xl font-bold text-muted-foreground">
                        {pourcentageBureau}%
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Historique des échantillonnages */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Dice5 className="h-5 w-5" />
            DUM Sélectionnées par Échantillonnage
          </CardTitle>
          <CardDescription>
            Liste des DUM sélectionnées aléatoirement pour prélèvement obligatoire
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date de sélection</TableHead>
                <TableHead>Bureau de contrôle</TableHead>
                <TableHead>DUM ID</TableHead>
                <TableHead>Pourcentage appliqué</TableHead>
                <TableHead>Statut prélèvement</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {echantillonnages?.map((ech: any) => (
                <TableRow key={ech.id}>
                  <TableCell>
                    {new Date(ech.createdAt).toLocaleDateString("fr-FR", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </TableCell>
                  <TableCell>{ech.bureauControle}</TableCell>
                  <TableCell className="font-mono">DUM-{ech.dumId}</TableCell>
                  <TableCell>{ech.pourcentageApplique}%</TableCell>
                  <TableCell>
                    {ech.prelevementEffectue ? (
                      <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                        <CheckCircle className="mr-1 h-3 w-3" />
                        Effectué
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
                        <Clock className="mr-1 h-3 w-3" />
                        En attente
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    {!ech.prelevementEffectue && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => marquerEffectue.mutate({ echantillonnageId: ech.id })}
                        disabled={marquerEffectue.isPending}
                      >
                        <CheckCircle className="mr-1 h-3 w-3" />
                        Marquer effectué
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {(!echantillonnages || echantillonnages.length === 0) && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                    Aucune DUM sélectionnée par échantillonnage aléatoire
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
