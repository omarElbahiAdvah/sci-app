import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  FileText, 
  Upload, 
  Download, 
  Eye, 
  Trash2, 
  CheckCircle, 
  AlertCircle,
  FileImage,
  FileSpreadsheet,
  File,
  Plus,
  Clock
} from "lucide-react";
import { toast } from "sonner";

interface PieceJointe {
  id: string;
  nom: string;
  type: string;
  url: string;
  dateUpload: string;
  statut: "valide" | "en_attente" | "rejete";
  taille?: number;
  commentaire?: string;
}

interface DumPiecesJointesProps {
  dumId: number;
  piecesJointes: PieceJointe[];
  onUpload?: (file: File, type: string) => Promise<void>;
  onDelete?: (pieceId: string) => Promise<void>;
  onValidate?: (pieceId: string, statut: "valide" | "rejete", commentaire?: string) => Promise<void>;
  readOnly?: boolean;
}

const typesDocuments = [
  { value: "facture_commerciale", label: "Facture commerciale", obligatoire: true },
  { value: "certificat_origine", label: "Certificat d'origine", obligatoire: true },
  { value: "liste_colisage", label: "Liste de colisage", obligatoire: true },
  { value: "connaissement", label: "Connaissement (BL)", obligatoire: false },
  { value: "certificat_sanitaire", label: "Certificat sanitaire", obligatoire: false },
  { value: "certificat_phytosanitaire", label: "Certificat phytosanitaire", obligatoire: false },
  { value: "certificat_conformite", label: "Certificat de conformité", obligatoire: false },
  { value: "autorisation_importation", label: "Autorisation d'importation", obligatoire: false },
  { value: "autre", label: "Autre document", obligatoire: false },
];

function getFileIcon(type: string) {
  if (type.includes("image")) return <FileImage className="h-5 w-5 text-blue-500" />;
  if (type.includes("pdf")) return <FileText className="h-5 w-5 text-red-500" />;
  if (type.includes("excel") || type.includes("spreadsheet")) return <FileSpreadsheet className="h-5 w-5 text-green-500" />;
  return <File className="h-5 w-5 text-gray-500" />;
}

function formatFileSize(bytes?: number) {
  if (!bytes) return "N/A";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getStatutBadge(statut: string) {
  switch (statut) {
    case "valide":
      return <Badge className="bg-green-500"><CheckCircle className="h-3 w-3 mr-1" />Validé</Badge>;
    case "rejete":
      return <Badge variant="destructive"><AlertCircle className="h-3 w-3 mr-1" />Rejeté</Badge>;
    default:
      return <Badge variant="secondary"><Clock className="h-3 w-3 mr-1" />En attente</Badge>;
  }
}

export function DumPiecesJointes({ 
  dumId, 
  piecesJointes, 
  onUpload, 
  onDelete, 
  onValidate,
  readOnly = false 
}: DumPiecesJointesProps) {
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [selectedType, setSelectedType] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  // Vérifier les documents obligatoires manquants
  const documentsObligatoires = typesDocuments.filter(t => t.obligatoire);
  const documentsManquants = documentsObligatoires.filter(
    doc => !piecesJointes.some(p => p.type === doc.value && p.statut !== "rejete")
  );

  const handleUpload = async () => {
    if (!selectedFile || !selectedType) {
      toast.error("Veuillez sélectionner un fichier et un type de document");
      return;
    }

    setUploading(true);
    try {
      if (onUpload) {
        await onUpload(selectedFile, selectedType);
      }
      toast.success("Document uploadé avec succès");
      setShowUploadDialog(false);
      setSelectedFile(null);
      setSelectedType("");
    } catch (error) {
      toast.error("Erreur lors de l'upload");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (pieceId: string) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer ce document ?")) return;
    
    try {
      if (onDelete) {
        await onDelete(pieceId);
      }
      toast.success("Document supprimé");
    } catch (error) {
      toast.error("Erreur lors de la suppression");
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Pièces jointes
            </CardTitle>
            <CardDescription>
              Documents associés à la DUM ({piecesJointes.length} document{piecesJointes.length > 1 ? 's' : ''})
            </CardDescription>
          </div>
          {!readOnly && (
            <Dialog open={showUploadDialog} onOpenChange={setShowUploadDialog}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  Ajouter
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Ajouter un document</DialogTitle>
                  <DialogDescription>
                    Uploadez un nouveau document pour cette DUM
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Type de document</Label>
                    <Select value={selectedType} onValueChange={setSelectedType}>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner le type" />
                      </SelectTrigger>
                      <SelectContent>
                        {typesDocuments.map(type => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label} {type.obligatoire && <span className="text-red-500">*</span>}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Fichier</Label>
                    <Input
                      type="file"
                      onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                      accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx"
                    />
                    <p className="text-xs text-muted-foreground">
                      Formats acceptés: PDF, Images, Word, Excel (max 10MB)
                    </p>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setShowUploadDialog(false)}>
                    Annuler
                  </Button>
                  <Button onClick={handleUpload} disabled={uploading || !selectedFile || !selectedType}>
                    {uploading ? (
                      <>
                        <Clock className="h-4 w-4 mr-2 animate-spin" />
                        Upload...
                      </>
                    ) : (
                      <>
                        <Upload className="h-4 w-4 mr-2" />
                        Uploader
                      </>
                    )}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {/* Alerte documents manquants */}
        {documentsManquants.length > 0 && (
          <div className="mb-4 p-3 bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 rounded-lg">
            <div className="flex items-start gap-2">
              <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5" />
              <div>
                <p className="font-medium text-amber-800 dark:text-amber-200">Documents obligatoires manquants</p>
                <ul className="text-sm text-amber-700 dark:text-amber-300 mt-1">
                  {documentsManquants.map(doc => (
                    <li key={doc.value}>• {doc.label}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Liste des documents */}
        {piecesJointes.length > 0 ? (
          <div className="space-y-3">
            {piecesJointes.map((piece) => {
              const typeDoc = typesDocuments.find(t => t.value === piece.type);
              return (
                <div
                  key={piece.id}
                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    {getFileIcon(piece.nom)}
                    <div>
                      <div className="font-medium">{piece.nom}</div>
                      <div className="text-sm text-muted-foreground">
                        {typeDoc?.label || piece.type} • {formatFileSize(piece.taille)} • 
                        {new Date(piece.dateUpload).toLocaleDateString('fr-FR')}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatutBadge(piece.statut)}
                    <Button variant="ghost" size="icon" asChild>
                      <a href={piece.url} target="_blank" rel="noopener noreferrer">
                        <Eye className="h-4 w-4" />
                      </a>
                    </Button>
                    <Button variant="ghost" size="icon" asChild>
                      <a href={piece.url} download>
                        <Download className="h-4 w-4" />
                      </a>
                    </Button>
                    {!readOnly && (
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => handleDelete(piece.id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Aucune pièce jointe</p>
            <p className="text-sm mt-1">Les documents de la DUM apparaîtront ici</p>
          </div>
        )}

        {/* Récapitulatif */}
        {piecesJointes.length > 0 && (
          <div className="mt-4 pt-4 border-t">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">
                {piecesJointes.filter(p => p.statut === "valide").length} validé(s) • 
                {piecesJointes.filter(p => p.statut === "en_attente").length} en attente • 
                {piecesJointes.filter(p => p.statut === "rejete").length} rejeté(s)
              </span>
              {documentsManquants.length === 0 && (
                <Badge className="bg-green-500">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Documents complets
                </Badge>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default DumPiecesJointes;
