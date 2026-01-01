import React, { useState, useRef, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import {
  validateICE,
  validateCodeSH,
  validatePoidsValeur,
  validateCodePays,
  validateIncoterm,
  validateDates,
  getSHCategory,
  getCountryName,
  formatICE,
  formatCodeSH,
  getCountriesList,
  getIncotermsList,
  ValidationError as MetierValidationError,
  ValidationWarning
} from "@shared/validation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { 
  FileText, Upload, Plus, CheckCircle2, AlertCircle, Download, 
  RefreshCw, Eye, Send, Trash2, FileSpreadsheet, Globe, Clock,
  Building2, Package, MapPin, DollarSign, Scale, Ship, Plane,
  Truck, AlertTriangle, Info, X, Check, ChevronRight
} from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { CodeSHAutocomplete, PaysAutocomplete } from "@/components/ui/autocomplete";

// Types pour le formulaire
interface DUMFormData {
  // Informations générales
  numeroDum: string;
  dateDepot: string;
  bureauDouane: string;
  regimeDouanier: string;
  typeDeclaration: string;
  
  // Importateur
  importateur: string;
  ice: string;
  adresseImportateur: string;
  villeImportateur: string;
  telephoneImportateur: string;
  emailImportateur: string;
  
  // Transitaire/Déclarant
  transitaire: string;
  iceTransitaire: string;
  numeroAgrement: string;
  
  // Fournisseur/Exportateur
  fournisseur: string;
  paysFournisseur: string;
  adresseFournisseur: string;
  
  // Marchandise
  marchandise: string;
  codeSh: string;
  paysOrigine: string;
  marque: string;
  modele: string;
  numeroSerie: string;
  
  // Quantités
  poids: string;
  poidsNet: string;
  unite: string;
  nombreColis: string;
  typeColis: string;
  
  // Valeur
  valeurFob: string;
  valeurFret: string;
  valeurAssurance: string;
  valeurDouaniere: string;
  devise: string;
  tauxChange: string;
  incoterm: string;
  
  // Transport
  modeTransport: string;
  paysProvenance: string;
  portEmbarquement: string;
  portDebarquement: string;
  numeroConnaissement: string;
  dateConnaissement: string;
  nomNavire: string;
  numeroVol: string;
  
  // Stockage
  lieuStockage: string;
  adresseStockage: string;
  
  // Documents
  documents: string[];
  
  // Observations
  observations: string;
}

// Valeurs initiales du formulaire
const initialFormData: DUMFormData = {
  numeroDum: "",
  dateDepot: new Date().toISOString().split('T')[0],
  bureauDouane: "",
  regimeDouanier: "mise_consommation",
  typeDeclaration: "import",
  
  importateur: "",
  ice: "",
  adresseImportateur: "",
  villeImportateur: "",
  telephoneImportateur: "",
  emailImportateur: "",
  
  transitaire: "",
  iceTransitaire: "",
  numeroAgrement: "",
  
  fournisseur: "",
  paysFournisseur: "",
  adresseFournisseur: "",
  
  marchandise: "",
  codeSh: "",
  paysOrigine: "",
  marque: "",
  modele: "",
  numeroSerie: "",
  
  poids: "",
  poidsNet: "",
  unite: "kg",
  nombreColis: "",
  typeColis: "carton",
  
  valeurFob: "",
  valeurFret: "",
  valeurAssurance: "",
  valeurDouaniere: "",
  devise: "USD",
  tauxChange: "10.5",
  incoterm: "FOB",
  
  modeTransport: "maritime",
  paysProvenance: "",
  portEmbarquement: "",
  portDebarquement: "",
  numeroConnaissement: "",
  dateConnaissement: "",
  nomNavire: "",
  numeroVol: "",
  
  lieuStockage: "",
  adresseStockage: "",
  
  documents: [],
  
  observations: "",
};

// Liste des bureaux de douane
const bureauxDouane = [
  "Casablanca Port",
  "Casablanca Aéroport",
  "Tanger Med",
  "Tanger Ville",
  "Agadir",
  "Marrakech",
  "Fès",
  "Oujda",
  "Nador",
  "Laâyoune",
  "Dakhla",
];

// Liste des régimes douaniers
const regimesDouaniers = [
  { value: "mise_consommation", label: "Mise à la consommation" },
  { value: "admission_temporaire", label: "Admission temporaire" },
  { value: "transit", label: "Transit" },
  { value: "entrepot", label: "Entrepôt" },
  { value: "perfectionnement_actif", label: "Perfectionnement actif" },
  { value: "perfectionnement_passif", label: "Perfectionnement passif" },
  { value: "zone_franche", label: "Zone franche" },
];

// Liste des incoterms
const incoterms = ["EXW", "FCA", "FAS", "FOB", "CFR", "CIF", "CPT", "CIP", "DAP", "DPU", "DDP"];

// Liste des devises
const devises = [
  { value: "USD", label: "Dollar US (USD)" },
  { value: "EUR", label: "Euro (EUR)" },
  { value: "GBP", label: "Livre Sterling (GBP)" },
  { value: "CNY", label: "Yuan Chinois (CNY)" },
  { value: "JPY", label: "Yen Japonais (JPY)" },
  { value: "MAD", label: "Dirham Marocain (MAD)" },
];

// Liste des modes de transport
const modesTransport = [
  { value: "maritime", label: "Maritime", icon: Ship },
  { value: "aerien", label: "Aérien", icon: Plane },
  { value: "routier", label: "Routier", icon: Truck },
  { value: "ferroviaire", label: "Ferroviaire", icon: Truck },
];

// Liste des types de colis
const typesColis = [
  { value: "carton", label: "Carton" },
  { value: "palette", label: "Palette" },
  { value: "conteneur", label: "Conteneur" },
  { value: "vrac", label: "Vrac" },
  { value: "sac", label: "Sac" },
  { value: "fut", label: "Fût" },
  { value: "caisse", label: "Caisse" },
];

// Types pour la validation
interface ValidationError {
  field: string;
  message: string;
  suggestion?: string;
  code?: string;
}

interface ValidationWarningLocal {
  field: string;
  message: string;
  code?: string;
}

interface ValidationResult {
  errors: ValidationError[];
  warnings: ValidationWarningLocal[];
}

