import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { toast } from "sonner";
import { 
  Search, 
  Plus, 
  Edit, 
  Trash2, 
  Upload, 
  Download,
  BookOpen,
  Shield,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Filter,
  RefreshCw
} from "lucide-react";

export default function AdminNomenclature() {
  
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedChapitre, setSelectedChapitre] = useState<string>("all");
  const [showControlesOnly, setShowControlesOnly] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isRuleDialogOpen, setIsRuleDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [editingRule, setEditingRule] = useState<any>(null);

  // Formulaire nomenclature
  const [formData, setFormData] = useState({
    codeSH: "",
    chapitre: "",
    position: "",
    sousPosition: "",
    ligneNationale: "",
    descriptionFr: "",
    descriptionAr: "",
    descriptionEn: "",
    droitImport: "",
    tva: "",
    taxeParafiscale: "",
    controlesSanitaires: false,
    controlesPhytosanitaires: false,
    controlesQualite: false,
    controlesVeterinaires: false,
    licenceRequise: false,
    keywords: "",
    sourceReference: "",
  });

  // Formulaire règle de validation
  const [ruleFormData, setRuleFormData] = useState({
    ruleType: "surveillance" as "interdit" | "restriction" | "surveillance" | "alerte",
    codeSHPattern: "",
    paysCode: "",
    paysGroupe: "",
    description: "",
    motifReglementaire: "",
    dateDebut: "",
    dateFin: "",
  });

  // Queries
  const { data: nomenclatureData, refetch: refetchNomenclature, isLoading: isLoadingNomenclature } = 
    trpc.nomenclature.search.useQuery({ query: searchQuery || "", limit: 100 });
  
  const { data: statsData } = trpc.nomenclature.stats.useQuery();
  
  const { data: rulesData, refetch: refetchRules, isLoading: isLoadingRules } = 
    trpc.crossValidation.listRules.useQuery({});

  // Mutations
  const bulkImportMutation = trpc.nomenclature.bulkImport.useMutation({
    onSuccess: () => {
      toast.success("Import réussi", { description: "Les entrées ont été importées avec succès" });
      refetchNomenclature();
    },
    onError: (error) => {
      toast.error("Erreur d'import", { description: error.message });
    },
  });

  const createRuleMutation = trpc.crossValidation.createRule.useMutation({
    onSuccess: () => {
      toast.success("Règle créée", { description: "La règle de validation a été créée avec succès" });
      setIsRuleDialogOpen(false);
      refetchRules();
      resetRuleForm();
    },
    onError: (error) => {
      toast.error("Erreur", { description: error.message });
    },
  });

  const updateRuleMutation = trpc.crossValidation.updateRule.useMutation({
    onSuccess: () => {
      toast.success("Règle mise à jour", { description: "La règle a été modifiée avec succès" });
      setIsRuleDialogOpen(false);
      refetchRules();
      resetRuleForm();
    },
    onError: (error) => {
      toast.error("Erreur", { description: error.message });
    },
  });

  const deleteRuleMutation = trpc.crossValidation.deleteRule.useMutation({
    onSuccess: () => {
      toast.success("Règle désactivée", { description: "La règle a été désactivée avec succès" });
      refetchRules();
    },
    onError: (error) => {
      toast.error("Erreur", { description: error.message });
    },
  });

  const resetForm = () => {
    setFormData({
      codeSH: "",
      chapitre: "",
      position: "",
      sousPosition: "",
      ligneNationale: "",
      descriptionFr: "",
      descriptionAr: "",
      descriptionEn: "",
      droitImport: "",
      tva: "",
      taxeParafiscale: "",
      controlesSanitaires: false,
      controlesPhytosanitaires: false,
      controlesQualite: false,
      controlesVeterinaires: false,
      licenceRequise: false,
      keywords: "",
      sourceReference: "",
    });
    setEditingItem(null);
  };

  const resetRuleForm = () => {
    setRuleFormData({
      ruleType: "surveillance",
      codeSHPattern: "",
      paysCode: "",
      paysGroupe: "",
      description: "",
      motifReglementaire: "",
      dateDebut: "",
      dateFin: "",
    });
    setEditingRule(null);
  };

  const handleEditRule = (rule: any) => {
    setEditingRule(rule);
    setRuleFormData({
      ruleType: rule.ruleType,
      codeSHPattern: rule.codeSHPattern || "",
      paysCode: rule.paysCode || "",
      paysGroupe: rule.paysGroupe || "",
      description: rule.description,
      motifReglementaire: rule.motifReglementaire || "",
      dateDebut: rule.dateDebut ? new Date(rule.dateDebut).toISOString().split('T')[0] : "",
      dateFin: rule.dateFin ? new Date(rule.dateFin).toISOString().split('T')[0] : "",
    });
    setIsRuleDialogOpen(true);
  };

  const handleSaveRule = () => {
    if (editingRule) {
      updateRuleMutation.mutate({
        id: editingRule.id,
        data: ruleFormData,
      });
    } else {
      createRuleMutation.mutate(ruleFormData);
    }
  };

  const handleDeleteRule = (id: number) => {
    if (confirm("Êtes-vous sûr de vouloir désactiver cette règle ?")) {
      deleteRuleMutation.mutate({ id });
    }
  };

  const handleImportCSV = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const lines = text.split('\n');
      const headers = lines[0].split(';');
      
      const entries = lines.slice(1).filter(line => line.trim()).map(line => {
        const values = line.split(';');
        return {
          codeSH: values[0]?.trim() || "",
          chapitre: values[1]?.trim() || "",
          position: values[2]?.trim() || undefined,
          sousPosition: values[3]?.trim() || undefined,
          descriptionFr: values[4]?.trim() || "",
          descriptionAr: values[5]?.trim() || undefined,
          descriptionEn: values[6]?.trim() || undefined,
          droitImport: values[7]?.trim() || undefined,
          tva: values[8]?.trim() || undefined,
          controlesSanitaires: values[9]?.trim().toLowerCase() === 'oui',
          controlesPhytosanitaires: values[10]?.trim().toLowerCase() === 'oui',
          controlesQualite: values[11]?.trim().toLowerCase() === 'oui',
          controlesVeterinaires: values[12]?.trim().toLowerCase() === 'oui',
          licenceRequise: values[13]?.trim().toLowerCase() === 'oui',
          keywords: values[14]?.trim() || undefined,
        };
      });

      bulkImportMutation.mutate({ entries });
    };
    reader.readAsText(file);
  };

  const downloadTemplate = () => {
    const headers = [
      "codeSH", "chapitre", "position", "sousPosition", "descriptionFr", 
      "descriptionAr", "descriptionEn", "droitImport", "tva",
      "controlesSanitaires", "controlesPhytosanitaires", "controlesQualite",
      "controlesVeterinaires", "licenceRequise", "keywords"
    ];
    const example = [
      "8703", "87", "8703", "", "Voitures de tourisme",
      "سيارات سياحية", "Passenger cars", "25%", "20%",
      "Non", "Non", "Oui", "Non", "Non", "voiture, automobile, véhicule"
    ];
    
    const csv = [headers.join(';'), example.join(';')].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'modele_nomenclature.csv';
    link.click();
  };

  const getRuleTypeBadge = (type: string) => {
    switch (type) {
      case 'interdit':
        return <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1" />Interdit</Badge>;
      case 'restriction':
        return <Badge className="bg-orange-500"><AlertTriangle className="w-3 h-3 mr-1" />Restriction</Badge>;
      case 'surveillance':
        return <Badge className="bg-blue-500"><Shield className="w-3 h-3 mr-1" />Surveillance</Badge>;
      case 'alerte':
        return <Badge className="bg-yellow-500 text-black"><AlertTriangle className="w-3 h-3 mr-1" />Alerte</Badge>;
      default:
        return <Badge>{type}</Badge>;
    }
  };

  // Filtrer les données
  const filteredNomenclature = nomenclatureData?.filter((item: any) => {
    if (selectedChapitre !== "all" && item.chapitre !== selectedChapitre) return false;
    if (showControlesOnly && !item.controlesSanitaires && !item.controlesPhytosanitaires && 
        !item.controlesQualite && !item.controlesVeterinaires) return false;
    return true;
  }) || [];

  // Obtenir les chapitres uniques
  const chapitres = Array.from(new Set(nomenclatureData?.map((item: any) => item.chapitre) || [])).sort();

  return (
    <div className="container py-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Administration Nomenclature</h1>
          <p className="text-muted-foreground">
            Gérer la nomenclature douanière et les règles de validation croisée
          </p>
        </div>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total entrées</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statsData?.total || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Chapitres</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statsData?.chapitres || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Positions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statsData?.positions || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Avec contrôles</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statsData?.avecControles || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Règles actives</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{rulesData?.filter((r: any) => r.actif).length || 0}</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="nomenclature" className="space-y-4">
        <TabsList>
          <TabsTrigger value="nomenclature">
            <BookOpen className="w-4 h-4 mr-2" />
            Nomenclature
          </TabsTrigger>
          <TabsTrigger value="rules">
            <Shield className="w-4 h-4 mr-2" />
            Règles de validation
          </TabsTrigger>
        </TabsList>

        {/* Onglet Nomenclature */}
        <TabsContent value="nomenclature" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Nomenclature douanière</CardTitle>
                  <CardDescription>
                    Liste des codes SH avec descriptions et contrôles requis
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={downloadTemplate}>
                    <Download className="w-4 h-4 mr-2" />
                    Modèle CSV
                  </Button>
                  <Label htmlFor="csv-upload" className="cursor-pointer">
                    <Button variant="outline" asChild>
                      <span>
                        <Upload className="w-4 h-4 mr-2" />
                        Importer CSV
                      </span>
                    </Button>
                  </Label>
                  <input
                    id="csv-upload"
                    type="file"
                    accept=".csv"
                    className="hidden"
                    onChange={handleImportCSV}
                  />
                  <Button onClick={() => refetchNomenclature()}>
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Actualiser
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Filtres */}
              <div className="flex flex-wrap gap-4 items-end">
                <div className="flex-1 min-w-[200px]">
                  <Label>Recherche</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Code SH ou description..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div className="w-[180px]">
                  <Label>Chapitre</Label>
                  <Select value={selectedChapitre} onValueChange={setSelectedChapitre}>
                    <SelectTrigger>
                      <SelectValue placeholder="Tous les chapitres" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tous les chapitres</SelectItem>
                      {chapitres.map((ch) => (
                        <SelectItem key={ch} value={ch}>Chapitre {ch}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="controles-only"
                    checked={showControlesOnly}
                    onCheckedChange={setShowControlesOnly}
                  />
                  <Label htmlFor="controles-only">Avec contrôles uniquement</Label>
                </div>
              </div>

              {/* Tableau */}
              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[100px]">Code SH</TableHead>
                      <TableHead className="w-[80px]">Type</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead className="w-[200px]">Contrôles requis</TableHead>
                      <TableHead className="w-[100px]">Droits</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoadingNomenclature ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-8">
                          Chargement...
                        </TableCell>
                      </TableRow>
                    ) : filteredNomenclature.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                          Aucune entrée trouvée
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredNomenclature.map((item: any) => (
                        <TableRow key={item.id}>
                          <TableCell className="font-mono font-medium">{item.codeSH}</TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              {item.position ? (item.sousPosition ? "Sous-pos." : "Position") : "Chapitre"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="max-w-md">
                              <p className="font-medium">{item.descriptionFr}</p>
                              {item.keywords && (
                                <p className="text-xs text-muted-foreground mt-1">
                                  Mots-clés: {item.keywords}
                                </p>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-1">
                              {item.controlesSanitaires && (
                                <Badge variant="secondary" className="text-xs">Sanitaire</Badge>
                              )}
                              {item.controlesPhytosanitaires && (
                                <Badge variant="secondary" className="text-xs">Phyto</Badge>
                              )}
                              {item.controlesQualite && (
                                <Badge variant="secondary" className="text-xs">Qualité</Badge>
                              )}
                              {item.controlesVeterinaires && (
                                <Badge variant="secondary" className="text-xs">Vétérinaire</Badge>
                              )}
                              {item.licenceRequise && (
                                <Badge className="text-xs bg-purple-500">Licence</Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            {item.droitImport && (
                              <span className="text-sm">{item.droitImport}</span>
                            )}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>

              <div className="text-sm text-muted-foreground">
                {filteredNomenclature.length} entrée(s) affichée(s)
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Onglet Règles de validation */}
        <TabsContent value="rules" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Règles de validation croisée</CardTitle>
                  <CardDescription>
                    Gérer les règles de validation entre codes SH et pays d'origine
                  </CardDescription>
                </div>
                <Dialog open={isRuleDialogOpen} onOpenChange={setIsRuleDialogOpen}>
                  <DialogTrigger asChild>
                    <Button onClick={resetRuleForm}>
                      <Plus className="w-4 h-4 mr-2" />
                      Nouvelle règle
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>
                        {editingRule ? "Modifier la règle" : "Nouvelle règle de validation"}
                      </DialogTitle>
                      <DialogDescription>
                        Définir une règle de validation croisée entre code SH et pays
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Type de règle *</Label>
                          <Select 
                            value={ruleFormData.ruleType} 
                            onValueChange={(v: any) => setRuleFormData({...ruleFormData, ruleType: v})}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="interdit">Interdit (bloquant)</SelectItem>
                              <SelectItem value="restriction">Restriction</SelectItem>
                              <SelectItem value="surveillance">Surveillance</SelectItem>
                              <SelectItem value="alerte">Alerte</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Pattern code SH</Label>
                          <Input
                            placeholder="Ex: 87* ou 8703"
                            value={ruleFormData.codeSHPattern}
                            onChange={(e) => setRuleFormData({...ruleFormData, codeSHPattern: e.target.value})}
                          />
                          <p className="text-xs text-muted-foreground">Utilisez * pour un pattern</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Code pays</Label>
                          <Input
                            placeholder="Ex: CN, US, FR"
                            value={ruleFormData.paysCode}
                            onChange={(e) => setRuleFormData({...ruleFormData, paysCode: e.target.value.toUpperCase()})}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Groupe de pays</Label>
                          <Input
                            placeholder="Ex: UE, ASEAN, ALENA"
                            value={ruleFormData.paysGroupe}
                            onChange={(e) => setRuleFormData({...ruleFormData, paysGroupe: e.target.value})}
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>Description *</Label>
                        <Textarea
                          placeholder="Description de la règle..."
                          value={ruleFormData.description}
                          onChange={(e) => setRuleFormData({...ruleFormData, description: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Motif réglementaire</Label>
                        <Input
                          placeholder="Référence du texte réglementaire"
                          value={ruleFormData.motifReglementaire}
                          onChange={(e) => setRuleFormData({...ruleFormData, motifReglementaire: e.target.value})}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Date de début</Label>
                          <Input
                            type="date"
                            value={ruleFormData.dateDebut}
                            onChange={(e) => setRuleFormData({...ruleFormData, dateDebut: e.target.value})}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Date de fin</Label>
                          <Input
                            type="date"
                            value={ruleFormData.dateFin}
                            onChange={(e) => setRuleFormData({...ruleFormData, dateFin: e.target.value})}
                          />
                        </div>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setIsRuleDialogOpen(false)}>
                        Annuler
                      </Button>
                      <Button 
                        onClick={handleSaveRule}
                        disabled={!ruleFormData.description || createRuleMutation.isPending || updateRuleMutation.isPending}
                      >
                        {editingRule ? "Mettre à jour" : "Créer la règle"}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[120px]">Type</TableHead>
                      <TableHead className="w-[100px]">Code SH</TableHead>
                      <TableHead className="w-[80px]">Pays</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead className="w-[150px]">Référence</TableHead>
                      <TableHead className="w-[80px]">Statut</TableHead>
                      <TableHead className="w-[100px]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoadingRules ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8">
                          Chargement...
                        </TableCell>
                      </TableRow>
                    ) : !rulesData || rulesData.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                          Aucune règle définie
                        </TableCell>
                      </TableRow>
                    ) : (
                      rulesData.map((rule: any) => (
                        <TableRow key={rule.id} className={!rule.actif ? "opacity-50" : ""}>
                          <TableCell>{getRuleTypeBadge(rule.ruleType)}</TableCell>
                          <TableCell className="font-mono">{rule.codeSHPattern || "-"}</TableCell>
                          <TableCell>{rule.paysCode || rule.paysGroupe || "-"}</TableCell>
                          <TableCell>
                            <p className="max-w-xs truncate">{rule.description}</p>
                          </TableCell>
                          <TableCell>
                            <p className="text-xs text-muted-foreground truncate max-w-[150px]">
                              {rule.motifReglementaire || "-"}
                            </p>
                          </TableCell>
                          <TableCell>
                            {rule.actif ? (
                              <Badge variant="outline" className="bg-green-50 text-green-700">
                                <CheckCircle className="w-3 h-3 mr-1" />
                                Actif
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="bg-gray-50 text-gray-500">
                                Inactif
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleEditRule(rule)}
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              {rule.actif && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleDeleteRule(rule.id)}
                                >
                                  <Trash2 className="w-4 h-4 text-destructive" />
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
