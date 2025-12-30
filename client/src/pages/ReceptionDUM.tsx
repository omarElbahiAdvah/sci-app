import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast as showToast } from "sonner";
import { FileText, Upload, Plus } from "lucide-react";

export default function ReceptionDUM() {

  const utils = trpc.useUtils();
  
  const [formData, setFormData] = useState({
    numeroDum: "",
    importateur: "",
    ice: "",
    marchandise: "",
    codeSh: "",
    paysOrigine: "",
    valeurDouaniere: "",
    poids: "",
    unite: "kg",
    bureauDouane: "",
    lieuStockage: "",
    observations: "",
  });

  const createDumMutation = trpc.dums.create.useMutation({
    onSuccess: () => {
      showToast.success("DUM créée avec succès", {
        description: "La déclaration a été enregistrée et sera affectée automatiquement.",
      });
      utils.dums.list.invalidate();

      // Reset form
      setFormData({
        numeroDum: "",
        importateur: "",
        ice: "",
        marchandise: "",
        codeSh: "",
        paysOrigine: "",
        valeurDouaniere: "",
        poids: "",
        unite: "kg",
        bureauDouane: "",
        lieuStockage: "",
        observations: "",
      });
    },
    onError: (error) => {
      showToast.error("Erreur", {
        description: error.message,
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    createDumMutation.mutate({
      numeroDUM: formData.numeroDum,
      importateurNom: formData.importateur,
      importateurICE: formData.ice,
      descriptionMarchandise: formData.marchandise,
      codeSH: formData.codeSh,
      paysOrigine: formData.paysOrigine,
      valeurDouaniere: parseFloat(formData.valeurDouaniere),
      poids: parseFloat(formData.poids),
      unite: formData.unite,
      bureauDouane: formData.bureauDouane,
      lieuStockage: formData.lieuStockage,
    });
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Réception DUM</h1>
        <p className="text-muted-foreground mt-2">
          Enregistrer une nouvelle Déclaration Unique de Marchandises
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Formulaire de déclaration
          </CardTitle>
          <CardDescription>
            Remplissez tous les champs obligatoires pour enregistrer la DUM
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Informations générales */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Informations générales</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="numeroDum">Numéro DUM *</Label>
                  <Input
                    id="numeroDum"
                    value={formData.numeroDum}
                    onChange={(e) => handleChange("numeroDum", e.target.value)}
                    placeholder="DUM-2024-XXXXXX"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bureauDouane">Bureau de douane *</Label>
                  <Input
                    id="bureauDouane"
                    value={formData.bureauDouane}
                    onChange={(e) => handleChange("bureauDouane", e.target.value)}
                    placeholder="Ex: Casablanca Port"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Informations importateur */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Importateur</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="importateur">Nom de l'importateur *</Label>
                  <Input
                    id="importateur"
                    value={formData.importateur}
                    onChange={(e) => handleChange("importateur", e.target.value)}
                    placeholder="Raison sociale"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ice">ICE *</Label>
                  <Input
                    id="ice"
                    value={formData.ice}
                    onChange={(e) => handleChange("ice", e.target.value)}
                    placeholder="000000000000000"
                    maxLength={15}
                    required
                  />
                </div>
              </div>
            </div>

            {/* Informations marchandise */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Marchandise</h3>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="marchandise">Description de la marchandise *</Label>
                  <Textarea
                    id="marchandise"
                    value={formData.marchandise}
                    onChange={(e) => handleChange("marchandise", e.target.value)}
                    placeholder="Description détaillée de la marchandise"
                    rows={3}
                    required
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="codeSh">Code SH *</Label>
                    <Input
                      id="codeSh"
                      value={formData.codeSh}
                      onChange={(e) => handleChange("codeSh", e.target.value)}
                      placeholder="Ex: 0201.10.00"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="paysOrigine">Pays d'origine *</Label>
                    <Input
                      id="paysOrigine"
                      value={formData.paysOrigine}
                      onChange={(e) => handleChange("paysOrigine", e.target.value)}
                      placeholder="Ex: France"
                      required
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Quantités et valeur */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Quantités et valeur</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="poids">Poids *</Label>
                  <Input
                    id="poids"
                    type="number"
                    step="0.01"
                    value={formData.poids}
                    onChange={(e) => handleChange("poids", e.target.value)}
                    placeholder="0.00"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="unite">Unité *</Label>
                  <Select value={formData.unite} onValueChange={(value) => handleChange("unite", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="kg">Kilogrammes (kg)</SelectItem>
                      <SelectItem value="t">Tonnes (t)</SelectItem>
                      <SelectItem value="l">Litres (l)</SelectItem>
                      <SelectItem value="u">Unités (u)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="valeurDouaniere">Valeur douanière (MAD) *</Label>
                  <Input
                    id="valeurDouaniere"
                    type="number"
                    step="0.01"
                    value={formData.valeurDouaniere}
                    onChange={(e) => handleChange("valeurDouaniere", e.target.value)}
                    placeholder="0.00"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Stockage */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Stockage</h3>
              <div className="space-y-2">
                <Label htmlFor="lieuStockage">Lieu de stockage *</Label>
                <Input
                  id="lieuStockage"
                  value={formData.lieuStockage}
                  onChange={(e) => handleChange("lieuStockage", e.target.value)}
                  placeholder="Adresse du lieu de stockage"
                  required
                />
              </div>
            </div>

            {/* Observations */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Observations</h3>
              <div className="space-y-2">
                <Label htmlFor="observations">Observations (optionnel)</Label>
                <Textarea
                  id="observations"
                  value={formData.observations}
                  onChange={(e) => handleChange("observations", e.target.value)}
                  placeholder="Informations complémentaires"
                  rows={3}
                />
              </div>
            </div>

            {/* Documents */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Documents justificatifs</h3>
              <div className="border-2 border-dashed rounded-lg p-8 text-center">
                <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-sm text-muted-foreground mb-2">
                  Glissez-déposez vos documents ici ou cliquez pour parcourir
                </p>
                <p className="text-xs text-muted-foreground">
                  Formats acceptés: PDF, JPG, PNG (max 10 MB par fichier)
                </p>
                <Button type="button" variant="outline" className="mt-4">
                  <Plus className="h-4 w-4 mr-2" />
                  Ajouter des documents
                </Button>
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-4 pt-4">
              <Button type="button" variant="outline" onClick={() => window.history.back()}>
                Annuler
              </Button>
              <Button type="submit" disabled={createDumMutation.isPending}>
                {createDumMutation.isPending ? "Enregistrement..." : "Enregistrer la DUM"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