// Fonction de validation complète utilisant le module de validation métier
function validateForm(data: DUMFormData): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: ValidationWarningLocal[] = [];
  
  // ========== CHAMPS OBLIGATOIRES ==========
  if (!data.numeroDum) {
    errors.push({ 
      field: "numeroDum", 
      message: "Le numéro DUM est obligatoire",
      suggestion: "Format attendu: DUM-AAAA-NNNNNN (ex: DUM-2026-000001)",
      code: "NUMERO_DUM_REQUIRED"
    });
  } else if (!/^DUM-\d{4}-\d{6}$/.test(data.numeroDum)) {
    warnings.push({
      field: "numeroDum",
      message: "Le format du numéro DUM est inhabituel. Format recommandé: DUM-AAAA-NNNNNN",
      code: "NUMERO_DUM_FORMAT"
    });
  }
  
  if (!data.bureauDouane) {
    errors.push({ 
      field: "bureauDouane", 
      message: "Le bureau de douane est obligatoire",
      suggestion: "Sélectionnez le bureau de douane de déclaration",
      code: "BUREAU_REQUIRED"
    });
  }
  
  if (!data.importateur) {
    errors.push({ 
      field: "importateur", 
      message: "Le nom de l'importateur est obligatoire",
      suggestion: "Saisissez la raison sociale complète de l'importateur",
      code: "IMPORTATEUR_REQUIRED"
    });
  }
  
  if (!data.marchandise) {
    errors.push({ 
      field: "marchandise", 
      message: "La description de la marchandise est obligatoire",
      suggestion: "Décrivez précisément la nature et les caractéristiques de la marchandise",
      code: "MARCHANDISE_REQUIRED"
    });
  }
  
  if (!data.lieuStockage) {
    errors.push({ 
      field: "lieuStockage", 
      message: "Le lieu de stockage est obligatoire",
      suggestion: "Indiquez l'entrepôt ou le lieu où la marchandise sera stockée",
      code: "LIEU_STOCKAGE_REQUIRED"
    });
  }
  
  // ========== VALIDATION ICE (Module métier) ==========
  if (!data.ice) {
    errors.push({ 
      field: "ice", 
      message: "L'ICE est obligatoire pour toute déclaration d'importation",
      suggestion: "Veuillez saisir l'Identifiant Commun de l'Entreprise (15 chiffres)",
      code: "ICE_REQUIRED"
    });
  } else {
    const iceResult = validateICE(data.ice);
    iceResult.errors.forEach(err => {
      errors.push({
        field: "ice",
        message: err.message,
        suggestion: err.suggestion,
        code: err.code
      });
    });
    iceResult.warnings.forEach(warn => {
      warnings.push({
        field: "ice",
        message: warn.message,
        code: warn.code
      });
    });
  }
  
  // ========== VALIDATION CODE SH (Module métier) ==========
  if (!data.codeSh) {
    errors.push({ 
      field: "codeSh", 
      message: "Le code SH est obligatoire pour identifier la marchandise",
      suggestion: "Consultez la nomenclature douanière pour trouver le code approprié",
      code: "SH_REQUIRED"
    });
  } else {
    const shResult = validateCodeSH(data.codeSh);
    shResult.errors.forEach(err => {
      errors.push({
        field: "codeSh",
        message: err.message,
        suggestion: err.suggestion,
        code: err.code
      });
    });
    shResult.warnings.forEach(warn => {
      // Filtrer l'info de catégorie (pas un warning réel)
      if (warn.code !== 'SH_CATEGORY_INFO') {
        warnings.push({
          field: "codeSh",
          message: warn.message,
          code: warn.code
        });
      }
    });
  }
  
  // ========== VALIDATION PAYS D'ORIGINE (Module métier) ==========
  if (!data.paysOrigine) {
    errors.push({ 
      field: "paysOrigine", 
      message: "Le pays d'origine est obligatoire",
      suggestion: "Sélectionnez le pays d'origine de la marchandise (code ISO 2 lettres)",
      code: "PAYS_REQUIRED"
    });
  } else {
    const paysResult = validateCodePays(data.paysOrigine);
    paysResult.errors.forEach(err => {
      errors.push({
        field: "paysOrigine",
        message: err.message,
        suggestion: err.suggestion,
        code: err.code
      });
    });
    paysResult.warnings.forEach(warn => {
      warnings.push({
        field: "paysOrigine",
        message: warn.message,
        code: warn.code
      });
    });
  }
  
  // ========== VALIDATION POIDS/VALEUR (Module métier) ==========
  const poidsBrut = parseFloat(data.poids) || 0;
  const poidsNet = parseFloat(data.poidsNet) || poidsBrut;
  const valeurFOB = parseFloat(data.valeurFob) || parseFloat(data.valeurDouaniere) || 0;
  
  if (!data.poids) {
    errors.push({ 
      field: "poids", 
      message: "Le poids brut est obligatoire",
      suggestion: "Indiquez le poids total de la marchandise avec emballage en kg",
      code: "POIDS_REQUIRED"
    });
  } else if (poidsBrut <= 0) {
    errors.push({ 
      field: "poids", 
      message: "Le poids brut doit être supérieur à 0",
      suggestion: "Vérifiez le poids total de la marchandise avec emballage",
      code: "POIDS_INVALID"
    });
  }
  
  if (!data.valeurDouaniere) {
    errors.push({ 
      field: "valeurDouaniere", 
      message: "La valeur douanière est obligatoire",
      suggestion: "Calculez la valeur douanière: FOB + Fret + Assurance",
      code: "VALEUR_REQUIRED"
    });
  } else if (parseFloat(data.valeurDouaniere) <= 0) {
    errors.push({ 
      field: "valeurDouaniere", 
      message: "La valeur douanière doit être supérieure à 0",
      suggestion: "Indiquez la valeur de la marchandise en devise",
      code: "VALEUR_INVALID"
    });
  }
  
  // Validation cohérence poids/valeur si les deux sont renseignés
  if (poidsBrut > 0 && valeurFOB > 0) {
    const poidsValeurResult = validatePoidsValeur(poidsBrut, poidsNet || poidsBrut, valeurFOB, data.codeSh);
    poidsValeurResult.errors.forEach(err => {
      errors.push({
        field: err.field === 'poidsBrut' ? 'poids' : err.field === 'poidsNet' ? 'poidsNet' : 'valeurDouaniere',
        message: err.message,
        suggestion: err.suggestion,
        code: err.code
      });
    });
    poidsValeurResult.warnings.forEach(warn => {
      warnings.push({
        field: warn.field === 'poidsBrut' ? 'poids' : warn.field === 'poidsNet' ? 'poidsNet' : 'valeurDouaniere',
        message: warn.message,
        code: warn.code
      });
    });
  }
  
  // ========== VALIDATION INCOTERM (Module métier) ==========
  if (data.incoterm) {
    const incotermResult = validateIncoterm(data.incoterm, data.modeTransport);
    incotermResult.errors.forEach(err => {
      errors.push({
        field: "incoterm",
        message: err.message,
        suggestion: err.suggestion,
        code: err.code
      });
    });
    incotermResult.warnings.forEach(warn => {
      warnings.push({
        field: "incoterm",
        message: warn.message,
        code: warn.code
      });
    });
  }
  
  // ========== VALIDATION DATES (Module métier) ==========
  if (data.dateConnaissement || data.dateDepot) {
    const datesResult = validateDates(
      data.dateConnaissement ? new Date(data.dateConnaissement) : undefined,
      undefined, // date arrivée non disponible dans le formulaire actuel
      data.dateDepot ? new Date(data.dateDepot) : undefined
    );
    datesResult.errors.forEach(err => {
      errors.push({
        field: err.field === 'dateEmbarquement' ? 'dateConnaissement' : 'dateDepot',
        message: err.message,
        suggestion: err.suggestion,
        code: err.code
      });
    });
    datesResult.warnings.forEach(warn => {
      warnings.push({
        field: warn.field === 'dateEmbarquement' ? 'dateConnaissement' : 'dateDepot',
        message: warn.message,
        code: warn.code
      });
    });
  }
  
  // ========== VALIDATION EMAIL ==========
  if (data.emailImportateur && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.emailImportateur)) {
    errors.push({ 
      field: "emailImportateur", 
      message: "L'adresse email n'est pas valide",
      suggestion: "Format attendu: exemple@domaine.com",
      code: "EMAIL_INVALID"
    });
  }
  
  // ========== VALIDATION TÉLÉPHONE ==========
  if (data.telephoneImportateur && !/^[+]?[\d\s-]{8,15}$/.test(data.telephoneImportateur)) {
    warnings.push({
      field: "telephoneImportateur",
      message: "Le format du numéro de téléphone semble inhabituel",
      code: "TELEPHONE_FORMAT"
    });
  }
  
  // ========== VALIDATION VALEUR DOUANIÈRE ==========
  const valeurFobNum = parseFloat(data.valeurFob) || 0;
  const valeurFretNum = parseFloat(data.valeurFret) || 0;
  const valeurAssuranceNum = parseFloat(data.valeurAssurance) || 0;
  const valeurDouaniereNum = parseFloat(data.valeurDouaniere) || 0;
  
  // Vérifier la cohérence: Valeur douanière = FOB + Fret + Assurance
  if (valeurFobNum > 0 && valeurDouaniereNum > 0) {
    const valeurCalculee = valeurFobNum + valeurFretNum + valeurAssuranceNum;
    const ecart = Math.abs(valeurDouaniereNum - valeurCalculee);
    const ecartPourcent = (ecart / valeurDouaniereNum) * 100;
    
    if (ecartPourcent > 5 && ecart > 100) {
      warnings.push({
        field: "valeurDouaniere",
        message: `La valeur douanière (${valeurDouaniereNum.toLocaleString()}) diffère de FOB+Fret+Assurance (${valeurCalculee.toLocaleString()}). Écart: ${ecartPourcent.toFixed(1)}%`,
        code: "VALEUR_INCOHERENCE"
      });
    }
  }
  
  // ========== VALIDATION NOMBRE DE COLIS ==========
  if (data.nombreColis) {
    const nbColis = parseInt(data.nombreColis);
    if (isNaN(nbColis) || nbColis <= 0) {
      errors.push({
        field: "nombreColis",
        message: "Le nombre de colis doit être un entier positif",
        suggestion: "Indiquez le nombre total de colis de l'expédition",
        code: "COLIS_INVALID"
      });
    } else if (nbColis > 10000) {
      warnings.push({
        field: "nombreColis",
        message: `Le nombre de colis (${nbColis}) est très élevé. Vérifiez cette information.`,
        code: "COLIS_ELEVE"
      });
    }
  }
  
  // ========== VALIDATION ICE TRANSITAIRE ==========
  if (data.iceTransitaire && data.iceTransitaire.length > 0) {
    const iceTransResult = validateICE(data.iceTransitaire);
    iceTransResult.errors.forEach(err => {
      errors.push({
        field: "iceTransitaire",
        message: `ICE Transitaire: ${err.message}`,
        suggestion: err.suggestion,
        code: err.code
      });
    });
  }
  
  return { errors, warnings };
}

// Interface pour l'import en masse
interface ImportRow {
  numeroDum: string;
  importateur: string;
  ice: string;
  marchandise: string;
  codeSh: string;
  paysOrigine: string;
  poids: string;
  valeurDouaniere: string;
  bureauDouane: string;
  lieuStockage: string;
  status: "pending" | "success" | "error";
  error?: string;
}

