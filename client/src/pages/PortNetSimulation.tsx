import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Upload, 
  Download, 
  CheckCircle, 
  XCircle, 
  Clock, 
  RefreshCw,
  Server,
  FileText,
  AlertCircle
} from "lucide-react";
// import { useToast } from "@/hooks/use-toast";

export default function PortNetSimulation() {
  // const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("reception");
  
  const { data: dums, refetch: refetchDums } = trpc.dums.list.useQuery();
  // const { data: stats } = trpc.dums.stats.useQuery();
  const stats = {
    total: dums?.length || 0,
    enAttente: dums?.filter(d => d.statut === "en_attente").length || 0,
  };

  // Simuler la réception d'une DUM depuis PortNet
  const simulateReception = () => {
    alert("Simulation: Une nouvelle DUM a été reçue depuis PortNet");
    refetchDums();
  };

  // Simuler la transmission d'un résultat vers PortNet
  const simulateTransmission = (dumId: number) => {
    alert(`Simulation: Résultat de la DUM ${dumId} transmis avec succès vers PortNet`);
  };

  const recentDums = dums?.slice(0, 5) || [];
  const conformeDums = dums?.filter(d => d.statut === "conforme") || [];
  const nonConformeDums = dums?.filter(d => d.statut === "non_conforme") || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Simulation PortNet</h1>
        <p className="text-muted-foreground mt-2">
          Interface de simulation pour l'intégration avec la plateforme PortNet
        </p>
      </div>

      {/* Statistiques de connexion */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Statut Connexion</p>
                <p className="text-2xl font-bold text-green-600">Actif</p>
              </div>
              <Server className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">DUM Reçues</p>
                <p className="text-2xl font-bold">{stats?.total || 0}</p>
              </div>
              <Download className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Résultats Transmis</p>
                <p className="text-2xl font-bold">{conformeDums.length + nonConformeDums.length}</p>
              </div>
              <Upload className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">En Attente</p>
                <p className="text-2xl font-bold">{stats?.enAttente || 0}</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Onglets */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="reception">Réception DUM</TabsTrigger>
          <TabsTrigger value="transmission">Transmission Résultats</TabsTrigger>
          <TabsTrigger value="logs">Logs Transactions</TabsTrigger>
        </TabsList>

        {/* Onglet Réception */}
        <TabsContent value="reception" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Simuler la Réception d'une DUM</CardTitle>
              <CardDescription>
                Simuler l'arrivée d'une nouvelle déclaration depuis la plateforme PortNet
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <Button onClick={simulateReception} className="flex items-center gap-2">
                  <Download className="h-4 w-4" />
                  Simuler Réception DUM
                </Button>
                <Button variant="outline" onClick={() => refetchDums()} className="flex items-center gap-2">
                  <RefreshCw className="h-4 w-4" />
                  Actualiser
                </Button>
              </div>

              <div className="border-t pt-4">
                <h3 className="font-semibold mb-3">DUM Récemment Reçues</h3>
                <div className="space-y-2">
                  {recentDums.map((dum) => (
                    <div key={dum.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">{dum.numeroDUM}</p>
                        <p className="text-sm text-muted-foreground">{dum.importateurNom}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={dum.statut === "en_attente" ? "secondary" : "default"}>
                          {dum.statut.replace(/_/g, " ")}
                        </Badge>
                        <span className="text-sm text-muted-foreground">
                          {new Date(dum.dateReception).toLocaleDateString("fr-FR")}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Protocoles de Communication</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <FileText className="h-5 w-5 text-blue-600" />
                    <h4 className="font-semibold">REST API</h4>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Endpoint: /api/portnet/receive
                  </p>
                  <Badge variant="secondary" className="mt-2">Actif</Badge>
                </div>

                <div className="p-4 border rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <FileText className="h-5 w-5 text-green-600" />
                    <h4 className="font-semibold">SOAP</h4>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    WSDL: /api/portnet/soap?wsdl
                  </p>
                  <Badge variant="secondary" className="mt-2">Actif</Badge>
                </div>

                <div className="p-4 border rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <FileText className="h-5 w-5 text-purple-600" />
                    <h4 className="font-semibold">EDI</h4>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Format: EDIFACT CUSCAR
                  </p>
                  <Badge variant="secondary" className="mt-2">Actif</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Onglet Transmission */}
        <TabsContent value="transmission" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Transmission des Résultats</CardTitle>
              <CardDescription>
                Transmettre les résultats de contrôle vers PortNet
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    DUM Conformes ({conformeDums.length})
                  </h3>
                  <div className="space-y-2">
                    {conformeDums.slice(0, 3).map((dum) => (
                      <div key={dum.id} className="flex items-center justify-between p-3 border rounded-lg bg-green-50">
                        <div>
                          <p className="font-medium">{dum.numeroDUM}</p>
                          <p className="text-sm text-muted-foreground">{dum.descriptionMarchandise}</p>
                        </div>
                        <Button
                          size="sm"
                          onClick={() => simulateTransmission(dum.id)}
                          className="flex items-center gap-2"
                        >
                          <Upload className="h-4 w-4" />
                          Transmettre
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <XCircle className="h-5 w-5 text-red-600" />
                    DUM Non Conformes ({nonConformeDums.length})
                  </h3>
                  <div className="space-y-2">
                    {nonConformeDums.slice(0, 3).map((dum) => (
                      <div key={dum.id} className="flex items-center justify-between p-3 border rounded-lg bg-red-50">
                        <div>
                          <p className="font-medium">{dum.numeroDUM}</p>
                          <p className="text-sm text-muted-foreground">{dum.descriptionMarchandise}</p>
                        </div>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => simulateTransmission(dum.id)}
                          className="flex items-center gap-2"
                        >
                          <Upload className="h-4 w-4" />
                          Transmettre
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Onglet Logs */}
        <TabsContent value="logs" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Logs des Transactions</CardTitle>
              <CardDescription>
                Historique des échanges avec PortNet
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {[
                  { type: "success", message: "DUM-2025-000132 reçue avec succès", time: "Il y a 5 min" },
                  { type: "success", message: "Résultat DUM-2025-000131 transmis", time: "Il y a 12 min" },
                  { type: "warning", message: "Délai de réponse élevé (2.3s)", time: "Il y a 18 min" },
                  { type: "success", message: "DUM-2025-000130 reçue avec succès", time: "Il y a 25 min" },
                  { type: "error", message: "Erreur de connexion (retry réussi)", time: "Il y a 32 min" },
                  { type: "success", message: "Résultat DUM-2025-000129 transmis", time: "Il y a 45 min" },
                ].map((log, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 border rounded-lg">
                    {log.type === "success" && <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />}
                    {log.type === "error" && <XCircle className="h-5 w-5 text-red-600 mt-0.5" />}
                    {log.type === "warning" && <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />}
                    <div className="flex-1">
                      <p className="text-sm">{log.message}</p>
                      <p className="text-xs text-muted-foreground">{log.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
