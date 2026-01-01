import * as React from "react";
import { useState, useRef, useEffect, useCallback } from "react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Check, ChevronDown, Search, X, Loader2 } from "lucide-react";

export interface AutocompleteOption {
  value: string;
  label: string;
  description?: string;
  keywords?: string[];
  badge?: string;
  icon?: React.ReactNode;
}

interface AutocompleteProps {
  options: AutocompleteOption[];
  value?: string;
  onChange: (value: string) => void;
  onSearch?: (query: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  inputClassName?: string;
  emptyMessage?: string;
  loading?: boolean;
  maxResults?: number;
  showBadge?: boolean;
  allowCustomValue?: boolean;
  onBlur?: () => void;
  error?: boolean;
}

export function Autocomplete({
  options,
  value = "",
  onChange,
  onSearch,
  placeholder = "Rechercher...",
  disabled = false,
  className,
  inputClassName,
  emptyMessage = "Aucun résultat trouvé",
  loading = false,
  maxResults = 10,
  showBadge = true,
  allowCustomValue = true,
  onBlur,
  error = false,
}: AutocompleteProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState(value);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Synchroniser inputValue avec value externe
  useEffect(() => {
    setInputValue(value);
  }, [value]);

  // Fermer le dropdown quand on clique ailleurs
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        if (onBlur) onBlur();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onBlur]);

  // Filtrer les options
  const filteredOptions = React.useMemo(() => {
    if (!inputValue.trim()) {
      return options.slice(0, maxResults);
    }

    const query = inputValue.toLowerCase().trim();
    const filtered = options.filter((option) => {
      const searchText = `${option.value} ${option.label} ${option.description || ""} ${option.keywords?.join(" ") || ""}`.toLowerCase();
      return searchText.includes(query) || 
             query.split(" ").every(word => searchText.includes(word));
    });

    return filtered.slice(0, maxResults);
  }, [options, inputValue, maxResults]);

  // Gérer la saisie
  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setInputValue(newValue);
    setIsOpen(true);
    setHighlightedIndex(-1);
    
    if (onSearch) {
      onSearch(newValue);
    }
    
    if (allowCustomValue) {
      onChange(newValue);
    }
  }, [onChange, onSearch, allowCustomValue]);

  // Sélectionner une option
  const handleSelect = useCallback((option: AutocompleteOption) => {
    setInputValue(option.value);
    onChange(option.value);
    setIsOpen(false);
    setHighlightedIndex(-1);
    inputRef.current?.blur();
  }, [onChange]);

  // Navigation au clavier
  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen && e.key === "ArrowDown") {
      setIsOpen(true);
      return;
    }

    if (!isOpen) return;

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setHighlightedIndex((prev) => 
          prev < filteredOptions.length - 1 ? prev + 1 : prev
        );
        break;
      case "ArrowUp":
        e.preventDefault();
        setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : -1));
        break;
      case "Enter":
        e.preventDefault();
        if (highlightedIndex >= 0 && highlightedIndex < filteredOptions.length) {
          handleSelect(filteredOptions[highlightedIndex]);
        }
        break;
      case "Escape":
        setIsOpen(false);
        setHighlightedIndex(-1);
        break;
      case "Tab":
        setIsOpen(false);
        if (onBlur) onBlur();
        break;
    }
  }, [isOpen, filteredOptions, highlightedIndex, handleSelect, onBlur]);

  // Scroll vers l'élément surligné
  useEffect(() => {
    if (highlightedIndex >= 0 && listRef.current) {
      const highlightedElement = listRef.current.children[highlightedIndex] as HTMLElement;
      if (highlightedElement) {
        highlightedElement.scrollIntoView({ block: "nearest" });
      }
    }
  }, [highlightedIndex]);

  // Effacer la valeur
  const handleClear = useCallback(() => {
    setInputValue("");
    onChange("");
    inputRef.current?.focus();
  }, [onChange]);

  // Trouver l'option sélectionnée pour afficher le badge
  const selectedOption = options.find(opt => opt.value === value);

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground pointer-events-none" />
        <Input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsOpen(true)}
          placeholder={placeholder}
          disabled={disabled}
          className={cn(
            "pl-9 pr-8",
            error && "border-red-500 focus-visible:ring-red-500",
            inputClassName
          )}
        />
        {loading ? (
          <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-muted-foreground" />
        ) : inputValue ? (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        ) : (
          <ChevronDown className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground pointer-events-none" />
        )}
      </div>

      {/* Badge de l'option sélectionnée */}
      {showBadge && selectedOption?.badge && value && (
        <Badge variant="secondary" className="mt-1 text-xs">
          {selectedOption.badge}
        </Badge>
      )}

      {/* Dropdown des options */}
      {isOpen && (
        <ul
          ref={listRef}
          className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-md border bg-popover p-1 text-popover-foreground shadow-md"
        >
          {loading ? (
            <li className="flex items-center justify-center py-6 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
              Chargement...
            </li>
          ) : filteredOptions.length === 0 ? (
            <li className="py-6 text-center text-sm text-muted-foreground">
              {emptyMessage}
            </li>
          ) : (
            filteredOptions.map((option, index) => (
              <li
                key={option.value}
                onClick={() => handleSelect(option)}
                className={cn(
                  "relative flex cursor-pointer select-none items-center rounded-sm px-2 py-2 text-sm outline-none transition-colors",
                  highlightedIndex === index && "bg-accent text-accent-foreground",
                  value === option.value && "bg-accent/50"
                )}
                onMouseEnter={() => setHighlightedIndex(index)}
              >
                {option.icon && (
                  <span className="mr-2 flex-shrink-0">{option.icon}</span>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium font-mono">{option.value}</span>
                    {option.badge && (
                      <Badge variant="outline" className="text-xs">
                        {option.badge}
                      </Badge>
                    )}
                  </div>
                  {option.label && option.label !== option.value && (
                    <p className="text-xs text-muted-foreground truncate">
                      {option.label}
                    </p>
                  )}
                  {option.description && (
                    <p className="text-xs text-muted-foreground truncate">
                      {option.description}
                    </p>
                  )}
                </div>
                {value === option.value && (
                  <Check className="h-4 w-4 flex-shrink-0 text-primary ml-2" />
                )}
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}

// Composant spécialisé pour les codes SH
interface CodeSHAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  error?: boolean;
  disabled?: boolean;
  className?: string;
}

export function CodeSHAutocomplete({
  value,
  onChange,
  onBlur,
  error,
  disabled,
  className,
}: CodeSHAutocompleteProps) {
  const [options, setOptions] = useState<AutocompleteOption[]>([]);
  const [loading, setLoading] = useState(false);

  // Charger les données de codes SH
  useEffect(() => {
    import("@shared/data/codesSH").then(({ chapitresSH, positionsSH }) => {
      const allOptions: AutocompleteOption[] = [
        ...chapitresSH.map(item => ({
          value: item.code,
          label: item.description,
          description: `Chapitre ${item.chapitre}`,
          keywords: item.keywords,
          badge: "Chapitre",
        })),
        ...positionsSH.map(item => ({
          value: item.code,
          label: item.description,
          description: `Position - Chapitre ${item.chapitre}`,
          keywords: item.keywords,
          badge: "Position",
        })),
      ];
      setOptions(allOptions);
    });
  }, []);

  return (
    <Autocomplete
      options={options}
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      error={error}
      disabled={disabled}
      className={className}
      placeholder="Rechercher un code SH..."
      emptyMessage="Aucun code SH trouvé"
      maxResults={15}
      allowCustomValue={true}
    />
  );
}

// Composant spécialisé pour les pays
interface PaysAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  error?: boolean;
  disabled?: boolean;
  className?: string;
}

export function PaysAutocomplete({
  value,
  onChange,
  onBlur,
  error,
  disabled,
  className,
}: PaysAutocompleteProps) {
  const [options, setOptions] = useState<AutocompleteOption[]>([]);

  // Charger les données de pays
  useEffect(() => {
    import("@shared/data/pays").then(({ listePays, paysFrequents }) => {
      // Trier: pays fréquents en premier
      const sortedPays = [...listePays].sort((a, b) => {
        const aFrequent = paysFrequents.includes(a.code) ? 0 : 1;
        const bFrequent = paysFrequents.includes(b.code) ? 0 : 1;
        if (aFrequent !== bFrequent) return aFrequent - bFrequent;
        return a.nom.localeCompare(b.nom);
      });

      const allOptions: AutocompleteOption[] = sortedPays.map(pays => ({
        value: pays.code,
        label: pays.nom,
        description: pays.region,
        keywords: pays.keywords,
        badge: pays.region,
      }));
      setOptions(allOptions);
    });
  }, []);

  return (
    <Autocomplete
      options={options}
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      error={error}
      disabled={disabled}
      className={className}
      placeholder="Rechercher un pays..."
      emptyMessage="Aucun pays trouvé"
      maxResults={15}
      allowCustomValue={false}
    />
  );
}