export default function ReceptionDUM() {
  const utils = trpc.useUtils();
  
  // États
  const [activeTab, setActiveTab] = useState("manuel");
  const [formData, setFormData] = useState<DUMFormData>(initialFormData);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [validationWarnings, setValidationWarnings] = useState<ValidationWarningLocal[]>([]);
  const [fieldErrors, setFieldErrors] = useState<Record<string, ValidationError | null>>({});
  const [touchedFields, setTouchedFields] = useState<Set<string>>(new Set());
  const [showPreview, setShowPreview] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [createdDum, setCreatedDum] = useState<any>(null);
  const [currentStep, setCurrentStep] = useState(1);
  
  // États pour l'import en masse
  const [importRows, setImportRows] = useState<ImportRow[]>([]);
  const [importProgress, setImportProgress] = useState(0);
  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // États pour PortNet
  const [portnetSearch, setPortnetSearch] = useState("");
  const [portnetResults, setPortnetResults] = useState<any[]>([]);
  const [isSearchingPortnet, setIsSearchingPortnet] = useState(false);
  
  // Récupérer les DUM récentes
  const { data: recentDums } = trpc.dums.list.useQuery();
  const recentReceptions = recentDums?.slice(0, 5) || [];
  
  // Mutation pour créer une DUM
  const createDumMutation = trpc.dums.create.useMutation({
    onSuccess: async (data) => {
      setCreatedDum(data);
      setShowPreview(false);
      setShowResult(true);
      toast.success("DUM créée avec succès", {
        description: `La déclaration ${formData.numeroDum} a été enregistrée.`,
      });
      utils.dums.list.invalidate();
    },
    onError: (error) => {
      toast.error("Erreur lors de la création", {
        description: error.message,
      });
    },
  });

  // Gestion du formulaire
  const handleChange = (field: keyof DUMFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Effacer l'erreur de validation pour ce champ
    setValidationErrors(prev => prev.filter(e => e.field !== field));
    // Si le champ a déjà été touché, revalider en temps réel
    if (touchedFields.has(field)) {
      validateFieldRealtime(field, value);
    }
  };

  // Validation en temps réel d'un champ spécifique
  const validateFieldRealtime = (field: string, value: string) => {
    let error: ValidationError | null = null;
    
    switch (field) {
      case "ice":
        if (value && value.length > 0) {
          const iceResult = validateICE(value);
          if (iceResult.errors.length > 0) {
            error = {
              field: "ice",
              message: iceResult.errors[0].message,
              suggestion: iceResult.errors[0].suggestion,
              code: iceResult.errors[0].code
            };
          }
        } else {
          error = {
            field: "ice",
            message: "L'ICE est obligatoire pour toute déclaration d'importation",
            suggestion: "Veuillez saisir l'Identifiant Commun de l'Entreprise (15 chiffres)",
            code: "ICE_REQUIRED"
          };
        }
        break;
        
      case "codeSh":
        if (value && value.length > 0) {
          const shResult = validateCodeSH(value);
          if (shResult.errors.length > 0) {
            error = {
              field: "codeSh",
              message: shResult.errors[0].message,
              suggestion: shResult.errors[0].suggestion,
              code: shResult.errors[0].code
            };
          }
        } else {
          error = {
            field: "codeSh",
            message: "Le code SH est obligatoire pour identifier la marchandise",
            suggestion: "Consultez la nomenclature douanière pour trouver le code approprié",
            code: "SH_REQUIRED"
          };
        }
        break;
        
      case "paysOrigine":
      case "paysFournisseur":
      case "paysProvenance":
        if (value && value.length > 0) {
          const paysResult = validateCodePays(value);
          if (paysResult.errors.length > 0) {
            error = {
              field,
              message: paysResult.errors[0].message,
              suggestion: paysResult.errors[0].suggestion,
              code: paysResult.errors[0].code
            };
          }
        }
        break;
        
      case "incoterm":
        if (value && value.length > 0) {
          const incotermResult = validateIncoterm(value);
          if (incotermResult.errors.length > 0) {
            error = {
              field: "incoterm",
              message: incotermResult.errors[0].message,
              suggestion: incotermResult.errors[0].suggestion,
              code: incotermResult.errors[0].code
            };
          }
        }
        break;
        
      case "numeroDum":
        if (!value) {
          error = {
            field: "numeroDum",
            message: "Le numéro DUM est obligatoire",
            suggestion: "Format attendu: DUM-AAAA-NNNNNN (ex: DUM-2026-000001)",
            code: "NUMERO_DUM_REQUIRED"
          };
        } else if (!/^DUM-\d{4}-\d{6}$/.test(value)) {
          // Juste un warning, pas une erreur bloquante
          error = null;
        }
        break;
        
      case "importateur":
        if (!value) {
          error = {
            field: "importateur",
            message: "Le nom de l'importateur est obligatoire",
            suggestion: "Saisissez la raison sociale complète de l'importateur",
            code: "IMPORTATEUR_REQUIRED"
          };
        }
        break;
        
      case "marchandise":
        if (!value) {
          error = {
            field: "marchandise",
            message: "La description de la marchandise est obligatoire",
            suggestion: "Décrivez précisément la nature et les caractéristiques de la marchandise",
            code: "MARCHANDISE_REQUIRED"
          };
        }
        break;
        
      case "bureauDouane":
        if (!value) {
          error = {
            field: "bureauDouane",
            message: "Le bureau de douane est obligatoire",
            suggestion: "Sélectionnez le bureau de douane de déclaration",
            code: "BUREAU_REQUIRED"
          };
        }
        break;
        
      case "lieuStockage":
        if (!value) {
          error = {
            field: "lieuStockage",
            message: "Le lieu de stockage est obligatoire",
            suggestion: "Indiquez l'entrepôt ou le lieu où la marchandise sera stockée",
            code: "LIEU_STOCKAGE_REQUIRED"
          };
        }
        break;
        
      case "poids":
        if (value && parseFloat(value) <= 0) {
          error = {
            field: "poids",
            message: "Le poids doit être supérieur à 0",
            suggestion: "Saisissez le poids brut en kilogrammes",
            code: "POIDS_INVALID"
          };
        }
        break;
        
      case "valeurDouaniere":
      case "valeurFob":
        if (value && parseFloat(value) <= 0) {
          error = {
            field,
            message: "La valeur doit être supérieure à 0",
            suggestion: "Saisissez une valeur positive",
            code: "VALEUR_INVALID"
          };
        }
        break;
        
      case "iceTransitaire":
        if (value && value.length > 0) {
          const iceTransResult = validateICE(value);
          if (iceTransResult.errors.length > 0) {
            error = {
              field: "iceTransitaire",
              message: `ICE Transitaire: ${iceTransResult.errors[0].message}`,
              suggestion: iceTransResult.errors[0].suggestion,
              code: iceTransResult.errors[0].code
            };
          }
        }
        break;
    }
    
    setFieldErrors(prev => ({ ...prev, [field]: error }));
  };

  // Gestionnaire onBlur pour marquer un champ comme touché et valider
  const handleBlur = (field: keyof DUMFormData) => {
    setTouchedFields(prev => new Set(prev).add(field));
    validateFieldRealtime(field, formData[field] as string);
  };

  // Calcul automatique de la valeur douanière
  const calculateValeurDouaniere = () => {
    const fob = parseFloat(formData.valeurFob) || 0;
    const fret = parseFloat(formData.valeurFret) || 0;
    const assurance = parseFloat(formData.valeurAssurance) || 0;
    const tauxChange = parseFloat(formData.tauxChange) || 1;
    
    const total = (fob + fret + assurance) * tauxChange;
    handleChange("valeurDouaniere", total.toFixed(2));
  };

  // Mutation pour enregistrer l'historique des validations échouées
  const saveValidationHistoryMutation = trpc.validationHistory.create.useMutation({
    onError: (error) => {
      console.error("Erreur lors de l'enregistrement de l'historique:", error);
    },
  });

  // Mutation pour enregistrer les saisies utilisateur (apprentissage)
  const recordUserInputMutation = trpc.userInputHistory.record.useMutation({
    onError: (error) => {
      console.error("Erreur lors de l'enregistrement de la saisie:", error);
    },
  });

  // Query pour la validation croisée code SH / pays
  const [crossValidationResult, setCrossValidationResult] = useState<{
    hasIssues: boolean;
    isBlocked: boolean;
    hasRestrictions: boolean;
    requiresSurveillance: boolean;
    hasAlerts: boolean;
    rules: { id: number; type: string; description: string; motifReglementaire?: string | null }[];
  } | null>(null);

  // Vérifier la validation croisée quand le code SH ou le pays change
  const checkCrossValidation = async (codeSH: string, paysCode: string) => {
    if (!codeSH || !paysCode || codeSH.length < 2 || paysCode.length < 2) {
      setCrossValidationResult(null);
      return;
    }
    
    try {
      const result = await utils.client.crossValidation.check.query({ codeSH, paysCode });
      setCrossValidationResult(result);
      
      if (result.isBlocked) {
        toast.error("Combinaison interdite", {
          description: "Cette combinaison code SH / pays d'origine est interdite.",
          duration: 10000,
        });
      } else if (result.hasRestrictions) {
        toast.warning("Restrictions appliquées", {
          description: "Des restrictions s'appliquent à cette combinaison.",
          duration: 8000,
        });
      } else if (result.requiresSurveillance) {
        toast.info("Surveillance renforcée", {
          description: "Cette combinaison fait l'objet d'une surveillance renforcée.",
          duration: 6000,
        });
      }
    } catch (error) {
      console.error("Erreur lors de la vérification croisée:", error);
    }
  };

  // Effet pour vérifier la validation croisée
  useEffect(() => {
    const timer = setTimeout(() => {
      checkCrossValidation(formData.codeSh, formData.paysOrigine);
    }, 500); // Débounce de 500ms
    
    return () => clearTimeout(timer);
  }, [formData.codeSh, formData.paysOrigine]);

  // Validation et prévisualisation
  const handlePreview = () => {
    const result = validateForm(formData);
    setValidationErrors(result.errors);
    setValidationWarnings(result.warnings);
    
    if (result.errors.length === 0) {
      setShowPreview(true);
      if (result.warnings.length > 0) {
        toast.warning("Attention", {
          description: `${result.warnings.length} avertissement(s) à vérifier`,
        });
      }
    } else {
      // Enregistrer les erreurs dans l'historique
      saveValidationHistoryMutation.mutate({
        source: "manuel",
        donneesSubmises: formData as Record<string, any>,
        erreurs: result.errors.map(e => ({
          code: e.code || "UNKNOWN",
          field: e.field,
          message: e.message,
          suggestion: e.suggestion,
        })),
      });
      
      toast.error("Formulaire incomplet", {
        description: `${result.errors.length} erreur(s) de validation détectée(s)`,
      });
    }
  };

  // Soumission du formulaire
  const handleSubmit = () => {
    // Enregistrer les saisies pour l'apprentissage
    if (formData.codeSh) {
      recordUserInputMutation.mutate({
        fieldType: "code_sh",
        fieldValue: formData.codeSh,
        context: { pays: formData.paysOrigine },
      });
    }
    if (formData.paysOrigine) {
      recordUserInputMutation.mutate({
        fieldType: "pays_origine",
        fieldValue: formData.paysOrigine,
        context: { codeSH: formData.codeSh },
      });
    }
    if (formData.incoterm) {
      recordUserInputMutation.mutate({
        fieldType: "incoterm",
        fieldValue: formData.incoterm,
      });
    }
    if (formData.bureauDouane) {
      recordUserInputMutation.mutate({
        fieldType: "bureau_douane",
        fieldValue: formData.bureauDouane,
      });
    }
    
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

  // Réinitialisation du formulaire
  const resetForm = () => {
    setFormData(initialFormData);
    setValidationErrors([]);
    setCurrentStep(1);
    setShowResult(false);
    setCreatedDum(null);
  };

  // Import depuis fichier CSV/Excel
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const lines = text.split('\n');
      const headers = lines[0].split(';').map(h => h.trim().toLowerCase());
      
      const rows: ImportRow[] = [];
      for (let i = 1; i < lines.length; i++) {
        if (!lines[i].trim()) continue;
        
        const values = lines[i].split(';').map(v => v.trim());
        const row: ImportRow = {
          numeroDum: values[headers.indexOf('numero_dum')] || values[0] || '',
          importateur: values[headers.indexOf('importateur')] || values[1] || '',
          ice: values[headers.indexOf('ice')] || values[2] || '',
          marchandise: values[headers.indexOf('marchandise')] || values[3] || '',
          codeSh: values[headers.indexOf('code_sh')] || values[4] || '',
          paysOrigine: values[headers.indexOf('pays_origine')] || values[5] || '',
          poids: values[headers.indexOf('poids')] || values[6] || '',
          valeurDouaniere: values[headers.indexOf('valeur_douaniere')] || values[7] || '',
          bureauDouane: values[headers.indexOf('bureau_douane')] || values[8] || '',
          lieuStockage: values[headers.indexOf('lieu_stockage')] || values[9] || '',
          status: "pending",
        };
        rows.push(row);
      }
      
      setImportRows(rows);
      toast.success(`${rows.length} ligne(s) chargée(s)`, {
        description: "Vérifiez les données avant l'import",
      });
    };
    reader.readAsText(file);
  };

  // Exécuter l'import en masse
  const executeImport = async () => {
    setIsImporting(true);
    setImportProgress(0);
    
    const total = importRows.length;
    let processed = 0;
    
    for (let i = 0; i < importRows.length; i++) {
      const row = importRows[i];
      try {
        await createDumMutation.mutateAsync({
          numeroDUM: row.numeroDum,
          importateurNom: row.importateur,
          importateurICE: row.ice,
          descriptionMarchandise: row.marchandise,
          codeSH: row.codeSh,
          paysOrigine: row.paysOrigine,
          valeurDouaniere: parseFloat(row.valeurDouaniere),
          poids: parseFloat(row.poids),
          unite: "kg",
          bureauDouane: row.bureauDouane,
          lieuStockage: row.lieuStockage,
        });
        
        setImportRows(prev => prev.map((r, idx) => 
          idx === i ? { ...r, status: "success" } : r
        ));
      } catch (error: any) {
        setImportRows(prev => prev.map((r, idx) => 
          idx === i ? { ...r, status: "error", error: error.message } : r
        ));
      }
      
      processed++;
      setImportProgress((processed / total) * 100);
    }
    
    setIsImporting(false);
    utils.dums.list.invalidate();
    
    const successCount = importRows.filter(r => r.status === "success").length;
    toast.success(`Import terminé`, {
      description: `${successCount}/${total} DUM importée(s) avec succès`,
    });
  };

  // Recherche PortNet via API
  const { data: portnetSearchResults, refetch: refetchPortnet, isLoading: isLoadingPortnet } = 
    trpc.portnet.search.useQuery(
      { query: portnetSearch },
      { enabled: false }
    );

  const searchPortnet = async () => {
    if (!portnetSearch) {
      // Si pas de recherche, charger toutes les DUM disponibles
      setIsSearchingPortnet(true);
      await refetchPortnet();
      setIsSearchingPortnet(false);
    } else {
      setIsSearchingPortnet(true);
      await refetchPortnet();
      setIsSearchingPortnet(false);
    }
  };

  // Mettre à jour les résultats quand la recherche change
  React.useEffect(() => {
    if (portnetSearchResults) {
      setPortnetResults(portnetSearchResults.map((r: any) => ({
        id: r.referencePortnet,
        numeroDum: r.numeroDUM,
        importateur: r.importateur,
        ice: r.ice,
        marchandise: r.marchandise,
        codeSh: r.codeSH,
        paysOrigine: r.paysOrigine,
        valeurDouaniere: r.valeurDouaniere,
        poids: r.poids,
        bureauDouane: r.bureauDouane,
        dateDepot: r.dateDepot,
        modeTransport: r.modeTransport,
        incoterm: r.incoterm,
        devise: r.devise,
        fournisseur: r.fournisseur,
        paysFournisseur: r.paysFournisseur,
      })));
    }
  }, [portnetSearchResults]);

  // Importer depuis PortNet
  const importFromPortnet = (result: any) => {
    setFormData({
      ...initialFormData,
      numeroDum: result.numeroDum || "",
      importateur: result.importateur || "",
      ice: result.ice || "",
      marchandise: result.marchandise || "",
      codeSh: result.codeSh || "",
      paysOrigine: result.paysOrigine || "",
      valeurDouaniere: result.valeurDouaniere?.toString() || "",
      poids: result.poids?.toString() || "",
      bureauDouane: result.bureauDouane || "",
      modeTransport: result.modeTransport || "",
      incoterm: result.incoterm || "",
      devise: result.devise || "MAD",
      fournisseur: result.fournisseur || "",
      paysFournisseur: result.paysFournisseur || "",
      unite: "kg",
    });
    setActiveTab("manuel");
    setCurrentStep(1); // Revenir à l'étape 1 pour vérifier les données
    toast.success("Données importées depuis PortNet", {
      description: `Référence: ${result.id}. Vérifiez et complétez les informations.`,
    });
  };

  // Télécharger le modèle CSV complet avec instructions
  const downloadTemplate = () => {
    // En-têtes du fichier CSV
    const headers = [
      "numero_dum",
      "importateur",
      "ice",
      "marchandise",
      "code_sh",
      "pays_origine",
      "poids",
      "valeur_douaniere",
      "bureau_douane",
      "lieu_stockage",
      "devise",
      "incoterm",
      "mode_transport",
      "regime_douanier"
    ].join(";");
    
    // Exemples de données (3 lignes d'exemple)
    const examples = [
      "DUM-2026-000001;MAROC IMPORT SARL;001234567890123;Machines industrielles;8471.30.00;CN;2500;125000;Casablanca Port;Zone Industrielle Ain Sebaa;USD;FOB;maritime;mise_consommation",
      "DUM-2026-000002;ATLAS DISTRIBUTION;001234567890124;Pièces automobiles;8708.99.00;DE;1200;85000;Tanger Med;Zone Franche Tanger;EUR;CIF;maritime;mise_consommation",
      "DUM-2026-000003;FOOD IMPORT MAROC;001234567890125;Produits alimentaires;0201.10.00;FR;5000;250000;Casablanca Port;Entrepôt frigorifique;EUR;CFR;maritime;mise_consommation"
    ].join("\n");
    
    // Instructions d'utilisation (en commentaires)
    const instructions = `# MODELE D'IMPORT DUM - SYSTEME SCI MAROC
# ==========================================
# 
# INSTRUCTIONS D'UTILISATION:
# ---------------------------
# 1. Ce fichier utilise le point-virgule (;) comme séparateur
# 2. Supprimez ces lignes de commentaires avant l'import
# 3. Conservez la ligne d'en-tête (première ligne après les commentaires)
# 4. Ajoutez vos données à partir de la ligne suivante
#
# DESCRIPTION DES COLONNES:
# -------------------------
# numero_dum        : Format DUM-AAAA-NNNNNN (ex: DUM-2026-000001)
# importateur       : Raison sociale de l'importateur
# ice               : Identifiant Commun de l'Entreprise (15 chiffres obligatoires)
# marchandise       : Description détaillée de la marchandise
# code_sh           : Code du Système Harmonisé (6-10 chiffres, ex: 8471.30.00)
# pays_origine      : Code ISO du pays (2 lettres: CN, FR, DE, US, etc.)
# poids             : Poids brut en kilogrammes (nombre entier)
# valeur_douaniere  : Valeur en unités de la devise spécifiée (nombre)
# bureau_douane     : Bureau de déclaration (Casablanca Port, Tanger Med, etc.)
# lieu_stockage     : Lieu de stockage de la marchandise
# devise            : Code devise (USD, EUR, MAD, GBP, CNY, JPY)
# incoterm          : Terme commercial (EXW, FOB, CIF, CFR, DAP, DDP, etc.)
# mode_transport    : maritime, aerien, routier, ferroviaire
# regime_douanier   : mise_consommation, admission_temporaire, transit, entrepot
#
# CODES PAYS FREQUENTS:
# ---------------------
# CN=Chine, FR=France, DE=Allemagne, US=États-Unis, ES=Espagne
# IT=Italie, GB=Royaume-Uni, TR=Turquie, IN=Inde, JP=Japon
#
# BUREAUX DE DOUANE:
# ------------------
# Casablanca Port, Casablanca Aéroport, Tanger Med, Tanger Ville
# Agadir, Marrakech, Fès, Oujda, Nador, Laâyoune, Dakhla
#
# VALIDATION ICE:
# ---------------
# L'ICE doit contenir exactement 15 chiffres
# Exemple valide: 001234567890123
#
# VALIDATION CODE SH:
# -------------------
# Format: XXXX.XX.XX (4 à 10 chiffres)
# Les 2 premiers chiffres (chapitre) doivent être entre 01 et 97
#
`;
    
    // Contenu final du fichier
    const content = instructions + "\n" + headers + "\n" + examples;
    
    // Création et téléchargement du fichier
    const blob = new Blob(["\uFEFF" + content], { type: "text/csv;charset=utf-8;" }); // BOM pour Excel
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "modele_import_dum_sci.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);
    
    toast.success("Modèle CSV téléchargé", {
      description: "Consultez les instructions dans le fichier pour remplir correctement vos données",
    });
  };

  // Vérifier si un champ a une erreur (combine erreurs de validation finale et temps réel)
  const hasError = (field: string) => {
    // Vérifie les erreurs de validation finale
    if (validationErrors.some(e => e.field === field)) return true;
    // Vérifie les erreurs en temps réel (seulement si le champ a été touché)
    if (touchedFields.has(field) && fieldErrors[field]) return true;
    return false;
  };
  
  const getError = (field: string) => {
    // Priorité aux erreurs de validation finale
    const finalError = validationErrors.find(e => e.field === field);
    if (finalError) return finalError.message;
    // Sinon, erreur en temps réel
    if (touchedFields.has(field) && fieldErrors[field]) {
      return fieldErrors[field]?.message;
    }
    return undefined;
  };
  
  const getFieldError = (field: string): ValidationError | null => {
    // Priorité aux erreurs de validation finale
    const finalError = validationErrors.find(e => e.field === field);
    if (finalError) return finalError;
    // Sinon, erreur en temps réel
    if (touchedFields.has(field) && fieldErrors[field]) {
      return fieldErrors[field];
    }
    return null;
  };

  // Étapes du formulaire
  const steps = [
    { id: 1, title: "Informations générales", icon: FileText },
    { id: 2, title: "Importateur & Transitaire", icon: Building2 },
    { id: 3, title: "Marchandise", icon: Package },
    { id: 4, title: "Valeur & Transport", icon: DollarSign },
    { id: 5, title: "Stockage & Documents", icon: MapPin },
  ];

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold">Réception DUM</h1>
          <p className="text-muted-foreground mt-2">
            Enregistrer une nouvelle Déclaration Unique de Marchandises
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={resetForm}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Réinitialiser
          </Button>
        </div>
      </div>

      {/* Onglets principaux */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="manuel" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Saisie manuelle
          </TabsTrigger>
          <TabsTrigger value="portnet" className="flex items-center gap-2">
            <Globe className="h-4 w-4" />
            Import PortNet
          </TabsTrigger>
          <TabsTrigger value="masse" className="flex items-center gap-2">
            <FileSpreadsheet className="h-4 w-4" />
            Import en masse
          </TabsTrigger>
        </TabsList>

        {/* Onglet Saisie manuelle */}
        <TabsContent value="manuel" className="space-y-6">
          {/* Indicateur d'étapes */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex justify-between items-center">
                {steps.map((step, index) => (
                  <div key={step.id} className="flex items-center">
                    <button
                      onClick={() => setCurrentStep(step.id)}
                      className={`flex flex-col items-center ${
                        currentStep === step.id
                          ? "text-primary"
                          : currentStep > step.id
                          ? "text-green-600"
                          : "text-muted-foreground"
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${
                          currentStep === step.id
                            ? "border-primary bg-primary/10"
                            : currentStep > step.id
                            ? "border-green-600 bg-green-100"
                            : "border-muted"
                        }`}
                      >
                        {currentStep > step.id ? (
                          <Check className="h-5 w-5" />
                        ) : (
                          <step.icon className="h-5 w-5" />
                        )}
                      </div>
                      <span className="text-xs mt-1 hidden md:block">{step.title}</span>
                    </button>
                    {index < steps.length - 1 && (
                      <ChevronRight className="h-5 w-5 mx-2 text-muted-foreground" />
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Erreurs de validation */}
          {validationErrors.length > 0 && (
            <Alert variant="destructive" className="border-red-500">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle className="font-bold">Erreurs de validation ({validationErrors.length})</AlertTitle>
              <AlertDescription>
                <div className="mt-2 space-y-2">
                  {validationErrors.map((error, idx) => (
                    <div key={idx} className="flex flex-col gap-1 p-2 bg-red-50 dark:bg-red-950 rounded">
                      <div className="flex items-center gap-2">
                        <X className="h-4 w-4 text-red-600" />
                        <span className="font-medium text-red-700 dark:text-red-300">{error.message}</span>
                      </div>
                      {error.suggestion && (
                        <span className="text-sm text-red-600 dark:text-red-400 ml-6">
                          💡 {error.suggestion}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </AlertDescription>
            </Alert>
          )}

          {/* Avertissements de validation */}
          {validationWarnings.length > 0 && validationErrors.length === 0 && (
            <Alert className="border-yellow-500 bg-yellow-50 dark:bg-yellow-950">
              <AlertTriangle className="h-4 w-4 text-yellow-600" />
              <AlertTitle className="font-bold text-yellow-700 dark:text-yellow-300">Avertissements ({validationWarnings.length})</AlertTitle>
              <AlertDescription>
                <div className="mt-2 space-y-2">
                  {validationWarnings.map((warning, idx) => (
                    <div key={idx} className="flex items-start gap-2 p-2 bg-yellow-100 dark:bg-yellow-900 rounded">
                      <Info className="h-4 w-4 text-yellow-600 mt-0.5" />
                      <span className="text-yellow-700 dark:text-yellow-300">{warning.message}</span>
                    </div>
                  ))}
                </div>
              </AlertDescription>
            </Alert>
          )}

          {/* Formulaire par étapes */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {steps[currentStep - 1].icon && React.createElement(steps[currentStep - 1].icon, { className: "h-5 w-5" })}
                {steps[currentStep - 1].title}
              </CardTitle>
              <CardDescription>
                Étape {currentStep} sur {steps.length}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Étape 1: Informations générales */}
              {currentStep === 1 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="numeroDum">Numéro DUM *</Label>
                      <Input
                        id="numeroDum"
                        value={formData.numeroDum}
                        onChange={(e) => handleChange("numeroDum", e.target.value)}
                        onBlur={() => handleBlur("numeroDum")}
                        placeholder="DUM-2026-XXXXXX"
                        className={hasError("numeroDum") ? "border-red-500 focus:ring-red-500" : ""}
                      />
                      {hasError("numeroDum") && (
                        <div className="flex items-start gap-1 mt-1">
                          <AlertCircle className="h-3 w-3 text-red-500 mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="text-xs text-red-500">{getError("numeroDum")}</p>
                            {getFieldError("numeroDum")?.suggestion && (
                              <p className="text-xs text-red-400 mt-0.5">💡 {getFieldError("numeroDum")?.suggestion}</p>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="dateDepot">Date de dépôt *</Label>
                      <Input
                        id="dateDepot"
                        type="date"
                        value={formData.dateDepot}
                        onChange={(e) => handleChange("dateDepot", e.target.value)}
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="bureauDouane">Bureau de douane *</Label>
                      <Select 
                        value={formData.bureauDouane} 
                        onValueChange={(value) => handleChange("bureauDouane", value)}
                      >
                        <SelectTrigger className={hasError("bureauDouane") ? "border-red-500" : ""}>
                          <SelectValue placeholder="Sélectionner un bureau" />
                        </SelectTrigger>
                        <SelectContent>
                          {bureauxDouane.map((bureau) => (
                            <SelectItem key={bureau} value={bureau}>{bureau}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {hasError("bureauDouane") && (
                        <p className="text-xs text-red-500">{getError("bureauDouane")}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="regimeDouanier">Régime douanier *</Label>
                      <Select 
                        value={formData.regimeDouanier} 
                        onValueChange={(value) => handleChange("regimeDouanier", value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {regimesDouaniers.map((regime) => (
                            <SelectItem key={regime.value} value={regime.value}>
                              {regime.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="typeDeclaration">Type de déclaration *</Label>
                    <Select 
                      value={formData.typeDeclaration} 
                      onValueChange={(value) => handleChange("typeDeclaration", value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="import">Importation</SelectItem>
                        <SelectItem value="export">Exportation</SelectItem>
                        <SelectItem value="transit">Transit</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}

              {/* Étape 2: Importateur & Transitaire */}
              {currentStep === 2 && (
                <div className="space-y-6">
                  <div>
                    <h4 className="font-medium mb-4 flex items-center gap-2">
                      <Building2 className="h-4 w-4" />
                      Importateur
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="importateur">Raison sociale *</Label>
                        <Input
                          id="importateur"
                          value={formData.importateur}
                          onChange={(e) => handleChange("importateur", e.target.value)}
                          onBlur={() => handleBlur("importateur")}
                          placeholder="Nom de l'entreprise"
                          className={hasError("importateur") ? "border-red-500 focus:ring-red-500" : ""}
                        />
                        {hasError("importateur") && (
                          <div className="flex items-start gap-1 mt-1">
                            <AlertCircle className="h-3 w-3 text-red-500 mt-0.5 flex-shrink-0" />
                            <div>
                              <p className="text-xs text-red-500">{getError("importateur")}</p>
                              {getFieldError("importateur")?.suggestion && (
                                <p className="text-xs text-red-400 mt-0.5">💡 {getFieldError("importateur")?.suggestion}</p>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="ice">ICE (15 chiffres) *</Label>
                        <div className="relative">
                          <Input
                            id="ice"
                            value={formData.ice}
                            onChange={(e) => handleChange("ice", e.target.value.replace(/\D/g, '').slice(0, 15))}
                            onBlur={() => handleBlur("ice")}
                            placeholder="000000000000000"
                            maxLength={15}
                            className={hasError("ice") ? "border-red-500 focus:ring-red-500" : touchedFields.has("ice") && !fieldErrors["ice"] && formData.ice.length === 15 ? "border-green-500" : ""}
                          />
                          {touchedFields.has("ice") && !fieldErrors["ice"] && formData.ice.length === 15 && (
                            <Check className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-green-500" />
                          )}
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-muted-foreground">{formData.ice.length}/15 chiffres</span>
                          {formData.ice.length === 15 && !fieldErrors["ice"] && (
                            <span className="text-xs text-green-600 flex items-center gap-1">
                              <Check className="h-3 w-3" /> Format valide
                            </span>
                          )}
                        </div>
                        {hasError("ice") && (
                          <div className="flex items-start gap-1 mt-1">
                            <AlertCircle className="h-3 w-3 text-red-500 mt-0.5 flex-shrink-0" />
                            <div>
                              <p className="text-xs text-red-500">{getError("ice")}</p>
                              {getFieldError("ice")?.suggestion && (
                                <p className="text-xs text-red-400 mt-0.5">💡 {getFieldError("ice")?.suggestion}</p>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="adresseImportateur">Adresse</Label>
                        <Input
                          id="adresseImportateur"
                          value={formData.adresseImportateur}
                          onChange={(e) => handleChange("adresseImportateur", e.target.value)}
                          placeholder="Adresse complète"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="villeImportateur">Ville</Label>
                        <Input
                          id="villeImportateur"
                          value={formData.villeImportateur}
                          onChange={(e) => handleChange("villeImportateur", e.target.value)}
                          placeholder="Ville"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="telephoneImportateur">Téléphone</Label>
                        <Input
                          id="telephoneImportateur"
                          value={formData.telephoneImportateur}
                          onChange={(e) => handleChange("telephoneImportateur", e.target.value)}
                          placeholder="+212 5XX XX XX XX"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="emailImportateur">Email</Label>
                        <Input
                          id="emailImportateur"
                          type="email"
                          value={formData.emailImportateur}
                          onChange={(e) => handleChange("emailImportateur", e.target.value)}
                          placeholder="contact@entreprise.ma"
                          className={hasError("emailImportateur") ? "border-red-500" : ""}
                        />
                        {hasError("emailImportateur") && (
                          <p className="text-xs text-red-500">{getError("emailImportateur")}</p>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <Separator />
                  
                  <div>
                    <h4 className="font-medium mb-4 flex items-center gap-2">
                      <Building2 className="h-4 w-4" />
                      Transitaire / Déclarant
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="transitaire">Nom du transitaire</Label>
                        <Input
                          id="transitaire"
                          value={formData.transitaire}
                          onChange={(e) => handleChange("transitaire", e.target.value)}
                          placeholder="Nom du transitaire"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="iceTransitaire">ICE Transitaire</Label>
                        <Input
                          id="iceTransitaire"
                          value={formData.iceTransitaire}
                          onChange={(e) => handleChange("iceTransitaire", e.target.value.replace(/\D/g, '').slice(0, 15))}
                          placeholder="000000000000000"
                          maxLength={15}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="numeroAgrement">N° Agrément</Label>
                        <Input
                          id="numeroAgrement"
                          value={formData.numeroAgrement}
                          onChange={(e) => handleChange("numeroAgrement", e.target.value)}
                          placeholder="N° agrément"
                        />
                      </div>
                    </div>
                  </div>
                  
                  <Separator />
                  
                  <div>
                    <h4 className="font-medium mb-4 flex items-center gap-2">
                      <Globe className="h-4 w-4" />
                      Fournisseur / Exportateur
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="fournisseur">Nom du fournisseur</Label>
                        <Input
                          id="fournisseur"
                          value={formData.fournisseur}
                          onChange={(e) => handleChange("fournisseur", e.target.value)}
                          placeholder="Nom du fournisseur"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="paysFournisseur">Pays</Label>
                        <Input
                          id="paysFournisseur"
                          value={formData.paysFournisseur}
                          onChange={(e) => handleChange("paysFournisseur", e.target.value)}
                          placeholder="Pays du fournisseur"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="adresseFournisseur">Adresse</Label>
                        <Input
                          id="adresseFournisseur"
                          value={formData.adresseFournisseur}
                          onChange={(e) => handleChange("adresseFournisseur", e.target.value)}
                          placeholder="Adresse du fournisseur"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Étape 3: Marchandise */}
              {currentStep === 3 && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="marchandise">Description de la marchandise *</Label>
                    <Textarea
                      id="marchandise"
                      value={formData.marchandise}
                      onChange={(e) => handleChange("marchandise", e.target.value)}
                      onBlur={() => handleBlur("marchandise")}
                      placeholder="Description détaillée de la marchandise importée"
                      rows={3}
                      className={hasError("marchandise") ? "border-red-500 focus:ring-red-500" : ""}
                    />
                    {hasError("marchandise") && (
                      <div className="flex items-start gap-1 mt-1">
                        <AlertCircle className="h-3 w-3 text-red-500 mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="text-xs text-red-500">{getError("marchandise")}</p>
                          {getFieldError("marchandise")?.suggestion && (
                            <p className="text-xs text-red-400 mt-0.5">💡 {getFieldError("marchandise")?.suggestion}</p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="codeSh">Code SH (Système Harmonisé) *</Label>
                      <CodeSHAutocomplete
                        value={formData.codeSh}
                        onChange={(value) => handleChange("codeSh", value)}
                        onBlur={() => handleBlur("codeSh")}
                        error={hasError("codeSh")}
                      />
                      {touchedFields.has("codeSh") && !fieldErrors["codeSh"] && formData.codeSh.length >= 4 && (
                        <p className="text-xs text-green-600 flex items-center gap-1">
                          <Check className="h-3 w-3" /> Catégorie: {getSHCategory(formData.codeSh)}
                        </p>
                      )}
                      {hasError("codeSh") && (
                        <div className="flex items-start gap-1 mt-1">
                          <AlertCircle className="h-3 w-3 text-red-500 mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="text-xs text-red-500">{getError("codeSh")}</p>
                            {getFieldError("codeSh")?.suggestion && (
                              <p className="text-xs text-red-400 mt-0.5">💡 {getFieldError("codeSh")?.suggestion}</p>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="paysOrigine">Pays d'origine *</Label>
                      <PaysAutocomplete
                        value={formData.paysOrigine}
                        onChange={(value) => handleChange("paysOrigine", value)}
                        onBlur={() => handleBlur("paysOrigine")}
                        error={hasError("paysOrigine")}
                      />
                      {touchedFields.has("paysOrigine") && !fieldErrors["paysOrigine"] && formData.paysOrigine.length === 2 && (
                        <p className="text-xs text-green-600 flex items-center gap-1">
                          <Check className="h-3 w-3" /> {getCountryName(formData.paysOrigine)}
                        </p>
                      )}
                      {hasError("paysOrigine") && (
                        <div className="flex items-start gap-1 mt-1">
                          <AlertCircle className="h-3 w-3 text-red-500 mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="text-xs text-red-500">{getError("paysOrigine")}</p>
                            {getFieldError("paysOrigine")?.suggestion && (
                              <p className="text-xs text-red-400 mt-0.5">💡 {getFieldError("paysOrigine")?.suggestion}</p>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {/* Alerte de validation croisée code SH / pays */}
                  {crossValidationResult && crossValidationResult.hasIssues && (
                    <Alert variant={crossValidationResult.isBlocked ? "destructive" : "default"} className={crossValidationResult.hasRestrictions ? "border-orange-500 bg-orange-50" : crossValidationResult.requiresSurveillance ? "border-blue-500 bg-blue-50" : ""}>
                      {crossValidationResult.isBlocked ? (
                        <AlertCircle className="h-4 w-4" />
                      ) : crossValidationResult.hasRestrictions ? (
                        <AlertTriangle className="h-4 w-4 text-orange-600" />
                      ) : (
                        <Info className="h-4 w-4 text-blue-600" />
                      )}
                      <AlertTitle className={crossValidationResult.isBlocked ? "" : crossValidationResult.hasRestrictions ? "text-orange-700" : "text-blue-700"}>
                        {crossValidationResult.isBlocked ? "Combinaison interdite" : 
                         crossValidationResult.hasRestrictions ? "Restrictions appliquées" : 
                         crossValidationResult.requiresSurveillance ? "Surveillance renforcée" : "Alerte"}
                      </AlertTitle>
                      <AlertDescription className={crossValidationResult.isBlocked ? "" : crossValidationResult.hasRestrictions ? "text-orange-600" : "text-blue-600"}>
                        <ul className="list-disc list-inside space-y-1 mt-2">
                          {crossValidationResult.rules.map((rule, idx) => (
                            <li key={idx}>
                              <span className="font-medium">{rule.description}</span>
                              {rule.motifReglementaire && (
                                <span className="text-xs block ml-5 opacity-75">Réf: {rule.motifReglementaire}</span>
                              )}
                            </li>
                          ))}
                        </ul>
                      </AlertDescription>
                    </Alert>
                  )}
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="marque">Marque</Label>
                      <Input
                        id="marque"
                        value={formData.marque}
                        onChange={(e) => handleChange("marque", e.target.value)}
                        placeholder="Marque du produit"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="modele">Modèle</Label>
                      <Input
                        id="modele"
                        value={formData.modele}
                        onChange={(e) => handleChange("modele", e.target.value)}
                        placeholder="Modèle/Référence"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="numeroSerie">N° de série</Label>
                      <Input
                        id="numeroSerie"
                        value={formData.numeroSerie}
                        onChange={(e) => handleChange("numeroSerie", e.target.value)}
                        placeholder="Numéro de série"
                      />
                    </div>
                  </div>
                  
                  <Separator />
                  
                  <h4 className="font-medium flex items-center gap-2">
                    <Scale className="h-4 w-4" />
                    Quantités
                  </h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="poids">Poids brut *</Label>
                      <Input
                        id="poids"
                        type="number"
                        step="0.01"
                        value={formData.poids}
                        onChange={(e) => handleChange("poids", e.target.value)}
                        onBlur={() => handleBlur("poids")}
                        placeholder="0.00"
                        className={hasError("poids") ? "border-red-500 focus:ring-red-500" : ""}
                      />
                      {hasError("poids") && (
                        <div className="flex items-start gap-1 mt-1">
                          <AlertCircle className="h-3 w-3 text-red-500 mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="text-xs text-red-500">{getError("poids")}</p>
                            {getFieldError("poids")?.suggestion && (
                              <p className="text-xs text-red-400 mt-0.5">💡 {getFieldError("poids")?.suggestion}</p>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="poidsNet">Poids net</Label>
                      <Input
                        id="poidsNet"
                        type="number"
                        step="0.01"
                        value={formData.poidsNet}
                        onChange={(e) => handleChange("poidsNet", e.target.value)}
                        placeholder="0.00"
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
                          <SelectItem value="m3">Mètres cubes (m³)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="nombreColis">Nombre de colis</Label>
                      <Input
                        id="nombreColis"
                        type="number"
                        value={formData.nombreColis}
                        onChange={(e) => handleChange("nombreColis", e.target.value)}
                        placeholder="0"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="typeColis">Type de colis</Label>
                    <Select value={formData.typeColis} onValueChange={(value) => handleChange("typeColis", value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {typesColis.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}

              {/* Étape 4: Valeur & Transport */}
              {currentStep === 4 && (
                <div className="space-y-6">
                  <div>
                    <h4 className="font-medium mb-4 flex items-center gap-2">
                      <DollarSign className="h-4 w-4" />
                      Valeur
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="valeurFob">Valeur FOB</Label>
                        <Input
                          id="valeurFob"
                          type="number"
                          step="0.01"
                          value={formData.valeurFob}
                          onChange={(e) => handleChange("valeurFob", e.target.value)}
                          placeholder="0.00"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="valeurFret">Fret</Label>
                        <Input
                          id="valeurFret"
                          type="number"
                          step="0.01"
                          value={formData.valeurFret}
                          onChange={(e) => handleChange("valeurFret", e.target.value)}
                          placeholder="0.00"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="valeurAssurance">Assurance</Label>
                        <Input
                          id="valeurAssurance"
                          type="number"
                          step="0.01"
                          value={formData.valeurAssurance}
                          onChange={(e) => handleChange("valeurAssurance", e.target.value)}
                          placeholder="0.00"
                        />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4">
                      <div className="space-y-2">
                        <Label htmlFor="devise">Devise</Label>
                        <Select value={formData.devise} onValueChange={(value) => handleChange("devise", value)}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {devises.map((d) => (
                              <SelectItem key={d.value} value={d.value}>
                                {d.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="tauxChange">Taux de change</Label>
                        <Input
                          id="tauxChange"
                          type="number"
                          step="0.0001"
                          value={formData.tauxChange}
                          onChange={(e) => handleChange("tauxChange", e.target.value)}
                          placeholder="10.5"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="incoterm">Incoterm</Label>
                        <Select value={formData.incoterm} onValueChange={(value) => handleChange("incoterm", value)}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {incoterms.map((inc) => (
                              <SelectItem key={inc} value={inc}>
                                {inc}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="valeurDouaniere">Valeur douanière (MAD) *</Label>
                        <div className="flex gap-2">
                          <Input
                            id="valeurDouaniere"
                            type="number"
                            step="0.01"
                            value={formData.valeurDouaniere}
                            onChange={(e) => handleChange("valeurDouaniere", e.target.value)}
                            placeholder="0.00"
                            className={hasError("valeurDouaniere") ? "border-red-500" : ""}
                          />
                          <Button type="button" variant="outline" size="icon" onClick={calculateValeurDouaniere} title="Calculer">
                            <RefreshCw className="h-4 w-4" />
                          </Button>
                        </div>
                        {hasError("valeurDouaniere") && (
                          <p className="text-xs text-red-500">{getError("valeurDouaniere")}</p>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <Separator />
                  
                  <div>
                    <h4 className="font-medium mb-4 flex items-center gap-2">
                      <Ship className="h-4 w-4" />
                      Transport
                    </h4>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                      {modesTransport.map((mode) => (
                        <button
                          key={mode.value}
                          type="button"
                          onClick={() => handleChange("modeTransport", mode.value)}
                          className={`p-4 border rounded-lg flex flex-col items-center gap-2 transition-colors ${
                            formData.modeTransport === mode.value
                              ? "border-primary bg-primary/10"
                              : "hover:border-primary/50"
                          }`}
                        >
                          <mode.icon className="h-6 w-6" />
                          <span className="text-sm">{mode.label}</span>
                        </button>
                      ))}
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="paysProvenance">Pays de provenance</Label>
                        <Input
                          id="paysProvenance"
                          value={formData.paysProvenance}
                          onChange={(e) => handleChange("paysProvenance", e.target.value)}
                          placeholder="Pays de provenance"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="portEmbarquement">Port/Aéroport d'embarquement</Label>
                        <Input
                          id="portEmbarquement"
                          value={formData.portEmbarquement}
                          onChange={(e) => handleChange("portEmbarquement", e.target.value)}
                          placeholder="Port ou aéroport d'embarquement"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="portDebarquement">Port/Aéroport de débarquement</Label>
                        <Input
                          id="portDebarquement"
                          value={formData.portDebarquement}
                          onChange={(e) => handleChange("portDebarquement", e.target.value)}
                          placeholder="Port ou aéroport de débarquement"
                        />
                      </div>
                      {formData.modeTransport === "maritime" && (
                        <>
                          <div className="space-y-2">
                            <Label htmlFor="numeroConnaissement">N° Connaissement (B/L)</Label>
                            <Input
                              id="numeroConnaissement"
                              value={formData.numeroConnaissement}
                              onChange={(e) => handleChange("numeroConnaissement", e.target.value)}
                              placeholder="Numéro du connaissement"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="dateConnaissement">Date connaissement</Label>
                            <Input
                              id="dateConnaissement"
                              type="date"
                              value={formData.dateConnaissement}
                              onChange={(e) => handleChange("dateConnaissement", e.target.value)}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="nomNavire">Nom du navire</Label>
                            <Input
                              id="nomNavire"
                              value={formData.nomNavire}
                              onChange={(e) => handleChange("nomNavire", e.target.value)}
                              placeholder="Nom du navire"
                            />
                          </div>
                        </>
                      )}
                      {formData.modeTransport === "aerien" && (
                        <div className="space-y-2">
                          <Label htmlFor="numeroVol">N° de vol / LTA</Label>
                          <Input
                            id="numeroVol"
                            value={formData.numeroVol}
                            onChange={(e) => handleChange("numeroVol", e.target.value)}
                            placeholder="Numéro de vol ou LTA"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Étape 5: Stockage & Documents */}
              {currentStep === 5 && (
                <div className="space-y-6">
                  <div>
                    <h4 className="font-medium mb-4 flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      Lieu de stockage
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="lieuStockage">Nom du lieu de stockage *</Label>
                        <Input
                          id="lieuStockage"
                          value={formData.lieuStockage}
                          onChange={(e) => handleChange("lieuStockage", e.target.value)}
                          onBlur={() => handleBlur("lieuStockage")}
                          placeholder="Ex: Entrepôt sous douane, Zone franche..."
                          className={hasError("lieuStockage") ? "border-red-500 focus:ring-red-500" : ""}
                        />
                        {hasError("lieuStockage") && (
                          <div className="flex items-start gap-1 mt-1">
                            <AlertCircle className="h-3 w-3 text-red-500 mt-0.5 flex-shrink-0" />
                            <div>
                              <p className="text-xs text-red-500">{getError("lieuStockage")}</p>
                              {getFieldError("lieuStockage")?.suggestion && (
                                <p className="text-xs text-red-400 mt-0.5">💡 {getFieldError("lieuStockage")?.suggestion}</p>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="adresseStockage">Adresse complète</Label>
                        <Input
                          id="adresseStockage"
                          value={formData.adresseStockage}
                          onChange={(e) => handleChange("adresseStockage", e.target.value)}
                          placeholder="Adresse du lieu de stockage"
                        />
                      </div>
                    </div>
                  </div>
                  
                  <Separator />
                  
                  <div>
                    <h4 className="font-medium mb-4 flex items-center gap-2">
                      <Upload className="h-4 w-4" />
                      Documents joints
                    </h4>
                    <div className="border-2 border-dashed rounded-lg p-8 text-center">
                      <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                      <p className="text-sm text-muted-foreground mb-2">
                        Glissez-déposez vos documents ici ou cliquez pour parcourir
                      </p>
                      <p className="text-xs text-muted-foreground mb-4">
                        Formats acceptés: PDF, JPG, PNG (max 10 MB par fichier)
                      </p>
                      <div className="flex flex-wrap justify-center gap-2 text-xs text-muted-foreground mb-4">
                        <Badge variant="outline">Facture commerciale</Badge>
                        <Badge variant="outline">Connaissement</Badge>
                        <Badge variant="outline">Certificat d'origine</Badge>
                        <Badge variant="outline">Liste de colisage</Badge>
                        <Badge variant="outline">Certificat sanitaire</Badge>
                      </div>
                      <Button type="button" variant="outline">
                        <Plus className="h-4 w-4 mr-2" />
                        Ajouter des documents
                      </Button>
                    </div>
                  </div>
                  
                  <Separator />
                  
                  <div className="space-y-2">
                    <Label htmlFor="observations">Observations</Label>
                    <Textarea
                      id="observations"
                      value={formData.observations}
                      onChange={(e) => handleChange("observations", e.target.value)}
                      placeholder="Informations complémentaires, remarques particulières..."
                      rows={4}
                    />
                  </div>
                </div>
              )}

              {/* Navigation entre étapes */}
              <div className="flex justify-between pt-6">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
                  disabled={currentStep === 1}
                >
                  Précédent
                </Button>
                
                <div className="flex gap-2">
                  {currentStep < steps.length ? (
                    <Button
                      type="button"
                      onClick={() => setCurrentStep(currentStep + 1)}
                    >
                      Suivant
                      <ChevronRight className="h-4 w-4 ml-2" />
                    </Button>
                  ) : (
                    <Button type="button" onClick={handlePreview}>
                      <Eye className="h-4 w-4 mr-2" />
                      Prévisualiser
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Onglet Import PortNet */}
        <TabsContent value="portnet" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                Import depuis PortNet
              </CardTitle>
              <CardDescription>
                Recherchez et importez une DUM depuis le système PortNet
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex gap-4">
                <div className="flex-1">
                  <Input
                    placeholder="Rechercher par numéro DUM, ICE ou référence PortNet..."
                    value={portnetSearch}
                    onChange={(e) => setPortnetSearch(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && searchPortnet()}
                  />
                </div>
                <Button onClick={searchPortnet} disabled={isSearchingPortnet}>
                  {isSearchingPortnet ? (
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Globe className="h-4 w-4 mr-2" />
                  )}
                  Rechercher
                </Button>
              </div>
              
              {portnetResults.length > 0 && (
                <div className="space-y-4">
                  <h4 className="font-medium">Résultats de recherche</h4>
                  <div className="space-y-2">
                    {portnetResults.map((result) => (
                      <Card key={result.id} className="cursor-pointer hover:border-primary transition-colors">
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <Badge variant="outline">{result.id}</Badge>
                                <span className="font-medium">{result.numeroDum}</span>
                              </div>
                              <p className="text-sm text-muted-foreground">{result.importateur}</p>
                              <p className="text-sm">{result.marchandise}</p>
                              <div className="flex gap-4 text-xs text-muted-foreground">
                                <span>Code SH: {result.codeSh}</span>
                                <span>Origine: {result.paysOrigine}</span>
                                <span>Valeur: {result.valeurDouaniere.toLocaleString()} MAD</span>
                              </div>
                            </div>
                            <Button size="sm" onClick={() => importFromPortnet(result)}>
                              <Download className="h-4 w-4 mr-2" />
                              Importer
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}
              
              {portnetResults.length === 0 && portnetSearch && !isSearchingPortnet && (
                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertTitle>Aucun résultat</AlertTitle>
                  <AlertDescription>
                    Aucune DUM trouvée pour cette recherche. Vérifiez les critères ou utilisez la saisie manuelle.
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Onglet Import en masse */}
        <TabsContent value="masse" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileSpreadsheet className="h-5 w-5" />
                Import en masse
              </CardTitle>
              <CardDescription>
                Importez plusieurs DUM à partir d'un fichier CSV ou Excel
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex gap-4">
                <Button variant="outline" onClick={downloadTemplate}>
                  <Download className="h-4 w-4 mr-2" />
                  Télécharger le modèle CSV
                </Button>
                <div className="flex-1">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv,.xlsx,.xls"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <Button onClick={() => fileInputRef.current?.click()}>
                    <Upload className="h-4 w-4 mr-2" />
                    Charger un fichier
                  </Button>
                </div>
              </div>
              
              {importRows.length > 0 && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h4 className="font-medium">{importRows.length} ligne(s) chargée(s)</h4>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        onClick={() => setImportRows([])}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Effacer
                      </Button>
                      <Button
                        onClick={executeImport}
                        disabled={isImporting}
                      >
                        {isImporting ? (
                          <>
                            <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                            Import en cours...
                          </>
                        ) : (
                          <>
                            <Send className="h-4 w-4 mr-2" />
                            Lancer l'import
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                  
                  {isImporting && (
                    <div className="space-y-2">
                      <Progress value={importProgress} />
                      <p className="text-sm text-muted-foreground text-center">
                        {Math.round(importProgress)}% - Import en cours...
                      </p>
                    </div>
                  )}
                  
                  <ScrollArea className="h-[400px]">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Statut</TableHead>
                          <TableHead>N° DUM</TableHead>
                          <TableHead>Importateur</TableHead>
                          <TableHead>ICE</TableHead>
                          <TableHead>Marchandise</TableHead>
                          <TableHead>Valeur</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {importRows.map((row, idx) => (
                          <TableRow key={idx}>
                            <TableCell>
                              {row.status === "pending" && (
                                <Badge variant="outline">En attente</Badge>
                              )}
                              {row.status === "success" && (
                                <Badge className="bg-green-100 text-green-800">
                                  <CheckCircle2 className="h-3 w-3 mr-1" />
                                  Importé
                                </Badge>
                              )}
                              {row.status === "error" && (
                                <Badge variant="destructive">
                                  <AlertCircle className="h-3 w-3 mr-1" />
                                  Erreur
                                </Badge>
                              )}
                            </TableCell>
                            <TableCell className="font-mono text-sm">{row.numeroDum}</TableCell>
                            <TableCell>{row.importateur}</TableCell>
                            <TableCell className="font-mono text-sm">{row.ice}</TableCell>
                            <TableCell className="max-w-[200px] truncate">{row.marchandise}</TableCell>
                            <TableCell>{parseFloat(row.valeurDouaniere).toLocaleString()} MAD</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </ScrollArea>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Historique des réceptions récentes */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Réceptions récentes
          </CardTitle>
        </CardHeader>
        <CardContent>
          {recentReceptions.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>N° DUM</TableHead>
                  <TableHead>Importateur</TableHead>
                  <TableHead>Marchandise</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Statut</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentReceptions.map((dum: any) => (
                  <TableRow key={dum.id} className="cursor-pointer hover:bg-muted/50" onClick={() => window.location.href = `/dum/${dum.id}`}>
                    <TableCell className="font-mono">{dum.numeroDUM}</TableCell>
                    <TableCell>{dum.importateurNom}</TableCell>
                    <TableCell className="max-w-[200px] truncate">{dum.descriptionMarchandise}</TableCell>
                    <TableCell>{new Date(dum.dateReception).toLocaleDateString('fr-FR')}</TableCell>
                    <TableCell>
                      <Badge variant={dum.statut === 'en_attente' ? 'outline' : 'default'}>
                        {dum.statut === 'en_attente' ? 'En attente' : dum.statut}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="text-center text-muted-foreground py-8">
              Aucune réception récente
            </p>
          )}
        </CardContent>
      </Card>

      {/* Dialog de prévisualisation */}
      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5" />
              Prévisualisation de la DUM
            </DialogTitle>
            <DialogDescription>
              Vérifiez les informations avant de soumettre la déclaration
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6 py-4">
            {/* Informations générales */}
            <div>
              <h4 className="font-medium mb-2 text-primary">Informations générales</h4>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div><span className="text-muted-foreground">N° DUM:</span> {formData.numeroDum}</div>
                <div><span className="text-muted-foreground">Date:</span> {formData.dateDepot}</div>
                <div><span className="text-muted-foreground">Bureau:</span> {formData.bureauDouane}</div>
                <div><span className="text-muted-foreground">Régime:</span> {regimesDouaniers.find(r => r.value === formData.regimeDouanier)?.label}</div>
              </div>
            </div>
            
            <Separator />
            
            {/* Importateur */}
            <div>
              <h4 className="font-medium mb-2 text-primary">Importateur</h4>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div><span className="text-muted-foreground">Raison sociale:</span> {formData.importateur}</div>
                <div><span className="text-muted-foreground">ICE:</span> {formData.ice}</div>
                <div><span className="text-muted-foreground">Adresse:</span> {formData.adresseImportateur || '-'}</div>
                <div><span className="text-muted-foreground">Ville:</span> {formData.villeImportateur || '-'}</div>
              </div>
            </div>
            
            <Separator />
            
            {/* Marchandise */}
            <div>
              <h4 className="font-medium mb-2 text-primary">Marchandise</h4>
              <div className="space-y-2 text-sm">
                <div><span className="text-muted-foreground">Description:</span> {formData.marchandise}</div>
                <div className="grid grid-cols-2 gap-2">
                  <div><span className="text-muted-foreground">Code SH:</span> {formData.codeSh}</div>
                  <div><span className="text-muted-foreground">Origine:</span> {formData.paysOrigine}</div>
                  <div><span className="text-muted-foreground">Poids:</span> {formData.poids} {formData.unite}</div>
                  <div><span className="text-muted-foreground">Colis:</span> {formData.nombreColis || '-'} {formData.typeColis}</div>
                </div>
              </div>
            </div>
            
            <Separator />
            
            {/* Valeur */}
            <div>
              <h4 className="font-medium mb-2 text-primary">Valeur</h4>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div><span className="text-muted-foreground">Valeur douanière:</span> <strong>{parseFloat(formData.valeurDouaniere).toLocaleString()} MAD</strong></div>
                <div><span className="text-muted-foreground">Incoterm:</span> {formData.incoterm}</div>
              </div>
            </div>
            
            <Separator />
            
            {/* Stockage */}
            <div>
              <h4 className="font-medium mb-2 text-primary">Stockage</h4>
              <div className="text-sm">
                <div><span className="text-muted-foreground">Lieu:</span> {formData.lieuStockage}</div>
                {formData.adresseStockage && (
                  <div><span className="text-muted-foreground">Adresse:</span> {formData.adresseStockage}</div>
                )}
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPreview(false)}>
              Modifier
            </Button>
            <Button onClick={handleSubmit} disabled={createDumMutation.isPending}>
              {createDumMutation.isPending ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Enregistrement...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" />
                  Confirmer et enregistrer
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog de résultat */}
      <Dialog open={showResult} onOpenChange={setShowResult}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-green-500" />
              DUM enregistrée avec succès
            </DialogTitle>
            <DialogDescription>
              La déclaration a été créée et est en attente d'affectation
            </DialogDescription>
          </DialogHeader>
          
          {createdDum && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Numéro DUM</span>
                  <span className="text-sm font-mono">{createdDum.numeroDUM}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Importateur</span>
                  <span className="text-sm">{createdDum.importateurNom}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Marchandise</span>
                  <span className="text-sm truncate max-w-[200px]">{createdDum.descriptionMarchandise}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Statut</span>
                  <Badge variant="outline" className="bg-yellow-100 text-yellow-800">
                    En attente
                  </Badge>
                </div>
              </div>

              <div className="flex gap-2 pt-4">
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={resetForm}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Nouvelle DUM
                </Button>
                <Button 
                  className="flex-1"
                  onClick={() => window.location.href = `/dum/${createdDum.id}`}
                >
                  <Eye className="h-4 w-4 mr-2" />
                  Voir les détails
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
