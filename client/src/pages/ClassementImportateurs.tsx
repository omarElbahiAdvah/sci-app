import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { 
  Search, Users, Award, Tag, History, Plus, Save, CheckCircle, 
  XCircle, Building2, FileText, BarChart3
} from "lucide-react";
import { toast } from "sonner";

export default function ClassementImportateurs() {
  const [searchIce, setSearchIce] = useState("");
  const [selectedIce, setSelectedIce] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editData, setEditData] = useState({
    positionSH: "",
    type: "classement" as "classement" | "categorisation",
    valeur: false,
    commentaire: "",
  });

  const { data: stats } = trpc.classement.stats.useQuery();
  const { data: classements, refetch: refetchClassements } = trpc.classement.getByIce.useQuery(
    { ice: selectedIce },
    { enabled: !!selectedIce }
  );
  const { data: historique, refetch: refetchHistorique } = trpc.classement.historique.useQuery(
    { ice: selectedIce, limit: 20 },
    { enabled: !!selectedIce }
  );

  const upsertClassement = trpc.classement.upsert.useMutation({
    onSuccess: () => {
      toast.success("Classement mis à jour avec succès");
      refetchClassements();
      refetchHistorique();
      setDialogOpen(false);
    },
    onError: (error) => {
      toast.error("Erreur: " + error.message);
    },
  });

  const handleSearch = () => {
    if (searchIce.length !== 15) {
      toast.error("L'ICE doit contenir exactement 15 chiffres");
      return;
    }
    setSelectedIce(searchIce);
  };

  const openAddDialog = (type: "classement" | "categorisation") => {
    setEditData({
      positionSH: "",
      type,
      valeur: true,
      commentaire: "",
    });
    setDialogOpen(true);
  };

  const openEditDialog = (classement: any) => {
    setEditData({
      positionSH: classement.positionSH,
      type: classement.type,
      valeur: classement.valeur,
      commentaire: "",
    });
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (!editData.positionSH) {
      toast.error("Veuillez saisir une position SH");
      return;
    }
    upsertClassement.mutate({
      ice: selectedIce,
      positionSH: editData.positionSH,
      type: editData.type,
      valeur: editData.valeur,
      commentaire: editData.commentaire || undefined,
    });
  };

  const getClassementsByType = (type: "classement" | "categorisation") => {
    return classements?.filter((c: any) => c.type === type) || [];
  };

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Classement & Catégorisation</h1>
          <p className="text-muted-foreground mt-1">
            Gestion du classement et de la catégorisation des importateurs par position SH
          </p>
        </div>
      </div>

      {/* Statistiques globales */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-blue-500" />
              <div>
                <div className="text-2xl font-bold">{stats?.totalClassements || 0}</div>
                <div className="text-sm text-muted-foreground">Classements actifs</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <Tag className="h-5 w-5 text-green-500" />
              <div>
                <div className="text-2xl font-bold">{stats?.totalCategorisations || 0}</div>
                <div className="text-sm text-muted-foreground">Catégorisations actives</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-purple-500" />
              <div>
                <div className="text-2xl font-bold">{stats?.importateursUniques || 0}</div>
                <div className="text-sm text-muted-foreground">Importateurs</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-orange-500" />
              <div>
                <div className="text-2xl font-bold">{stats?.positionsSHUniques || 0}</div>
                <div className="text-sm text-muted-foreground">Positions SH</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recherche par ICE */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Rechercher un Importateur
          </CardTitle>
          <CardDescription>
            Saisissez l'ICE de l'importateur pour consulter ou modifier son classement
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="flex-1">
              <Input
                placeholder="ICE (15 chiffres)"
                value={searchIce}
                onChange={(e) => setSearchIce(e.target.value.replace(/\D/g, "").slice(0, 15))}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              />
            </div>
            <Button onClick={handleSearch}>
              <Search className="mr-2 h-4 w-4" />
              Rechercher
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Résultats pour l'importateur sélectionné */}
      {selectedIce && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Importateur: {selectedIce}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="classement" className="space-y-4">
              <TabsList>
                <TabsTrigger value="classement" className="flex items-center gap-2">
                  <Award className="h-4 w-4" />
                  Classement ({getClassementsByType("classement").length})
                </TabsTrigger>
                <TabsTrigger value="categorisation" className="flex items-center gap-2">
                  <Tag className="h-4 w-4" />
                  Catégorisation ({getClassementsByType("categorisation").length})
                </TabsTrigger>
                <TabsTrigger value="historique" className="flex items-center gap-2">
                  <History className="h-4 w-4" />
                  Historique
                </TabsTrigger>
              </TabsList>

              <TabsContent value="classement">
                <div className="space-y-4">
                  <div className="flex justify-end">
                    <Button onClick={() => openAddDialog("classement")}>
                      <Plus className="mr-2 h-4 w-4" />
                      Ajouter un classement
                    </Button>
                  </div>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Position SH</TableHead>
                        <TableHead>Statut</TableHead>
                        <TableHead>Date de modification</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {getClassementsByType("classement").map((c: any) => (
                        <TableRow key={c.id}>
                          <TableCell className="font-mono">{c.positionSH}</TableCell>
                          <TableCell>
                            {c.valeur ? (
                              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                                <CheckCircle className="mr-1 h-3 w-3" />
                                Classé
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="bg-gray-50 text-gray-700 border-gray-200">
                                <XCircle className="mr-1 h-3 w-3" />
                                Non classé
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell>
                            {new Date(c.updatedAt || c.createdAt).toLocaleDateString("fr-FR")}
                          </TableCell>
                          <TableCell>
                            <Button size="sm" variant="outline" onClick={() => openEditDialog(c)}>
                              Modifier
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                      {getClassementsByType("classement").length === 0 && (
                        <TableRow>
                          <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                            Aucun classement pour cet importateur
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </TabsContent>

              <TabsContent value="categorisation">
                <div className="space-y-4">
                  <div className="flex justify-end">
                    <Button onClick={() => openAddDialog("categorisation")}>
                      <Plus className="mr-2 h-4 w-4" />
                      Ajouter une catégorisation
                    </Button>
                  </div>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Position SH</TableHead>
                        <TableHead>Statut</TableHead>
                        <TableHead>Date de modification</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {getClassementsByType("categorisation").map((c: any) => (
                        <TableRow key={c.id}>
                          <TableCell className="font-mono">{c.positionSH}</TableCell>
                          <TableCell>
                            {c.valeur ? (
                              <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                                <CheckCircle className="mr-1 h-3 w-3" />
                                Catégorisé
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="bg-gray-50 text-gray-700 border-gray-200">
                                <XCircle className="mr-1 h-3 w-3" />
                                Non catégorisé
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell>
                            {new Date(c.updatedAt || c.createdAt).toLocaleDateString("fr-FR")}
                          </TableCell>
                          <TableCell>
                            <Button size="sm" variant="outline" onClick={() => openEditDialog(c)}>
                              Modifier
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                      {getClassementsByType("categorisation").length === 0 && (
                        <TableRow>
                          <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                            Aucune catégorisation pour cet importateur
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </TabsContent>

              <TabsContent value="historique">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Position SH</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Changement</TableHead>
                      <TableHead>Commentaire</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {historique?.map((h: any) => (
                      <TableRow key={h.id}>
                        <TableCell>
                          {new Date(h.createdAt).toLocaleDateString("fr-FR", {
                            day: "2-digit",
                            month: "2-digit",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </TableCell>
                        <TableCell className="font-mono">{h.positionSH}</TableCell>
                        <TableCell>
                          <Badge variant={h.type === "classement" ? "default" : "secondary"}>
                            {h.type === "classement" ? "Classement" : "Catégorisation"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {h.ancienneValeur ? (
                              <Badge variant="outline" className="bg-green-50 text-green-700">Actif</Badge>
                            ) : (
                              <Badge variant="outline" className="bg-gray-50 text-gray-700">Inactif</Badge>
                            )}
                            <span>→</span>
                            {h.nouvelleValeur ? (
                              <Badge variant="outline" className="bg-green-50 text-green-700">Actif</Badge>
                            ) : (
                              <Badge variant="outline" className="bg-gray-50 text-gray-700">Inactif</Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="max-w-[200px] truncate">
                          {h.commentaire || "-"}
                        </TableCell>
                      </TableRow>
                    ))}
                    {(!historique || historique.length === 0) && (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                          Aucun historique pour cet importateur
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}

      {/* Dialog d'édition */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editData.type === "classement" ? "Classement" : "Catégorisation"}
            </DialogTitle>
            <DialogDescription>
              Modifier le {editData.type} pour l'importateur {selectedIce}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Position SH</Label>
              <Input
                placeholder="Ex: 8703, 0201, 3004..."
                value={editData.positionSH}
                onChange={(e) => setEditData({ ...editData, positionSH: e.target.value })}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label>Statut</Label>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">
                  {editData.valeur ? "Actif" : "Inactif"}
                </span>
                <Switch
                  checked={editData.valeur}
                  onCheckedChange={(v) => setEditData({ ...editData, valeur: v })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Commentaire (optionnel)</Label>
              <Textarea
                placeholder="Raison du changement..."
                value={editData.commentaire}
                onChange={(e) => setEditData({ ...editData, commentaire: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Annuler
            </Button>
            <Button onClick={handleSave} disabled={upsertClassement.isPending}>
              <Save className="mr-2 h-4 w-4" />
              Enregistrer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
