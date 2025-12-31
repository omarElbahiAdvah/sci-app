import React, { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast as showToast } from "sonner";
import { 
  MessageSquare, 
  Send, 
  FileText, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  Search,
  Filter,
  Mail,
  MailOpen,
  Paperclip,
  Plus,
  RefreshCw,
  Upload,
  X,
  Loader2
} from "lucide-react";

const typeDocumentLabels: Record<string, string> = {
  certificat_origine: "Certificat d'origine",
  certificat_sanitaire: "Certificat sanitaire",
  certificat_phytosanitaire: "Certificat phytosanitaire",
  facture_commerciale: "Facture commerciale",
  liste_colisage: "Liste de colisage",
  certificat_analyse: "Certificat d'analyse",
  autorisation_importation: "Autorisation d'importation",
  autre: "Autre document",
};

const statutDemandeLabels: Record<string, string> = {
  en_attente: "En attente",
  recu: "Reçu",
  valide: "Validé",
  rejete: "Rejeté",
  expire: "Expiré",
};

const getStatutBadgeClass = (statut: string) => {
  switch (statut) {
    case "en_attente":
      return "bg-yellow-100 text-yellow-800 border-yellow-300";
    case "recu":
      return "bg-blue-100 text-blue-800 border-blue-300";
    case "valide":
      return "bg-green-100 text-green-800 border-green-300";
    case "rejete":
      return "bg-red-100 text-red-800 border-red-300";
    case "expire":
      return "bg-gray-100 text-gray-800 border-gray-300";
    default:
      return "bg-gray-100 text-gray-800 border-gray-300";
  }
};

const getTypeMessageIcon = (type: string) => {
  switch (type) {
    case "urgent":
      return <AlertTriangle className="h-4 w-4 text-red-500" />;
    case "demande_document":
      return <FileText className="h-4 w-4 text-blue-500" />;
    case "reponse":
      return <CheckCircle className="h-4 w-4 text-green-500" />;
    default:
      return <MessageSquare className="h-4 w-4 text-gray-500" />;
  }
};

