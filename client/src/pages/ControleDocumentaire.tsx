import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FileCheck, Search, Filter, CheckCircle2, XCircle, Clock, Download } from "lucide-react";
import { toast as showToast } from "sonner";

export default function ControleDocumentaire() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatut, setFilterStatut] = useState<string>("all");
  const [dateFrom, setDateFrom] = useState<Date | undefined>(undefined);
  const [dateTo, setDateTo] = useState<Date | undefined>(undefined);
  const [selectedControle, setSelectedControle] = useState<any>(null);
  const [showFormModal, setShowFormModal] = useState(false);
  
  const [formData, setFormData] = useState({
    resultat: "",
    observations: "",
    certificatOrigine: false,
    factureCommerciale: false,
    listeColisage: false,
    certificatConformite: false,
  });

  const utils = trpc.useUtils();
  const { data: controles, isLoading } = trpc.controlesDocumentaires.list.useQuery();
  
  // Récupérer les DUM pour afficher les informations complètes
  const { data: dums } = trpc.dums.list.useQuery({});

  const updateControleMutation = trpc.controlesDocumentaires.update.useMutation({
    onSuccess: () => {
      showToast.success("Contrôle mis à jour", {
        description: "Le résultat du contrôle documentaire a été enregistré.",
      });
      utils.controlesDocumentaires.list.invalidate();
      setShowFormModal(false);
      setSelectedControle(null);
      setFormData({ resultat: "", observations: "", certificatOrigine: false, factureCommerciale: false, listeColisage: false, certificatConformite: false });
    },
    onError: (error) => {
      showToast.error("Erreur", {
        description: error.message,
      });
    },
  });

  const handleSubmitResult = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedControle) return;

    updateControleMutation.mutate({
      id: selectedControle.id,
      data: {
        statut: "termine",
        resultat: formData.resultat as any,
        observations: formData.observations,
        certificatOrigine: formData.certificatOrigine,
        factureCommerciale: formData.factureCommerciale,
        listeColisage: formData.listeColisage,
        certificatConformite: formData.certificatConformite,
      },
    });
  };

  const openFormModal = (controle: any) => {
    setSelectedControle(controle);
    setFormData({
      resultat: controle.resultat || "",
      observations: controle.observations || "",
      certificatOrigine: controle.certificatOrigine || false,
      factureCommerciale: controle.factureCommerciale || false,
      listeColisage: controle.listeColisage || false,
      certificatConformite: controle.certificatConformite || false,
    });
    setShowFormModal(true);
  };

  // Filtrer les contrôles
  const filteredControles = controles?.filter((controle) => {
    const matchesSearch = controle.id.toString().includes(searchTerm) || 
                         controle.dumId.toString().includes(searchTerm);
    const matchesStatut = filterStatut === "all" || controle.statut === filterStatut;
    
    // Filtre par date
    let matchesDate = true;
    if (dateFrom || dateTo) {
      const controleDate = controle.dateDebut ? new Date(controle.dateDebut) : new Date(controle.createdAt);
      if (dateFrom && controleDate < dateFrom) matchesDate = false;
      if (dateTo) {
        const dateToEnd = new Date(dateTo);
        dateToEnd.setHours(23, 59, 59, 999);
        if (controleDate > dateToEnd) matchesDate = false;
      }
    }
    
    return matchesSearch && matchesStatut && matchesDate;
  });

  const getStatusBadge = (statut: string) => {
    switch (statut) {
      case "en_cours":
        return <Badge variant="secondary" className="flex items-center gap-1"><Clock className="h-3 w-3" /> En cours</Badge>;
      case "termine":
        return <Badge variant="default" className="flex items-center gap-1"><CheckCircle2 className="h-3 w-3" /> Terminé</Badge>;
      default:
        return <Badge variant="outline">{statut}</Badge>;
    }
  };

  const getResultatBadge = (resultat: string | null) => {
    if (!resultat) return null;
    switch (resultat) {
      case "conforme":
        return <Badge className="bg-green-500 flex items-center gap-1"><CheckCircle2 className="h-3 w-3" /> Conforme</Badge>;
      case "non_conforme":
        return <Badge variant="destructive" className="flex items-center gap-1"><XCircle className="h-3 w-3" /> Non conforme</Badge>;
      case "incomplet":
        return <Badge variant="secondary" className="flex items-center gap-1"><Clock className="h-3 w-3" /> Incomplet</Badge>;
      default:
        return <Badge variant="outline">{resultat}</Badge>;
    }
  };

  const getDumInfo = (dumId: number) => {
    return dums?.find(d => d.id === dumId);
  };

  const exportPDFMutation = trpc.pdf.controleDocumentaire.useMutation({
    onSuccess: (data) => {
      // Convertir base64 en blob et télécharger
      const byteCharacters = atob(data.pdf);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = data.filename;
      link.click();
      window.URL.revokeObjectURL(url);
      showToast.success("PDF généré avec succès");
    },
    onError: (error) => {
      showToast.error("Erreur lors de la génération du PDF", {
        description: error.message,
      });
    },
  });

  const handleExportPDF = (id: number) => {
    exportPDFMutation.mutate({ id });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Contrôle Documentaire</h1>
        <p className="text-muted-foreground mt-2">
          Vérification des documents des déclarations
        </p>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Total</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{controles?.length || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">En cours</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {controles?.filter(c => c.statut === "en_cours").length || 0}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Conformes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {controles?.filter(c => c.resultat === "conforme").length || 0}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Non conformes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {controles?.filter(c => c.resultat === "non_conforme").length || 0}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filtres et recherche */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileCheck className="h-5 w-5" />
            Liste des contrôles documentaires
          </CardTitle>
          <CardDescription>
            Contrôles documentaires en cours et terminés
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Rechercher par ID contrôle ou ID DUM..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={filterStatut} onValueChange={setFilterStatut}>
              <SelectTrigger className="w-48">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Statut" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les statuts</SelectItem>
                <SelectItem value="en_cours">En cours</SelectItem>
                <SelectItem value="termine">Terminé</SelectItem>
              </SelectContent>
            </Select>
            <DateRangePicker
              dateFrom={dateFrom}
              dateTo={dateTo}
              onDateFromChange={setDateFrom}
              onDateToChange={setDateTo}
              placeholder="Filtrer par date"
              className="w-64"
            />
          </div>

          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Chargement...</div>
          ) : filteredControles && filteredControles.length > 0 ? (
            <div className="space-y-4">
              {filteredControles.map((controle) => {
                const dumInfo = getDumInfo(controle.dumId);
                return (
                  <div key={controle.id} className="p-4 border rounded-lg hover:bg-accent transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold">Contrôle #{controle.id}</h3>
                          {getStatusBadge(controle.statut)}
                          {getResultatBadge(controle.resultat)}
                        </div>
                        
                        {dumInfo && (
                          <div className="text-sm text-muted-foreground space-y-1">
                            <p><strong>DUM:</strong> {dumInfo.numeroDUM}</p>
                            <p><strong>Importateur:</strong> {dumInfo.importateurNom}</p>
                            <p><strong>Marchandise:</strong> {dumInfo.descriptionMarchandise}</p>
                          </div>
                        )}
                        
                        {controle.observations && (
                          <div className="mt-2 text-sm text-muted-foreground">
                            <strong>Observations:</strong> {controle.observations}
                          </div>
                        )}
                        
                        <div className="mt-2 text-sm text-muted-foreground flex gap-2 flex-wrap">
                          {controle.certificatOrigine && <Badge variant="outline">Certificat origine</Badge>}
                          {controle.factureCommerciale && <Badge variant="outline">Facture</Badge>}
                          {controle.listeColisage && <Badge variant="outline">Liste colisage</Badge>}
                          {controle.certificatConformite && <Badge variant="outline">Certificat conformité</Badge>}
                        </div>
                      </div>
                      
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => window.location.href = `/dum/${controle.dumId}`}
                        >
                          Voir DUM
                        </Button>
                        {controle.statut === "termine" && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleExportPDF(controle.id)}
                            disabled={exportPDFMutation.isPending}
                          >
                            <Download className="h-4 w-4 mr-2" />
                            PDF
                          </Button>
                        )}
                        {controle.statut === "en_cours" && (
                          <Button
                            size="sm"
                            onClick={() => openFormModal(controle)}
                          >
                            Saisir résultat
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <FileCheck className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Aucun contrôle documentaire trouvé</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal de saisie du résultat */}
      <Dialog open={showFormModal} onOpenChange={setShowFormModal}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Saisir le résultat du contrôle documentaire</DialogTitle>
            <DialogDescription>
              Contrôle #{selectedControle?.id} - DUM {getDumInfo(selectedControle?.dumId)?.numeroDUM}
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleSubmitResult} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="resultat">Résultat du contrôle *</Label>
              <Select 
                value={formData.resultat} 
                onValueChange={(value) => setFormData(prev => ({ ...prev, resultat: value }))}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner un résultat" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="conforme">✅ Conforme</SelectItem>
                  <SelectItem value="non_conforme">❌ Non conforme</SelectItem>
                  <SelectItem value="incomplet">⏳ Incomplet</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3">
              <Label>Documents vérifiés *</Label>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="certificatOrigine"
                    checked={formData.certificatOrigine}
                    onChange={(e) => setFormData(prev => ({ ...prev, certificatOrigine: e.target.checked }))}
                    className="h-4 w-4"
                  />
                  <Label htmlFor="certificatOrigine" className="font-normal cursor-pointer">Certificat d'origine</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="factureCommerciale"
                    checked={formData.factureCommerciale}
                    onChange={(e) => setFormData(prev => ({ ...prev, factureCommerciale: e.target.checked }))}
                    className="h-4 w-4"
                  />
                  <Label htmlFor="factureCommerciale" className="font-normal cursor-pointer">Facture commerciale</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="listeColisage"
                    checked={formData.listeColisage}
                    onChange={(e) => setFormData(prev => ({ ...prev, listeColisage: e.target.checked }))}
                    className="h-4 w-4"
                  />
                  <Label htmlFor="listeColisage" className="font-normal cursor-pointer">Liste de colisage</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="certificatConformite"
                    checked={formData.certificatConformite}
                    onChange={(e) => setFormData(prev => ({ ...prev, certificatConformite: e.target.checked }))}
                    className="h-4 w-4"
                  />
                  <Label htmlFor="certificatConformite" className="font-normal cursor-pointer">Certificat de conformité</Label>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="observations">Observations</Label>
              <Textarea
                id="observations"
                value={formData.observations}
                onChange={(e) => setFormData(prev => ({ ...prev, observations: e.target.value }))}
                placeholder="Observations et commentaires sur le contrôle"
                rows={4}
              />
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={() => setShowFormModal(false)}>
                Annuler
              </Button>
              <Button type="submit" disabled={updateControleMutation.isPending}>
                {updateControleMutation.isPending ? "Enregistrement..." : "Enregistrer le résultat"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
