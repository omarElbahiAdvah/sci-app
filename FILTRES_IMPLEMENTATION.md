# Implémentation des filtres par statut et date

## Modules concernés

### 1. Contrôle Documentaire (`/controle-documentaire`)
- **Fichier** : `client/src/pages/ControleDocumentaire.tsx`
- **Filtres disponibles** :
  - Recherche par ID contrôle ou ID DUM
  - Filtre par statut (tous, en_cours, termine)
  - Filtre par date (DateRangePicker)

### 2. Contrôle Physique (`/controle-physique`)
- **Fichier** : `client/src/pages/ControlePhysique.tsx`
- **Filtres disponibles** :
  - Recherche par ID contrôle ou ID DUM
  - Filtre par statut (tous, planifie, en_cours, termine)
  - Filtre par date (DateRangePicker)

### 3. Contrôle Analyse (`/controle-analyse`)
- **Fichier** : `client/src/pages/ControleAnalyse.tsx`
- **Filtres disponibles** :
  - Recherche par ID, DUM ou laboratoire
  - Filtre par statut (tous, en_attente, en_cours, termine)
  - Filtre par date (DateRangePicker)

### 4. Mise en Conformité (`/mise-en-conformite`)
- **Fichier** : `client/src/pages/MiseEnConformite.tsx`
- **Filtres disponibles** :
  - Recherche textuelle
  - Filtre par statut (tous, en_cours, conforme, non_conforme)
  - Filtre par type de non-conformité
  - Filtre par date (DateRangePicker)

## Composant DateRangePicker

- **Fichier** : `client/src/components/ui/date-range-picker.tsx`
- **Props** :
  - `dateFrom` : Date de début
  - `dateTo` : Date de fin
  - `onDateFromChange` : Callback pour changement date début
  - `onDateToChange` : Callback pour changement date fin
  - `placeholder` : Texte par défaut
  - `className` : Classes CSS additionnelles

## Fonctionnalités

1. **Sélection de période** : Deux calendriers côte à côte pour sélectionner date début et date fin
2. **Raccourcis rapides** : "7 derniers jours" et "30 derniers jours"
3. **Bouton Effacer** : Réinitialise les deux dates
4. **Affichage dynamique** : Le bouton affiche la période sélectionnée ou "Filtrer par date"
5. **Bouton X** : Permet d'effacer rapidement les dates depuis le bouton principal

## Logique de filtrage

```typescript
// Filtre par date
let matchesDate = true;
if (dateFrom || dateTo) {
  const itemDate = new Date(item.createdAt);
  if (dateFrom && itemDate < dateFrom) matchesDate = false;
  if (dateTo) {
    const dateToEnd = new Date(dateTo);
    dateToEnd.setHours(23, 59, 59, 999);
    if (itemDate > dateToEnd) matchesDate = false;
  }
}

return matchesSearch && matchesStatut && matchesDate;
```