export default function Communication() {
  const toast = (opts: { title: string; description?: string; variant?: string }) => {
    if (opts.variant === "destructive") {
      showToast.error(opts.title, { description: opts.description });
    } else {
      showToast.success(opts.title, { description: opts.description });
    }
  };
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("messages");
  const [showNewMessageDialog, setShowNewMessageDialog] = useState(false);
  const [showNewDemandeDialog, setShowNewDemandeDialog] = useState(false);
  const [selectedDumId, setSelectedDumId] = useState<string>("");
  
  // Formulaire nouveau message
  const [newMessage, setNewMessage] = useState({
    sujet: "",
    contenu: "",
    typeMessage: "information" as const,
    destinataireType: "organisme" as const,
    organismeId: "",
  });
  
  // Formulaire nouvelle demande
  const [newDemande, setNewDemande] = useState({
    typeDocument: "certificat_origine" as const,
    description: "",
    motif: "",
    organismeId: "",
  });

  // Upload de fichiers
  const [uploadingFile, setUploadingFile] = useState(false);
  const [attachedFiles, setAttachedFiles] = useState<Array<{url: string; filename: string}>>([]);
  const uploadMutation = trpc.upload.file.useMutation();

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Vérifier la taille (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast({ title: "Erreur", description: "Le fichier ne doit pas dépasser 10 Mo", variant: "destructive" });
      return;
    }

    setUploadingFile(true);
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64 = (reader.result as string).split(',')[1];
        const result = await uploadMutation.mutateAsync({
          filename: file.name,
          contentType: file.type,
          data: base64,
          folder: 'messages',
        });
        setAttachedFiles(prev => [...prev, { url: result.url, filename: result.filename }]);
        toast({ title: "Fichier ajouté", description: `${file.name} a été téléchargé` });
      };
      reader.readAsDataURL(file);
    } catch (error) {
      toast({ title: "Erreur", description: "Erreur lors de l'upload du fichier", variant: "destructive" });
    } finally {
      setUploadingFile(false);
    }
  };

  const removeAttachedFile = (index: number) => {
    setAttachedFiles(prev => prev.filter((_, i) => i !== index));
  };

  // Queries
  const { data: messages, isLoading: loadingMessages, refetch: refetchMessages } = trpc.messages.list.useQuery();
  const { data: demandes, isLoading: loadingDemandes, refetch: refetchDemandes } = trpc.demandesDocuments.list.useQuery();
  const { data: dums } = trpc.dums.list.useQuery();
  const { data: organismes } = trpc.organismes.listActifs.useQuery();
  const { data: messagesNonLus } = trpc.messages.countNonLus.useQuery();

  // Mutations
  const createMessageMutation = trpc.messages.create.useMutation({
    onSuccess: () => {
      toast({ title: "Message envoyé", description: "Votre message a été envoyé avec succès" });
      setShowNewMessageDialog(false);
      setNewMessage({ sujet: "", contenu: "", typeMessage: "information", destinataireType: "organisme", organismeId: "" });
      setSelectedDumId("");
      refetchMessages();
    },
    onError: (error) => {
      toast({ title: "Erreur", description: error.message, variant: "destructive" });
    },
  });

  const createDemandeMutation = trpc.demandesDocuments.create.useMutation({
    onSuccess: () => {
      toast({ title: "Demande créée", description: "La demande de document a été envoyée" });
      setShowNewDemandeDialog(false);
      setNewDemande({ typeDocument: "certificat_origine", description: "", motif: "", organismeId: "" });
      setSelectedDumId("");
      refetchDemandes();
    },
    onError: (error) => {
      toast({ title: "Erreur", description: error.message, variant: "destructive" });
    },
  });

  const marquerLuMutation = trpc.messages.marquerLu.useMutation({
    onSuccess: () => {
      refetchMessages();
    },
  });

  const validerDemandeMutation = trpc.demandesDocuments.valider.useMutation({
    onSuccess: () => {
      toast({ title: "Document validé", description: "Le document a été validé avec succès" });
      refetchDemandes();
    },
  });

  const rejeterDemandeMutation = trpc.demandesDocuments.rejeter.useMutation({
    onSuccess: () => {
      toast({ title: "Document rejeté", description: "Le document a été rejeté" });
      refetchDemandes();
    },
  });

  // Filtrage des messages
  const filteredMessages = useMemo(() => {
    if (!messages) return [];
    return messages.filter(msg => 
      msg.sujet.toLowerCase().includes(searchTerm.toLowerCase()) ||
      msg.contenu.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [messages, searchTerm]);

  // Filtrage des demandes
  const filteredDemandes = useMemo(() => {
    if (!demandes) return [];
    return demandes.filter(dem => 
      dem.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dem.typeDocument.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [demandes, searchTerm]);

  const handleSendMessage = () => {
    if (!selectedDumId || !newMessage.sujet || !newMessage.contenu) {
      toast({ title: "Erreur", description: "Veuillez remplir tous les champs obligatoires", variant: "destructive" });
      return;
    }

    createMessageMutation.mutate({
      dumId: parseInt(selectedDumId),
      sujet: newMessage.sujet,
      contenu: newMessage.contenu,
      typeMessage: newMessage.typeMessage,
      destinataireType: newMessage.destinataireType,
      organismeId: newMessage.organismeId ? parseInt(newMessage.organismeId) : undefined,
    });
  };

  const handleCreateDemande = () => {
    if (!selectedDumId || !newDemande.description || !newDemande.organismeId) {
      toast({ title: "Erreur", description: "Veuillez remplir tous les champs obligatoires", variant: "destructive" });
      return;
    }

    createDemandeMutation.mutate({
      dumId: parseInt(selectedDumId),
      organismeId: parseInt(newDemande.organismeId),
      typeDocument: newDemande.typeDocument,
      description: newDemande.description,
      motif: newDemande.motif || undefined,
    });
  };

  const getDUMNumero = (dumId: number) => {
    const dum = dums?.find(d => d.id === dumId);
    return dum?.numeroDUM || `DUM #${dumId}`;
  };

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Communication</h1>
          <p className="text-muted-foreground">
            Échangez avec les agences de contrôle et gérez les demandes de documents
          </p>
        </div>
        <div className="flex gap-2">
          <Dialog open={showNewMessageDialog} onOpenChange={setShowNewMessageDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Nouveau message
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Nouveau message</DialogTitle>
                <DialogDescription>
                  Envoyez un message concernant une DUM
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>DUM concernée *</Label>
                  <Select value={selectedDumId} onValueChange={setSelectedDumId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner une DUM" />
                    </SelectTrigger>
                    <SelectContent>
                      {dums?.map(dum => (
                        <SelectItem key={dum.id} value={dum.id.toString()}>
                          {dum.numeroDUM} - {dum.importateurNom}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Destinataire *</Label>
                  <Select 
                    value={newMessage.destinataireType} 
                    onValueChange={(v) => setNewMessage({...newMessage, destinataireType: v as any})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="organisme">Organisme de contrôle</SelectItem>
                      <SelectItem value="importateur">Importateur</SelectItem>
                      <SelectItem value="agent_cellule">Cellule SCI</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {newMessage.destinataireType === "organisme" && (
                  <div className="space-y-2">
                    <Label>Organisme</Label>
                    <Select 
                      value={newMessage.organismeId} 
                      onValueChange={(v) => setNewMessage({...newMessage, organismeId: v})}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner un organisme" />
                      </SelectTrigger>
                      <SelectContent>
                        {organismes?.map(org => (
                          <SelectItem key={org.id} value={org.id.toString()}>
                            {org.code} - {org.nom}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                <div className="space-y-2">
                  <Label>Type de message</Label>
                  <Select 
                    value={newMessage.typeMessage} 
                    onValueChange={(v) => setNewMessage({...newMessage, typeMessage: v as any})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="information">Information</SelectItem>
                      <SelectItem value="urgent">Urgent</SelectItem>
                      <SelectItem value="reponse">Réponse</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Sujet *</Label>
                  <Input 
                    value={newMessage.sujet}
                    onChange={(e) => setNewMessage({...newMessage, sujet: e.target.value})}
                    placeholder="Objet du message"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Message *</Label>
                  <Textarea 
                    value={newMessage.contenu}
                    onChange={(e) => setNewMessage({...newMessage, contenu: e.target.value})}
                    placeholder="Contenu du message..."
                    rows={4}
                  />
                </div>
                {/* Upload de pièces jointes */}
                <div className="space-y-2">
                  <Label>Pièces jointes</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="file"
                      onChange={handleFileUpload}
                      disabled={uploadingFile}
                      className="flex-1"
                      accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.gif"
                    />
                    {uploadingFile && <Loader2 className="h-4 w-4 animate-spin" />}
                  </div>
                  {attachedFiles.length > 0 && (
                    <div className="space-y-1 mt-2">
                      {attachedFiles.map((file, index) => (
                        <div key={index} className="flex items-center gap-2 text-sm bg-muted p-2 rounded">
                          <Paperclip className="h-3 w-3" />
                          <span className="flex-1 truncate">{file.filename}</span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeAttachedFile(index)}
                            className="h-6 w-6 p-0"
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowNewMessageDialog(false)}>
                  Annuler
                </Button>
                <Button onClick={handleSendMessage} disabled={createMessageMutation.isPending}>
                  <Send className="h-4 w-4 mr-2" />
                  Envoyer
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Dialog open={showNewDemandeDialog} onOpenChange={setShowNewDemandeDialog}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <FileText className="h-4 w-4 mr-2" />
                Demander un document
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Demande de document</DialogTitle>
                <DialogDescription>
                  Demandez un document complémentaire à l'importateur
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>DUM concernée *</Label>
                  <Select value={selectedDumId} onValueChange={setSelectedDumId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner une DUM" />
                    </SelectTrigger>
                    <SelectContent>
                      {dums?.map(dum => (
                        <SelectItem key={dum.id} value={dum.id.toString()}>
                          {dum.numeroDUM} - {dum.importateurNom}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Organisme demandeur *</Label>
                  <Select 
                    value={newDemande.organismeId} 
                    onValueChange={(v) => setNewDemande({...newDemande, organismeId: v})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner un organisme" />
                    </SelectTrigger>
                    <SelectContent>
                      {organismes?.map(org => (
                        <SelectItem key={org.id} value={org.id.toString()}>
                          {org.code} - {org.nom}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Type de document *</Label>
                  <Select 
                    value={newDemande.typeDocument} 
                    onValueChange={(v) => setNewDemande({...newDemande, typeDocument: v as any})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(typeDocumentLabels).map(([value, label]) => (
                        <SelectItem key={value} value={value}>{label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Description *</Label>
                  <Textarea 
                    value={newDemande.description}
                    onChange={(e) => setNewDemande({...newDemande, description: e.target.value})}
                    placeholder="Décrivez le document demandé..."
                    rows={3}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Motif de la demande</Label>
                  <Input 
                    value={newDemande.motif}
                    onChange={(e) => setNewDemande({...newDemande, motif: e.target.value})}
                    placeholder="Pourquoi ce document est nécessaire"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowNewDemandeDialog(false)}>
                  Annuler
                </Button>
                <Button onClick={handleCreateDemande} disabled={createDemandeMutation.isPending}>
                  <Send className="h-4 w-4 mr-2" />
                  Envoyer la demande
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Messages non lus</p>
                <p className="text-2xl font-bold">{messagesNonLus || 0}</p>
              </div>
              <Mail className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total messages</p>
                <p className="text-2xl font-bold">{messages?.length || 0}</p>
              </div>
              <MessageSquare className="h-8 w-8 text-gray-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Demandes en attente</p>
                <p className="text-2xl font-bold">
                  {demandes?.filter(d => d.statut === "en_attente").length || 0}
                </p>
              </div>
              <Clock className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Documents validés</p>
                <p className="text-2xl font-bold">
                  {demandes?.filter(d => d.statut === "valide").length || 0}
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recherche */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher dans les messages..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button variant="outline" onClick={() => { refetchMessages(); refetchDemandes(); }}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Actualiser
        </Button>
      </div>

      {/* Onglets */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="messages">
            <MessageSquare className="h-4 w-4 mr-2" />
            Messages ({filteredMessages.length})
          </TabsTrigger>
          <TabsTrigger value="demandes">
            <FileText className="h-4 w-4 mr-2" />
            Demandes de documents ({filteredDemandes.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="messages" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Messages</CardTitle>
              <CardDescription>Historique des échanges avec les agences et importateurs</CardDescription>
            </CardHeader>
            <CardContent>
              {loadingMessages ? (
                <div className="text-center py-8 text-muted-foreground">Chargement...</div>
              ) : filteredMessages.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  Aucun message trouvé
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredMessages.map((message) => (
                    <div 
                      key={message.id} 
                      className={`p-4 border rounded-lg ${!message.lu ? 'bg-blue-50 border-blue-200' : 'bg-white'}`}
                      onClick={() => !message.lu && marquerLuMutation.mutate({ id: message.id })}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3">
                          {message.lu ? (
                            <MailOpen className="h-5 w-5 text-gray-400 mt-1" />
                          ) : (
                            <Mail className="h-5 w-5 text-blue-500 mt-1" />
                          )}
                          <div>
                            <div className="flex items-center gap-2">
                              {getTypeMessageIcon(message.typeMessage)}
                              <span className="font-medium">{message.sujet}</span>
                              {!message.lu && (
                                <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                                  Nouveau
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground mt-1">
                              {message.contenu.substring(0, 150)}
                              {message.contenu.length > 150 && "..."}
                            </p>
                            <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                              <span>DUM: {getDUMNumero(message.dumId)}</span>
                              <span>
                                {new Date(message.dateEnvoi).toLocaleDateString("fr-FR", {
                                  day: "2-digit",
                                  month: "2-digit",
                                  year: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </span>
                            </div>
                          </div>
                        </div>
                        <Badge variant="outline">
                          {message.expediteurType === "agent_cellule" ? "Cellule SCI" :
                           message.expediteurType === "controleur" ? "Contrôleur" :
                           message.expediteurType === "importateur" ? "Importateur" : message.expediteurType}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="demandes" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Demandes de documents</CardTitle>
              <CardDescription>Suivi des documents demandés aux importateurs</CardDescription>
            </CardHeader>
            <CardContent>
              {loadingDemandes ? (
                <div className="text-center py-8 text-muted-foreground">Chargement...</div>
              ) : filteredDemandes.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  Aucune demande de document
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredDemandes.map((demande) => (
                    <div key={demande.id} className="p-4 border rounded-lg">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <FileText className="h-5 w-5 text-blue-500" />
                            <span className="font-medium">
                              {typeDocumentLabels[demande.typeDocument] || demande.typeDocument}
                            </span>
                            <Badge className={getStatutBadgeClass(demande.statut)}>
                              {statutDemandeLabels[demande.statut] || demande.statut}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">
                            {demande.description}
                          </p>
                          {demande.motif && (
                            <p className="text-sm text-muted-foreground mt-1">
                              <strong>Motif:</strong> {demande.motif}
                            </p>
                          )}
                          <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                            <span>DUM: {getDUMNumero(demande.dumId)}</span>
                            <span>
                              Créé le {new Date(demande.createdAt).toLocaleDateString("fr-FR")}
                            </span>
                            {demande.dateEcheance && (
                              <span className="text-orange-600">
                                Échéance: {new Date(demande.dateEcheance).toLocaleDateString("fr-FR")}
                              </span>
                            )}
                          </div>
                        </div>
                        {demande.statut === "recu" && (
                          <div className="flex gap-2">
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => validerDemandeMutation.mutate({ id: demande.id })}
                            >
                              <CheckCircle className="h-4 w-4 mr-1" />
                              Valider
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              className="text-red-600"
                              onClick={() => rejeterDemandeMutation.mutate({ id: demande.id, motif: "Document non conforme" })}
                            >
                              <XCircle className="h-4 w-4 mr-1" />
                              Rejeter
                            </Button>
                          </div>
                        )}
                        {demande.documentUrl && (
                          <Button size="sm" variant="outline" asChild>
                            <a href={demande.documentUrl} target="_blank" rel="noopener noreferrer">
                              <Paperclip className="h-4 w-4 mr-1" />
                              Voir document
                            </a>
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
