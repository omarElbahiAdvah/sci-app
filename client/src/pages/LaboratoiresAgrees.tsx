import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { 
  FlaskConical, 
  Plus, 
  Search, 
  MapPin, 
  Phone, 
  Mail, 
  Clock, 
  Star,
  Activity,
  CheckCircle2,
  AlertCircle,
  Building2,
  Calendar,
  DollarSign,
  TrendingUp,
  Filter
} from "lucide-react";

export default function LaboratoiresAgrees() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterSpecialite, setFilterSpecialite] = useState("all");
  const [filterRegion, setFilterRegion] = useState("all");
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [showAffectationDialog, setShowAffectationDialog] = useState(false);
  const [selectedLabo, setSelectedLabo] = useState<any>(null);
  const [, setLocation] = useLocation();
  
  // Pour l'affectation d'échantillon
  const [affectationData, setAffectationData] = useState({
    dumId: "",
    typeAnalyse: "",
    urgence: false,
    observations: ""
  });
  
  const { data: dumsEnAttente } = trpc.dums.list.useQuery({ statut: "controle_analyse" });
  const { data: affectations, refetch: refetchAffectations } = trpc.laboratoires.getAffectations.useQuery();
  
  const affecterEchantillon = trpc.laboratoires.affecterEchantillon.useMutation({
    onSuccess: () => {
      toast.success("Échantillon affecté avec succès");
      setShowAffectationDialog(false);
      setAffectationData({ dumId: "", typeAnalyse: "", urgence: false, observations: "" });
      refetch();
      refetchAffectations();
    },
    onError: (error: any) => {
      toast.error("Erreur: " + error.message);
    }
  });
  
  const { data: laboratoires, isLoading, refetch } = trpc.laboratoires.list.useQuery();
  const { data: stats } = trpc.laboratoires.stats.useQuery();
  const addLaboratoire = trpc.laboratoires.create.useMutation({
    onSuccess: () => {
      toast.success("Laboratoire ajouté avec succès");
      setShowAddDialog(false);
      refetch();
    },
    onError: (error) => {
      toast.error("Erreur: " + error.message);
    }
  });

  const [newLabo, setNewLabo] = useState({
    code: "",
    nom: "",
    adresse: "",
    ville: "",
    region: "",
    telephone: "",
    email: "",
    numeroAgrement: "",
    dateAgrement: "",
    specialites: [] as string[],
    capaciteJournaliere: 50,
    delaiMoyenJours: 5,
    tarifBase: 500
  });

  const specialites = [
    "Microbiologie",
    "Chimie analytique",
    "Toxicologie",
    "Parasitologie",
    "Virologie",
    "Résidus pesticides",
    "Métaux lourds",
    "OGM",
    "Radioactivité",
    "Analyses physico-chimiques"
  ];

  const regions = [
    "Casablanca-Settat",
    "Rabat-Salé-Kénitra",
    "Tanger-Tétouan-Al Hoceïma",
    "Fès-Meknès",
    "Marrakech-Safi",
    "Oriental",
    "Souss-Massa",
    "Drâa-Tafilalet",
    "Béni Mellal-Khénifra",
    "Laâyoune-Sakia El Hamra",
    "Dakhla-Oued Ed-Dahab",
    "Guelmim-Oued Noun"
  ];

  const filteredLaboratoires = laboratoires?.filter(labo => {
    const matchSearch = labo.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
                       labo.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                       labo.ville?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchSpecialite = filterSpecialite === "all" || 
                           (labo.specialites as string[])?.includes(filterSpecialite);
    const matchRegion = filterRegion === "all" || labo.region === filterRegion;
    return matchSearch && matchSpecialite && matchRegion;
  });

  const handleAddLabo = () => {
    addLaboratoire.mutate({
      ...newLabo,
      dateAgrement: newLabo.dateAgrement || new Date().toISOString().split('T')[0]
    });
  };

  const getDisponibiliteColor = (disponible: boolean, charge: number, capacite: number) => {
    if (!disponible) return "bg-red-500";
    const ratio = charge / capacite;
    if (ratio < 0.5) return "bg-green-500";
    if (ratio < 0.8) return "bg-yellow-500";
    return "bg-orange-500";
  };

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <FlaskConical className="h-7 w-7 text-green-600" />
            Laboratoires Agréés
          </h1>
          <p className="text-gray-600 mt-1">
            Référentiel des laboratoires d'analyse pour les contrôles à l'importation
          </p>
        </div>
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogTrigger asChild>
            <Button className="bg-green-600 hover:bg-green-700">
              <Plus className="h-4 w-4 mr-2" />
              Ajouter un laboratoire
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Nouveau Laboratoire Agréé</DialogTitle>
              <DialogDescription>
                Enregistrez un nouveau laboratoire dans le référentiel
              </DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-4 py-4">
              <div className="space-y-2">
                <Label>Code</Label>
                <Input 
                  placeholder="LAB-001"
                  value={newLabo.code}
                  onChange={(e) => setNewLabo({...newLabo, code: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label>Nom du laboratoire</Label>
                <Input 
                  placeholder="Laboratoire National..."
                  value={newLabo.nom}
                  onChange={(e) => setNewLabo({...newLabo, nom: e.target.value})}
                />
              </div>
              <div className="col-span-2 space-y-2">
                <Label>Adresse</Label>
                <Textarea 
                  placeholder="Adresse complète"
                  value={newLabo.adresse}
                  onChange={(e) => setNewLabo({...newLabo, adresse: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label>Ville</Label>
                <Input 
                  placeholder="Casablanca"
                  value={newLabo.ville}
                  onChange={(e) => setNewLabo({...newLabo, ville: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label>Région</Label>
                <Select value={newLabo.region} onValueChange={(v) => setNewLabo({...newLabo, region: v})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner une région" />
                  </SelectTrigger>
                  <SelectContent>
                    {regions.map(r => (
                      <SelectItem key={r} value={r}>{r}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Téléphone</Label>
                <Input 
                  placeholder="+212 5XX XX XX XX"
                  value={newLabo.telephone}
                  onChange={(e) => setNewLabo({...newLabo, telephone: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input 
                  type="email"
                  placeholder="contact@labo.ma"
                  value={newLabo.email}
                  onChange={(e) => setNewLabo({...newLabo, email: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label>N° Agrément</Label>
                <Input 
                  placeholder="AGR-2024-XXX"
                  value={newLabo.numeroAgrement}
                  onChange={(e) => setNewLabo({...newLabo, numeroAgrement: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label>Date d'agrément</Label>
                <Input 
                  type="date"
                  value={newLabo.dateAgrement}
                  onChange={(e) => setNewLabo({...newLabo, dateAgrement: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label>Capacité journalière</Label>
                <Input 
                  type="number"
                  value={newLabo.capaciteJournaliere}
                  onChange={(e) => setNewLabo({...newLabo, capaciteJournaliere: parseInt(e.target.value)})}
                />
              </div>
              <div className="space-y-2">
                <Label>Délai moyen (jours)</Label>
                <Input 
                  type="number"
                  value={newLabo.delaiMoyenJours}
                  onChange={(e) => setNewLabo({...newLabo, delaiMoyenJours: parseInt(e.target.value)})}
                />
              </div>
              <div className="space-y-2">
                <Label>Tarif de base (MAD)</Label>
                <Input 
                  type="number"
                  value={newLabo.tarifBase}
                  onChange={(e) => setNewLabo({...newLabo, tarifBase: parseInt(e.target.value)})}
                />
              </div>
              <div className="col-span-2 space-y-2">
                <Label>Spécialités</Label>
                <div className="flex flex-wrap gap-2">
                  {specialites.map(spec => (
                    <Badge 
                      key={spec}
                      variant={newLabo.specialites.includes(spec) ? "default" : "outline"}
                      className="cursor-pointer"
                      onClick={() => {
                        if (newLabo.specialites.includes(spec)) {
                          setNewLabo({...newLabo, specialites: newLabo.specialites.filter(s => s !== spec)});
                        } else {
                          setNewLabo({...newLabo, specialites: [...newLabo.specialites, spec]});
                        }
                      }}
                    >
                      {spec}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowAddDialog(false)}>Annuler</Button>
              <Button onClick={handleAddLabo} disabled={addLaboratoire.isPending}>
                {addLaboratoire.isPending ? "Enregistrement..." : "Enregistrer"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Laboratoires actifs</p>
                <p className="text-2xl font-bold">{stats?.totalActifs || 0}</p>
              </div>
              <Building2 className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Analyses ce mois</p>
                <p className="text-2xl font-bold">{stats?.analysesMois || 0}</p>
              </div>
              <Activity className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Délai moyen</p>
                <p className="text-2xl font-bold">{stats?.delaiMoyen || 0} j</p>
              </div>
              <Clock className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Taux conformité</p>
                <p className="text-2xl font-bold">{stats?.tauxConformite || 95}%</p>
              </div>
              <TrendingUp className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filtres */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[200px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Rechercher par nom, code ou ville..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={filterSpecialite} onValueChange={setFilterSpecialite}>
              <SelectTrigger className="w-[200px]">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Spécialité" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes les spécialités</SelectItem>
                {specialites.map(spec => (
                  <SelectItem key={spec} value={spec}>{spec}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterRegion} onValueChange={setFilterRegion}>
              <SelectTrigger className="w-[200px]">
                <MapPin className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Région" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes les régions</SelectItem>
                {regions.map(r => (
                  <SelectItem key={r} value={r}>{r}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Liste des laboratoires */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {isLoading ? (
          <div className="col-span-2 text-center py-12 text-gray-500">
            Chargement des laboratoires...
          </div>
        ) : filteredLaboratoires?.length === 0 ? (
          <div className="col-span-2 text-center py-12 text-gray-500">
            Aucun laboratoire trouvé
          </div>
        ) : (
          filteredLaboratoires?.map(labo => (
            <Card key={labo.id} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <FlaskConical className="h-5 w-5 text-green-600" />
                      {labo.nom}
                    </CardTitle>
                    <CardDescription className="flex items-center gap-2 mt-1">
                      <Badge variant="outline">{labo.code}</Badge>
                      <span className="text-gray-400">|</span>
                      <span>{labo.ville}</span>
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${getDisponibiliteColor(labo.disponible, labo.chargeActuelle || 0, labo.capaciteJournaliere || 50)}`} />
                    <span className="text-sm text-gray-500">
                      {labo.disponible ? "Disponible" : "Indisponible"}
                    </span>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Spécialités */}
                <div className="flex flex-wrap gap-1">
                  {(labo.specialites as string[])?.slice(0, 4).map(spec => (
                    <Badge key={spec} variant="secondary" className="text-xs">
                      {spec}
                    </Badge>
                  ))}
                  {(labo.specialites as string[])?.length > 4 && (
                    <Badge variant="secondary" className="text-xs">
                      +{(labo.specialites as string[]).length - 4}
                    </Badge>
                  )}
                </div>

                {/* Informations clés */}
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-gray-400" />
                    <span>{labo.delaiMoyenJours || 5}j délai</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-gray-400" />
                    <span>{labo.tarifBase || 500} MAD</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Star className="h-4 w-4 text-yellow-500" />
                    <span>{labo.noteQualite || 4.0}/5</span>
                  </div>
                </div>

                {/* Charge de travail */}
                <div className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Charge actuelle</span>
                    <span>{labo.chargeActuelle || 0}/{labo.capaciteJournaliere || 50}</span>
                  </div>
                  <Progress 
                    value={((labo.chargeActuelle || 0) / (labo.capaciteJournaliere || 50)) * 100} 
                    className="h-2"
                  />
                </div>

                {/* Contact */}
                <div className="flex items-center gap-4 text-sm text-gray-500 pt-2 border-t">
                  {labo.telephone && (
                    <div className="flex items-center gap-1">
                      <Phone className="h-3 w-3" />
                      <span>{labo.telephone}</span>
                    </div>
                  )}
                  {labo.email && (
                    <div className="flex items-center gap-1">
                      <Mail className="h-3 w-3" />
                      <span>{labo.email}</span>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex-1"
                    onClick={() => {
                      setSelectedLabo(labo);
                      setShowDetailDialog(true);
                    }}
                  >
                    Voir détails
                  </Button>
                  <Button 
                    size="sm" 
                    className="flex-1 bg-green-600 hover:bg-green-700"
                    onClick={() => {
                      setSelectedLabo(labo);
                      setShowAffectationDialog(true);
                    }}
                  >
                    Affecter échantillon
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Dialog Détails Laboratoire */}
      <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FlaskConical className="h-5 w-5 text-green-600" />
              {selectedLabo?.nom}
            </DialogTitle>
            <DialogDescription>
              Code: {selectedLabo?.code} | Agrément: {selectedLabo?.numeroAgrement}
            </DialogDescription>
          </DialogHeader>
          
          {selectedLabo && (
            <div className="space-y-6 py-4">
              {/* Informations générales */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h4 className="font-semibold flex items-center gap-2">
                    <MapPin className="h-4 w-4" /> Localisation
                  </h4>
                  <p className="text-sm text-gray-600">{selectedLabo.adresse}</p>
                  <p className="text-sm text-gray-600">{selectedLabo.ville}, {selectedLabo.region}</p>
                </div>
                <div className="space-y-2">
                  <h4 className="font-semibold flex items-center gap-2">
                    <Phone className="h-4 w-4" /> Contact
                  </h4>
                  <p className="text-sm text-gray-600">{selectedLabo.telephone}</p>
                  <p className="text-sm text-gray-600">{selectedLabo.email}</p>
                </div>
              </div>

              {/* Spécialités */}
              <div className="space-y-2">
                <h4 className="font-semibold">Spécialités</h4>
                <div className="flex flex-wrap gap-2">
                  {(selectedLabo.specialites as string[])?.map((spec: string) => (
                    <Badge key={spec} variant="secondary">{spec}</Badge>
                  ))}
                </div>
              </div>

              {/* Performance */}
              <div className="grid grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-green-600">{selectedLabo.noteQualite || 4.0}/5</div>
                    <div className="text-sm text-gray-500">Note qualité</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-blue-600">{selectedLabo.tauxConformite || 95}%</div>
                    <div className="text-sm text-gray-500">Taux conformité</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-orange-600">{selectedLabo.delaiMoyenJours || 5}j</div>
                    <div className="text-sm text-gray-500">Délai moyen</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-purple-600">{selectedLabo.nombreAnalysesMois || 0}</div>
                    <div className="text-sm text-gray-500">Analyses/mois</div>
                  </CardContent>
                </Card>
              </div>

              {/* Charge de travail */}
              <div className="space-y-2">
                <h4 className="font-semibold">Charge de travail actuelle</h4>
                <div className="flex items-center gap-4">
                  <Progress 
                    value={((selectedLabo.chargeActuelle || 0) / (selectedLabo.capaciteJournaliere || 50)) * 100} 
                    className="flex-1 h-3"
                  />
                  <span className="text-sm font-medium">
                    {selectedLabo.chargeActuelle || 0} / {selectedLabo.capaciteJournaliere || 50} échantillons
                  </span>
                </div>
              </div>

              {/* Tarification */}
              <div className="space-y-2">
                <h4 className="font-semibold flex items-center gap-2">
                  <DollarSign className="h-4 w-4" /> Tarification
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="text-lg font-bold">{selectedLabo.tarifBase || 500} MAD</div>
                    <div className="text-sm text-gray-500">Tarif de base</div>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="text-lg font-bold">{selectedLabo.tarifUrgence || (selectedLabo.tarifBase || 500) * 1.5} MAD</div>
                    <div className="text-sm text-gray-500">Tarif urgence</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDetailDialog(false)}>Fermer</Button>
            <Button 
              className="bg-green-600 hover:bg-green-700"
              onClick={() => {
                setShowDetailDialog(false);
                setShowAffectationDialog(true);
              }}
            >
              Affecter un échantillon
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog Affectation Échantillon */}
      <Dialog open={showAffectationDialog} onOpenChange={setShowAffectationDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Affecter un échantillon</DialogTitle>
            <DialogDescription>
              Laboratoire: {selectedLabo?.nom}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>DUM concernée</Label>
              <Select 
                value={affectationData.dumId} 
                onValueChange={(v) => setAffectationData({...affectationData, dumId: v})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner une DUM" />
                </SelectTrigger>
                <SelectContent>
                  {dumsEnAttente?.map((dum: any) => (
                    <SelectItem key={dum.id} value={String(dum.id)}>
                      {dum.numeroDUM} - {dum.importateurNom}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Type d'analyse</Label>
              <Select 
                value={affectationData.typeAnalyse} 
                onValueChange={(v) => setAffectationData({...affectationData, typeAnalyse: v})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner le type d'analyse" />
                </SelectTrigger>
                <SelectContent>
                  {(selectedLabo?.specialites as string[])?.map((spec: string) => (
                    <SelectItem key={spec} value={spec}>{spec}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2">
              <input 
                type="checkbox" 
                id="urgence"
                checked={affectationData.urgence}
                onChange={(e) => setAffectationData({...affectationData, urgence: e.target.checked})}
                className="h-4 w-4"
              />
              <Label htmlFor="urgence">Analyse urgente (délai réduit)</Label>
            </div>

            <div className="space-y-2">
              <Label>Observations</Label>
              <Textarea 
                placeholder="Instructions spécifiques pour le laboratoire..."
                value={affectationData.observations}
                onChange={(e) => setAffectationData({...affectationData, observations: e.target.value})}
              />
            </div>

            {selectedLabo && (
              <div className="p-3 bg-blue-50 rounded-lg text-sm">
                <div className="font-medium text-blue-800">Estimation</div>
                <div className="text-blue-600">
                  Délai: {affectationData.urgence ? selectedLabo.delaiUrgenceJours || 2 : selectedLabo.delaiMoyenJours || 5} jours
                </div>
                <div className="text-blue-600">
                  Coût: {affectationData.urgence ? (selectedLabo.tarifUrgence || (selectedLabo.tarifBase || 500) * 1.5) : (selectedLabo.tarifBase || 500)} MAD
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAffectationDialog(false)}>Annuler</Button>
            <Button 
              className="bg-green-600 hover:bg-green-700"
              onClick={() => {
                if (!affectationData.dumId || !affectationData.typeAnalyse) {
                  toast.error("Veuillez sélectionner une DUM et un type d'analyse");
                  return;
                }
                affecterEchantillon.mutate({
                  dumId: parseInt(affectationData.dumId),
                  laboratoireId: selectedLabo?.id,
                  typeAnalyse: affectationData.typeAnalyse,
                  urgence: affectationData.urgence,
                });
              }}
              disabled={affecterEchantillon.isPending}
            >
              {affecterEchantillon.isPending ? "Affectation..." : "Affecter"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
