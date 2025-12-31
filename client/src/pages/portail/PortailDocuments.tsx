import React, { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Download, 
  FileText, 
  Search, 
  Clock, 
  CheckCircle, 
  Calendar,
  File,
  FileCheck
} from "lucide-react";
import ImportateurLayout from "@/components/ImportateurLayout";
import { toast } from "sonner";

export default function PortailDocuments() {
  const [searchTerm, setSearchTerm] = useState("");
  const { data: dums, isLoading } = trpc.dums.list.useQuery({});

  // Filtrer les DUM conformes (qui ont des documents disponibles)
  const dumsWithDocuments = dums?.filter(dum => 
    dum.statut === 'conforme' || dum.statut === 'enlevement_conditionne'
  ) || [];

  const filteredDums = dumsWithDocuments.filter(dum =>
    searchTerm === "" ||
    dum.numeroDUM.toLowerCase().includes(searchTerm.toLowerCase()) ||
    dum.descriptionMarchandise.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDownload = (dumId: number, docType: string) => {
    toast.success("Téléchargement en cours", {
      description: `Le ${docType} sera téléchargé dans quelques instants.`
    });
    setTimeout(() => {
      toast.success("Téléchargement terminé", {
        description: `Le ${docType} a été téléchargé avec succès.`
      });
    }, 2000);
  };

  return (
    <ImportateurLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold">Mes documents</h1>
          <p className="text-muted-foreground">
            Téléchargez vos certificats de conformité et rapports de contrôle
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4">
          <Card>
            <CardContent className="p-4 flex items-center gap-4">
              <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center">
                <FileCheck className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{dumsWithDocuments.length}</p>
                <p className="text-sm text-muted-foreground">Documents disponibles</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-4">
              <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Download className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{dumsWithDocuments.length * 2}</p>
                <p className="text-sm text-muted-foreground">Téléchargements possibles</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recherche */}
        <Card>
          <CardContent className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher par numéro DUM ou marchandise..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardContent>
        </Card>

        {/* Liste des documents */}
        <Card>
          <CardHeader>
            <CardTitle>Documents disponibles</CardTitle>
            <CardDescription>
              {filteredDums.length} déclaration(s) avec documents téléchargeables
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-12 text-muted-foreground">
                <Clock className="h-8 w-8 animate-spin mx-auto mb-4" />
                <p>Chargement...</p>
              </div>
            ) : filteredDums.length > 0 ? (
              <div className="space-y-4">
                {filteredDums.map((dum) => (
                  <div key={dum.id} className="border rounded-lg p-4">
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold">{dum.numeroDUM}</h3>
                          <Badge className="bg-green-100 text-green-700">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Conforme
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">
                          {dum.descriptionMarchandise}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Calendar className="h-3 w-3" />
                          {new Date(dum.dateReception).toLocaleDateString('fr-FR')}
                        </div>
                      </div>
                      <div className="flex flex-col gap-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleDownload(dum.id, "certificat de conformité")}
                        >
                          <Download className="h-4 w-4 mr-2" />
                          Certificat de conformité
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleDownload(dum.id, "rapport de contrôle")}
                        >
                          <Download className="h-4 w-4 mr-2" />
                          Rapport de contrôle
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : dumsWithDocuments.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="font-medium">Aucun document disponible</p>
                <p className="text-sm mt-1">
                  Les documents seront disponibles une fois vos déclarations validées conformes
                </p>
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <Search className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="font-medium">Aucun résultat</p>
                <p className="text-sm mt-1">Essayez de modifier votre recherche</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Info */}
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <h4 className="font-medium text-blue-900 mb-2">À propos des documents</h4>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• Le <strong>certificat de conformité</strong> atteste que votre marchandise est conforme aux normes</li>
              <li>• Le <strong>rapport de contrôle</strong> détaille les vérifications effectuées</li>
              <li>• Ces documents sont disponibles uniquement pour les DUM validées conformes</li>
              <li>• Conservez ces documents pour vos démarches administratives</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </ImportateurLayout>
  );
}
