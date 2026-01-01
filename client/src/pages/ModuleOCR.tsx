import { useState, useRef } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { 
  Upload, FileText, Eye, CheckCircle, Clock, AlertTriangle, XCircle, 
  FileImage, FileType, Scan, Languages, BarChart3, RefreshCw
} from "lucide-react";
import { toast } from "sonner";

const TYPE_DOCUMENT_LABELS: Record<string, string> = {
  certificat_origine: "Certificat d'origine",
  facture_commerciale: "Facture commerciale",
  connaissement: "Connaissement (B/L)",
  liste_colisage: "Liste de colisage",
  certificat_conformite: "Certificat de conformité",
  certificat_sanitaire: "Certificat sanitaire",
  certificat_phytosanitaire: "Certificat phytosanitaire",
  autre: "Autre document",
};

export default function ModuleOCR() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<any>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: documents, refetch: refetchDocuments } = trpc.ocr.list.useQuery({});
  const { data: stats } = trpc.ocr.stats.useQuery();
  
  const uploadFile = trpc.upload.file.useMutation();
  const soumettreOcr = trpc.ocr.soumettre.useMutation({
    onSuccess: () => {
      toast.success("Document soumis pour OCR");
      setSelectedFile(null);
      setUploading(false);
      // Rafraîchir après un délai pour voir le résultat
      setTimeout(() => refetchDocuments(), 3000);
    },
    onError: (error) => {
      toast.error("Erreur: " + error.message);
      setUploading(false);
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Vérifier le type de fichier
      const allowedTypes = ["application/pdf", "image/jpeg", "image/png", "image/tiff"];
      if (!allowedTypes.includes(file.type)) {
        toast.error("Type de fichier non supporté. Utilisez PDF, JPEG, PNG ou TIFF.");
        return;
      }
      // Vérifier la taille (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        toast.error("Le fichier est trop volumineux (max 10MB)");
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;
    
    setUploading(true);
    try {
      // Convertir le fichier en base64
      const reader = new FileReader();
      reader.onload = async () => {
        const base64 = (reader.result as string).split(",")[1];
        
        // Upload du fichier
        const uploadResult = await uploadFile.mutateAsync({
          filename: selectedFile.name,
          contentType: selectedFile.type,
          data: base64,
          folder: "ocr-documents",
        });
        
        // Soumettre pour OCR
        await soumettreOcr.mutateAsync({
          fichierUrl: uploadResult.url,
          nomFichier: selectedFile.name,
          typeFichier: selectedFile.type,
          tailleFichier: selectedFile.size,
        });
      };
      reader.readAsDataURL(selectedFile);
    } catch (error: any) {
      toast.error("Erreur lors de l'upload: " + error.message);
      setUploading(false);
    }
  };

  const openDetails = (doc: any) => {
    setSelectedDocument(doc);
    setDetailsOpen(true);
  };

  const getStatusBadge = (statut: string) => {
    switch (statut) {
      case "termine":
        return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200"><CheckCircle className="mr-1 h-3 w-3" />Terminé</Badge>;
      case "en_cours":
        return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200"><Clock className="mr-1 h-3 w-3" />En cours</Badge>;
      case "en_attente":
        return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200"><Clock className="mr-1 h-3 w-3" />En attente</Badge>;
      case "erreur":
        return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200"><XCircle className="mr-1 h-3 w-3" />Erreur</Badge>;
      default:
        return <Badge variant="outline">{statut}</Badge>;
    }
  };

  const getTypeDocumentBadge = (type: string) => {
    const colors: Record<string, string> = {
      certificat_origine: "bg-blue-50 text-blue-700 border-blue-200",
      facture_commerciale: "bg-green-50 text-green-700 border-green-200",
      connaissement: "bg-purple-50 text-purple-700 border-purple-200",
      liste_colisage: "bg-orange-50 text-orange-700 border-orange-200",
      certificat_conformite: "bg-cyan-50 text-cyan-700 border-cyan-200",
      certificat_sanitaire: "bg-pink-50 text-pink-700 border-pink-200",
      certificat_phytosanitaire: "bg-emerald-50 text-emerald-700 border-emerald-200",
      autre: "bg-gray-50 text-gray-700 border-gray-200",
    };
    return (
      <Badge variant="outline" className={colors[type] || colors.autre}>
        {TYPE_DOCUMENT_LABELS[type] || type}
      </Badge>
    );
  };

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Module OCR</h1>
          <p className="text-muted-foreground mt-1">
            Extraction automatique d'informations depuis les documents scannés
          </p>
        </div>
        <Button variant="outline" onClick={() => refetchDocuments()}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Actualiser
        </Button>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-muted-foreground" />
              <div>
                <div className="text-2xl font-bold">{stats?.total || 0}</div>
                <div className="text-sm text-muted-foreground">Total documents</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-green-200 bg-green-50/50">
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <div>
                <div className="text-2xl font-bold text-green-700">{stats?.termines || 0}</div>
                <div className="text-sm text-green-600">Traités</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-blue-200 bg-blue-50/50">
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-blue-600" />
              <div>
                <div className="text-2xl font-bold text-blue-700">{stats?.enCours || 0}</div>
                <div className="text-sm text-blue-600">En cours</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-yellow-200 bg-yellow-50/50">
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-yellow-600" />
              <div>
                <div className="text-2xl font-bold text-yellow-700">{stats?.enAttente || 0}</div>
                <div className="text-sm text-yellow-600">En attente</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-muted-foreground" />
              <div>
                <div className="text-2xl font-bold">{stats?.confidenceMoyenne?.toFixed(1) || 0}%</div>
                <div className="text-sm text-muted-foreground">Confiance moyenne</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Upload de document */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Soumettre un Document
          </CardTitle>
          <CardDescription>
            Téléchargez un document PDF ou image pour extraction automatique des informations
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="border-2 border-dashed rounded-lg p-8 text-center">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".pdf,.jpg,.jpeg,.png,.tiff"
                className="hidden"
              />
              {selectedFile ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-center gap-2">
                    {selectedFile.type.includes("pdf") ? (
                      <FileType className="h-12 w-12 text-red-500" />
                    ) : (
                      <FileImage className="h-12 w-12 text-blue-500" />
                    )}
                    <div className="text-left">
                      <div className="font-medium">{selectedFile.name}</div>
                      <div className="text-sm text-muted-foreground">
                        {(selectedFile.size / 1024).toFixed(1)} KB
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 justify-center">
                    <Button variant="outline" onClick={() => setSelectedFile(null)}>
                      Changer de fichier
                    </Button>
                    <Button onClick={handleUpload} disabled={uploading}>
                      {uploading ? (
                        <>
                          <Clock className="mr-2 h-4 w-4 animate-spin" />
                          Traitement en cours...
                        </>
                      ) : (
                        <>
                          <Scan className="mr-2 h-4 w-4" />
                          Lancer l'OCR
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <Scan className="h-12 w-12 mx-auto text-muted-foreground" />
                  <div>
                    <p className="text-lg font-medium">Glissez-déposez un fichier ici</p>
                    <p className="text-sm text-muted-foreground">ou cliquez pour sélectionner</p>
                  </div>
                  <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
                    <Upload className="mr-2 h-4 w-4" />
                    Sélectionner un fichier
                  </Button>
                  <p className="text-xs text-muted-foreground">
                    Formats supportés: PDF, JPEG, PNG, TIFF (max 10MB)
                  </p>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Liste des documents */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Documents Traités
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Nom du fichier</TableHead>
                <TableHead>Type détecté</TableHead>
                <TableHead>Langue</TableHead>
                <TableHead>Confiance</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {documents?.map((doc: any) => (
                <TableRow key={doc.id}>
                  <TableCell>
                    {new Date(doc.createdAt).toLocaleDateString("fr-FR", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                    })}
                  </TableCell>
                  <TableCell className="max-w-[200px] truncate">{doc.nomFichier}</TableCell>
                  <TableCell>
                    {doc.typeDocument ? getTypeDocumentBadge(doc.typeDocument) : "-"}
                  </TableCell>
                  <TableCell>
                    {doc.langueDetectee ? (
                      <Badge variant="outline">
                        <Languages className="mr-1 h-3 w-3" />
                        {doc.langueDetectee.toUpperCase()}
                      </Badge>
                    ) : "-"}
                  </TableCell>
                  <TableCell>
                    {doc.confidenceOcr ? (
                      <div className="flex items-center gap-2">
                        <Progress value={Number(doc.confidenceOcr)} className="w-16 h-2" />
                        <span className="text-sm">{Number(doc.confidenceOcr).toFixed(0)}%</span>
                      </div>
                    ) : "-"}
                  </TableCell>
                  <TableCell>{getStatusBadge(doc.statut)}</TableCell>
                  <TableCell>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => openDetails(doc)}
                      disabled={doc.statut !== "termine"}
                    >
                      <Eye className="mr-1 h-3 w-3" />
                      Détails
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {(!documents || documents.length === 0) && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                    Aucun document traité
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Dialog de détails */}
      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Résultat de l'extraction OCR</DialogTitle>
            <DialogDescription>
              {selectedDocument?.nomFichier}
            </DialogDescription>
          </DialogHeader>
          {selectedDocument && (
            <Tabs defaultValue="informations" className="mt-4">
              <TabsList>
                <TabsTrigger value="informations">Informations extraites</TabsTrigger>
                <TabsTrigger value="texte">Texte brut</TabsTrigger>
                <TabsTrigger value="pretraitement">Prétraitement</TabsTrigger>
              </TabsList>
              
              <TabsContent value="informations" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Informations clés (KIE)</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {selectedDocument.informationsExtraites ? (
                      <div className="grid grid-cols-2 gap-4">
                        {Object.entries(selectedDocument.informationsExtraites as Record<string, string>).map(([key, value]) => (
                          <div key={key} className="space-y-1">
                            <Label className="text-muted-foreground capitalize">
                              {key.replace(/([A-Z])/g, " $1").trim()}
                            </Label>
                            <div className="font-medium">{value}</div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted-foreground">Aucune information extraite</p>
                    )}
                  </CardContent>
                </Card>
                
                <div className="grid grid-cols-3 gap-4">
                  <Card>
                    <CardContent className="pt-4">
                      <Label className="text-muted-foreground">Type de document</Label>
                      <div className="mt-1">
                        {selectedDocument.typeDocument ? getTypeDocumentBadge(selectedDocument.typeDocument) : "-"}
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-4">
                      <Label className="text-muted-foreground">Langue détectée</Label>
                      <div className="mt-1 font-medium">
                        {selectedDocument.langueDetectee?.toUpperCase() || "-"}
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-4">
                      <Label className="text-muted-foreground">Confiance OCR</Label>
                      <div className="mt-1 font-medium">
                        {selectedDocument.confidenceOcr ? `${Number(selectedDocument.confidenceOcr).toFixed(1)}%` : "-"}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
              
              <TabsContent value="texte">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Texte extrait</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <pre className="whitespace-pre-wrap text-sm bg-muted p-4 rounded-md max-h-[400px] overflow-y-auto">
                      {selectedDocument.texteExtrait || "Aucun texte extrait"}
                    </pre>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="pretraitement">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Prétraitements appliqués</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {selectedDocument.pretraitementApplique ? (
                      <div className="space-y-2">
                        {Object.entries(selectedDocument.pretraitementApplique as Record<string, boolean>).map(([key, value]) => (
                          <div key={key} className="flex items-center gap-2">
                            {value ? (
                              <CheckCircle className="h-4 w-4 text-green-600" />
                            ) : (
                              <XCircle className="h-4 w-4 text-gray-400" />
                            )}
                            <span className="capitalize">{key}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted-foreground">Aucun prétraitement enregistré</p>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
