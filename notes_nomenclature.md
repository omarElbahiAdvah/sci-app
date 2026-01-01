# Notes sur la nomenclature douanière marocaine

## Sources identifiées

1. **Bureau Veritas - Circulaire 6163/311** : Liste des codes SH soumis au programme de conformité
   - Catégories : Automotive, etc.
   - Codes à 10 chiffres (classification marocaine)
   - Sections et chapitres

2. **Site douane.gov.ma** : Site officiel (accès bloqué)
   - ADiL : Recherche par positions tarifaires à 10 chiffres
   - Tarif des droits de douane par sections

## Structure des codes SH marocains

- 2 chiffres : Chapitre
- 4 chiffres : Position
- 6 chiffres : Sous-position (SH international)
- 8 chiffres : Sous-position nationale
- 10 chiffres : Ligne tarifaire nationale complète

## Exemples de codes vus dans le PDF

| Catégorie | Chapitre | Section | Code SH |
|-----------|----------|---------|---------|
| Automotive | 3403 | VI | 3403190000 |
| Automotive | 4010 | VII | 4010 |
| Automotive | 4010 | VII | 40103100 |
| Automotive | 4010 | VII | 40103300 |
| Automotive | 4010 | VII | 4010390011 |
| Automotive | 4011 | VII | 401110 |
| Automotive | 4012 | VII | 4012 |
| Automotive | 4013 | VII | 4013100010 |
| Automotive | 4016 | VII | 4016930000 |
| Automotive | 4017 | VII | 4017001010 |
| Automotive | 4205 | VIII | 4205001010 |
| Automotive | 6813 | XIII | 6813200000 |

## Stratégie d'implémentation

Plutôt que de télécharger toute la nomenclature (trop volumineux), nous allons :
1. Créer une base de données des chapitres et positions principales
2. Ajouter les codes les plus utilisés pour le commerce marocain
3. Permettre l'ajout progressif via l'interface admin
4. Intégrer les contrôles requis par catégorie de produit
