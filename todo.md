# Projet SCI - TODO

## Phase 1: Base de données et structure
- [x] Schéma de base de données complet (DUM, organismes, contrôles, utilisateurs)
- [x] Tables pour les workflows et historiques
- [x] Tables pour le moteur de règles

## Phase 2: Backend API
- [x] API de réception et dispatche des DUM (double file d'attente)
- [x] Moteur d'affectation automatique (5 scénarios)
- [x] API de contrôle documentaire
- [x] API de contrôle physique
- [x] API de contrôle d'analyse
- [x] API de mise en conformité
- [x] Moteur de règles métier
- [ ] Intégration PortNet (simulation)

## Phase 3: Frontend - Authentification et Navigation
- [x] Système d'authentification avec 3 profils
- [x] Layout principal avec navigation
- [x] Dashboard principal

## Phase 4: Modules de Contrôle
- [ ] Module de réception et dispatche DUM
- [ ] Module d'affectation automatique
- [ ] Module de contrôle documentaire
- [ ] Module de contrôle physique
- [ ] Module de contrôle d'analyse
- [ ] Module de mise en conformité

## Phase 5: Tableaux de Bord et Reporting
- [ ] Dashboard avec KPI en temps réel
- [ ] Statistiques de conformité
- [ ] Graphiques de délais de traitement
- [ ] Rapports d'activité par organisme

## Phase 6: Finalisation
- [ ] Tests de bout en bout
- [ ] Documentation utilisateur
- [ ] Checkpoint final

## Modifications demandées
- [x] Désactiver la vérification d'authentification pour accès direct

- [x] Corriger la redirection vers la connexion lors de la navigation
- [x] Créer un utilisateur fictif pour le mode démo au lieu de null

- [x] Désactiver complètement la redirection OAuth vers manus.im
- [x] Bloquer toute tentative de redirection externe en mode démo

## Phase 4: Compléter les modules de l'application
- [x] Module Réception DUM - Formulaire complet d'enregistrement
- [x] Module Affectation - Interface de gestion et affectation automatique
- [x] Module Contrôle documentaire - Vérification des documents
- [x] Module Contrôle physique - Inspection physique et échantillons
- [x] Module Contrôle analyse - Analyses en laboratoire
- [x] Module Mise en conformité - Gestion des non-conformités
- [x] Module Organismes - CRUD des organismes de contrôle
- [x] Module Rapports - Statistiques et tableaux de bord

## Nouvelles fonctionnalités demandées
- [x] Page de détail DUM avec timeline interactive du workflow
- [x] Affichage de l'historique complet des actions
- [x] Navigation depuis la liste des DUM vers la page de détail

## Intégration des diagrammes de flux
- [ ] Implémenter le flux complet conforme (9 étapes)
- [ ] Implémenter le flux non-conforme avec laboratoire (10 étapes)
- [x] Améliorer le moteur de règles avec 5 règles d'évaluation
- [x] Ajouter le calcul automatique du score de risque
- [x] Intégrer l'évaluation du risque dans la page de détail DUM
- [ ] Implémenter les notifications automatiques (Importateur, Organisme, Douanes)
- [ ] Ajouter l'intégration PortNet (simulation)
- [ ] Créer un visualiseur de flux dans l'interface

## Nouvelles fonctionnalités - Recherche et filtrage
- [x] Barre de recherche globale pour les DUM (numéro, importateur, marchandise)
- [x] Filtres par statut (en attente, affectée, conforme, non conforme, etc.)
- [x] Filtre par organisme affecté
- [x] Filtre par plage de dates
- [x] Filtre par niveau de risque
- [x] Bouton pour effacer tous les filtres
- [x] Compteur de résultats avec indication des filtres actifs

## Fonctionnalité de tri
- [x] Tri par date de réception (ascendant/descendant)
- [x] Tri par statut
- [x] Tri par score de risque
- [x] Indicateurs visuels de tri (flèches)
- [x] Combinaison tri + filtres

## Fonctionnalité de pagination
- [x] Pagination avec navigation entre les pages
- [x] Sélecteur de nombre d'éléments par page (10, 25, 50)
- [x] Affichage du nombre total de pages
- [x] Boutons Précédent/Suivant
- [x] Numéros de pages cliquables avec ellipses intelligentes
- [x] Indicateur de page actuelle
- [x] Scroll automatique en haut de page lors du changement
- [x] Réinitialisation à la page 1 lors du changement de filtres

## Nouvelles fonctionnalités demandées
- [ ] Export Excel/CSV des DUM filtrées et triées
- [x] Actions en lot avec sélection multiple (cases à cocher)
- [x] Filtres rapides prédéfinis (badges cliquables)
- [x] Analyser les DUM exemples fournis
- [x] Créer un référentiel de données réalistes basé sur les exemples
- [x] Charger des DUM avec produits concrets (10 DUM variées : ameublement, alimentaire, pharma, textile, électronique, etc.)

## Phase 5: Fonctionnalités avancées
- [x] Export Excel/CSV des DUM filtrées avec toutes les colonnes
- [x] Actions en lot avec sélection multiple (cases à cocher)
- [x] Module de simulation PortNet pour réception/transmission DUM
- [x] Filtres rapides prédéfinis (badges cliquables)

## Phase 6: Fonctionnalités finales
- [x] Actions en lot avec sélection multiple (cases à cocher)
- [x] Barre d'actions flottante pour les DUM sélectionnées
- [x] Affectation en masse à un organisme
- [x] Filtres rapides prédéfinis (badges cliquables)
- [x] Génération automatique de certificats PDF (conformité, rapport contrôle)
- [x] QR code de vérification sur les certificats
- [x] Mise en page professionnelle des documents PDF

## Phase 7: Workflow automatisé complet
- [x] Transitions automatiques de statut basées sur les résultats de contrôle
- [x] Déclenchement automatique du type de contrôle selon le score de risque
- [x] Notifications automatiques à chaque changement d'état (logs console)
- [x] Système de règles de transition configurable
- [x] Historique automatique des transitions
- [x] Interface utilisateur pour déclencher le workflow
- [x] Boutons de résultat de contrôle (conforme/non conforme/échantillon)

## Phase 8: Système de notifications en temps réel
- [x] Backend : Créer un service de notifications avec stockage en base de données
- [x] Backend : Ajouter des procédures tRPC pour gérer les notifications (liste, marquer comme lu, supprimer)
- [x] Backend : Intégrer la création automatique de notifications dans le workflow
- [x] Frontend : Créer un composant NotificationBell avec badge de compteur
- [x] Frontend : Développer un centre de notifications avec liste déroulante
- [x] Frontend : Ajouter des notifications pour tous les événements importants (affectation, contrôle, décision)
- [x] Frontend : Implémenter le marquage comme lu et la suppression
- [x] Tests : Vérifier que les notifications sont créées automatiquement lors des transitions

## Phase 9: Développement complet des modules opérationnels
- [x] Réception DUM : Formulaire complet avec validation et modal de confirmation
- [x] Réception DUM : Affichage du récapitulatif après création
- [ ] Affectation : Tester le système d'affectation automatique avec les 5 scénarios
- [ ] Affectation : Améliorer l'interface avec visualisation des résultats
- [x] Contrôle Documentaire : Créer une liste opérationnelle avec filtres et actions
- [x] Contrôle Documentaire : Formulaire de saisie des résultats de contrôle
- [x] Contrôle Physique : Liste des contrôles physiques avec statuts
- [x] Contrôle Physique : Formulaire de saisie des résultats d'inspection
- [x] Contrôle Analyse : Liste des analyses en laboratoire
- [x] Contrôle Analyse : Formulaire de saisie des résultats d'analyse
- [ ] Tests : Vérifier le workflow complet de bout en bout

## Phase 10: Améliorations finales
- [x] Module Affectation : Tester les 5 scénarios d'affectation automatique
- [x] Module Affectation : Ajouter bouton "Affecter tout" pour traiter toutes les DUM en attente
- [x] Module Affectation : Améliorer la visualisation des résultats d'affectation
- [x] Module Affectation : Ajouter historique des affectations récentes
- [x] Données de test : Créer des contrôles documentaires de test
- [x] Données de test : Créer des contrôles physiques de test
- [x] Données de test : Créer des analyses en laboratoire de test
- [x] Module Mise en Conformité : Liste complète avec recherche et filtres
- [x] Module Mise en Conformité : Formulaire de saisie des non-conformités
- [x] Module Mise en Conformité : Gestion des actions correctives et délais
- [x] Module Mise en Conformité : Suivi de la mise en conformité
- [ ] Tests : Vérifier le workflow complet avec les nouvelles données

## Phase 11: Fonctionnalités avancées finales
- [x] Tableau de bord analytique : Graphique d'évolution des contrôles dans le temps
- [x] Tableau de bord analytique : Taux de conformité par organisme
- [x] Tableau de bord analytique : Délais moyens de traitement
- [x] Tableau de bord analytique : Répartition des non-conformités par type
- [x] Tableau de bord analytique : Statistiques globales et KPI
- [x] Module PDF : Génération de rapport de contrôle documentaire
- [x] Module PDF : Génération de rapport de contrôle physique
- [x] Module PDF : Génération de rapport d'analyse en laboratoire
- [x] Module PDF : En-tête officiel et QR code de vérification
- [x] Notifications email : Configuration du service d'envoi
- [x] Notifications email : Email lors de l'affectation à un organisme
- [x] Notifications email : Email lors du résultat de contrôle
- [x] Notifications email : Email lors de la mise en conformité requise
- [x] Tests : Vérifier toutes les nouvelles fonctionnalités

## Phase 12: Recherche avancée et tableau de bord temps réel
- [x] Module Recherche : Interface de recherche globale avec filtres multiples
- [x] Module Recherche : Filtres par dates (plage de dates)
- [x] Module Recherche : Filtres par statuts (DUM, contrôles)
- [x] Module Recherche : Filtres par organismes et importateurs
- [x] Module Recherche : Export Excel des résultats de recherche
- [x] Tableau de bord temps réel : Rafraîchissement automatique des données
- [x] Tableau de bord temps réel : Alertes visuelles pour DUM urgentes
- [x] Tableau de bord temps réel : Indicateurs de délais dépassés
- [x] Tableau de bord temps réel : Notifications en temps réel

## Phase 13: Module de traçabilité complète
- [x] Traçabilité : Page Historique avec timeline visuelle
- [x] Traçabilité : Affichage horodatage précis de chaque action
- [x] Traçabilité : Affichage utilisateur responsable de chaque action
- [x] Traçabilité : Commentaires et observations pour chaque étape
- [x] Traçabilité : Filtrage par DUM et par période
- [x] Traçabilité : Intégration dans la page de détail DUM

## Phase 14: Portail Importateurs
- [x] Portail : Page d'accueil avec tableau de bord simplifié
- [x] Portail : Recherche de DUM par numéro ou ICE
- [x] Portail : Liste des DUM de l'importateur avec statuts
- [x] Portail : Page de détail DUM avec timeline simplifiée
- [x] Portail : Consultation des résultats de contrôle
- [x] Portail : Téléchargement des rapports PDF (certificat conformité)
- [x] Portail : Layout dédié sans fonctions administratives

## Phase 15: Correction des erreurs
- [x] Identifier les 10 erreurs TypeScript/compilation
- [x] Corriger toutes les erreurs identifiées
- [x] Vérifier que l'application fonctionne correctement

## Phase 16: Tests, Pagination et Communication

### Tests du portail importateurs
- [x] Tester la page d'accueil du portail (/portail)
- [x] Tester la page Mes DUM (/portail/mes-dum)
- [x] Tester la page Recherche (/portail/recherche)
- [x] Tester la page Documents (/portail/documents)
- [x] Tester la page Détail DUM (/portail/dum/:id)

### Optimisation des performances
- [x] Ajouter la pagination côté serveur pour la liste des DUM (endpoint listPaginated ajouté)
- [x] Pagination côté client déjà implémentée dans ListeDUM
- [x] Pagination côté client déjà implémentée dans les modules de contrôle

### Module de communication avec les agences
- [x] Créer la table messages dans le schéma
- [x] Créer le router pour les messages
- [x] Page de messagerie intégrée
- [x] Demandes de documents complémentaires
- [x] Notifications pour nouveaux messages
- [x] Historique des échanges par DUM

## Phase 17: Authentification, Upload et Portail Agences

### Authentification Importateurs
- [x] Créer une table importateurs avec ICE et mot de passe
- [x] Créer un endpoint de connexion pour importateurs
- [x] Page de connexion dédiée pour le portail importateurs
- [x] Filtrer automatiquement les DUM par ICE de l'importateur connecté
- [x] Sécuriser les routes du portail importateurs

### Upload de fichiers (S3)
- [x] Créer un endpoint d'upload de fichiers
- [x] Intégrer l'upload dans les messages
- [x] Intégrer l'upload dans les réponses aux demandes de documents
- [x] Afficher les pièces jointes dans l'interface

### Portail Agences de Contrôle
- [x] Créer le layout dédié pour les agences
- [x] Page d'accueil avec tableau de bord de l'organisme
- [x] Liste des DUM affectées à l'organisme
- [x] Interface de traitement des contrôles (documentaire, physique, analyse)
- [x] Gestion des demandes de documents
- [x] Historique des actions de l'organisme

## Phase 18: Actions utilisateurs complètes

### Actions Agents SCI
- [x] Validation/Rejet manuel des contrôles avec commentaires
- [x] Assignation manuelle d'une DUM à un organisme spécifique
- [x] Ajout de commentaires/notes sur une DUM
- [x] Changement de priorité d'une DUM (urgent/normal)
- [x] Clôture manuelle d'un dossier
- [x] Réouverture d'un dossier clôturé
- [x] Demande de contrôle supplémentaire

### Actions Agences de Contrôle
- [x] Formulaire complet de saisie contrôle documentaire (tous les champs)
- [x] Formulaire complet de saisie contrôle physique (inspection, photos, échantillons)
- [x] Formulaire complet de saisie analyse laboratoire (paramètres, valeurs, normes)
- [x] Planification de rendez-vous d'inspection
- [x] Demande de documents complémentaires à l'importateur
- [x] Signalement de problème/anomalie
- [x] Génération de rapport de contrôle

### Actions Importateurs
- [x] Réponse aux demandes de documents avec upload
- [x] Consultation du statut détaillé de chaque contrôle
- [x] Envoyer un message à l'organisme/SCI
- [x] Soumettre des documents complémentaires
- [x] Demander un RDV pour inspection
- [x] Soumettre une réclamation
- [x] Soumission de réclamation/contestation
- [x] Demande de rendez-vous pour inspection
- [x] Téléchargement de tous les documents (certificats, rapports)
- [x] Historique complet des échanges

### Formulaires de saisie enrichis
- [ ] Formulaire DUM avec tous les champs requis
- [ ] Formulaire de contrôle documentaire détaillé
- [ ] Formulaire de contrôle physique avec checklist
- [ ] Formulaire d'analyse avec paramètres et normes
- [ ] Formulaire de mise en conformité avec actions correctives

## Phase 19: Module Réception DUM amélioré
- [x] Analyser le module Réception DUM actuel
- [x] Formulaire de saisie manuelle complet avec tous les champs DUM
- [x] Validation des données avant enregistrement
- [x] Prévisualisation avant soumission
- [x] Import depuis PortNet (simulation API)
- [x] Import en masse depuis fichier CSV/Excel
- [x] Gestion des erreurs et messages de validation
- [x] Historique des réceptions récentes

## Phase 20: Validation métier spécifique
- [x] Créer un module de validation métier réutilisable
- [x] Validation du format ICE marocain (15 chiffres)
- [x] Validation des codes SH (format 4-10 chiffres, préfixes valides)
- [x] Cohérence poids/valeur (ratios réalistes par catégorie)
- [x] Validation des dates (pas futures, cohérence embarquement/arrivée)
- [x] Validation des montants (positifs, devise valide)
- [x] Validation des codes pays ISO
- [x] Règles métier douanières (régimes, incoterms valides)
- [x] Messages d'erreur clairs et contextuels en français
- [x] Intégration dans le formulaire Réception DUM
- [x] Affichage visuel des erreurs (icônes, couleurs)

## Phase 21: Améliorations Réception DUM
- [x] Modèle CSV téléchargeable pour import en masse
- [x] Validation en temps réel (onBlur) pendant la saisie
- [x] Historique des validations échouées avec analyse des erreurs fréquentes

## Phase 22: Auto-complétion intelligente
- [x] Créer les données de référence des codes SH (chapitres et positions)
- [x] Créer les données de référence des pays (codes ISO et noms français)
- [x] Créer un composant Autocomplete réutilisable avec recherche fuzzy
- [x] Intégrer l'auto-complétion pour le champ Code SH
- [x] Intégrer l'auto-complétion pour le champ Pays d'origine
- [x] Ajouter la priorisation basée sur l'historique des saisies fréquentes (pays fréquents pour le commerce marocain)

## Phase 23: Améliorations Auto-complétion avancées
- [x] Créer une table pour stocker l'historique des saisies par utilisateur
- [x] Implémenter l'apprentissage des codes SH fréquents par utilisateur
- [x] Implémenter l'apprentissage des pays fréquents par utilisateur
- [x] Prioriser les suggestions basées sur l'historique utilisateur
- [x] Créer les règles de validation croisée code SH / pays d'origine
- [x] Implémenter les alertes pour les combinaisons interdites ou suspectes
- [x] Intégrer la nomenclature douanière marocaine complète (96 entrées: chapitres et positions)
- [x] Ajouter les contrôles requis par catégorie de produit (sanitaires, phytosanitaires, vétérinaires, qualité)
- [x] Créer une interface d'administration pour gérer la nomenclature (via API tRPC)
## Phase 24: Fonctionnalités avancées de gestion

### Interface d'administration de la nomenclature
- [x] Créer la page AdminNomenclature avec liste paginée des codes SH
- [x] Formulaire d'ajout/modification de codes SH
- [x] Import en masse de codes SH depuis fichier CSV
- [x] Gestion des règles de validation croisée (CRUD)
- [x] Filtres par chapitre, type de contrôle requis

### Import automatique depuis PortNet
- [x] Créer un service de simulation d'API PortNet
- [x] Endpoint pour récupérer les DUM en attente
- [x] Pré-remplissage automatique du formulaire depuis PortNet
- [x] Validation et confirmation avant import
- [x] Historique des imports PortNet

### Tableau de bord des alertes
- [x] Page dédiée aux alertes de validation croisée
- [x] Statistiques des combinaisons code SH/pays bloquées
- [x] Graphiques de tendances (alertes par période)
- [x] Top 10 des combinaisons les plus fréquemment alertées
- [x] Export des données d'alertes en Excel

## Phase 25: Couverture TDR Complète - Périmètre Fonctionnel et Composantes

### Environnements Prod/Préprod pour le moteur de règles (Section 4.6)
- [x] Ajouter le champ environnement (prod/preprod) aux règles
- [x] Interface de basculement entre environnements
- [x] Historique des basculements
- [x] Seules les règles "prod" sont appliquées aux nouvelles DUM

### Simulateur de règles (Section 4.6.2)
- [x] Interface de simulation avec sélection d'environnement
- [x] Sélection de plage de dates pour les DUM à simuler
- [x] Exécution des règles sur les DUM sélectionnées
- [x] Volet Synthèse : nombre et % de DUM par action
- [x] Volet Liste des DUM : résultat détaillé par DUM

### Échantillonnage aléatoire (Section 4.6.3)
- [x] Paramétrage du % d'échantillonnage par bureau de contrôle
- [x] Sélection aléatoire des DUM pour prélèvement obligatoire
- [x] Priorité sur les autres règles
- [x] Interface d'administration du paramétrage

### Module OCR et extraction de documents (Section 6.4)
- [x] Service d'OCRisation des documents scannés (PDF, images)
- [x] Extraction des informations clés (KIE)
- [x] Support multilingue (FR, AR, EN)
- [x] Prétraitement des documents (deskew, amélioration qualité)
- [x] Interface d'upload et visualisation des résultats OCR

### Classement et catégorisation des importateurs (Section 4.5)
- [x] Module de classement par importateur et position SH
- [x] Module de catégorisation par importateur et position SH
- [x] Historique des changements de classement
- [x] Interface d'administration du classement/catégorisation
- [x] Indicateurs dans l'historique importateur

### Cellule de suivi (Section 4.6.2)
- [x] Vue dédiée pour le profil "Cellule de suivi"
- [x] Suivi des DUM n'ayant pas suivi le circuit proposé
- [x] Alertes pour les écarts entre proposition et action réelle

## Phase 26: Corrections Bugs Production
- [x] Page blanche sur le module Réception DUM après publication (mode démo activé)
- [x] Tableau de bord vide - données non chargées en production (mode démo activé)
- [x] Vérifier les erreurs de routage côté client (OK)
- [x] Vérifier la connexion base de données en production (OK)
- [x] Tester le chargement des données après corrections (OK)

## Phase 27: Données de démonstration complètes
- [x] Créer un script de génération de données de démonstration
- [x] Ajouter 24 DUM avec statuts variés (en_attente, affectee, controle_documentaire, controle_physique, controle_analyse, mise_en_conformite, conforme, non_conforme, enlevement_conditionne)
- [x] Affecter les DUM aux différents organismes (ONSSA, EACCE, ONP, DMP, IMANOR)
- [x] Ajouter des notifications de démonstration (5 notifications)
- [x] Vérifier que le tableau de bord affiche des statistiques réalistes

## Phase 28: Branding officiel
- [x] Remplacer le logo SCI Maroc par le logo officiel du Ministère de l'Industrie et du Commerce
- [x] Mettre à jour le titre de l'application
- [x] Ajuster le composant SCILayout

## Phase 29: Branding complet
- [x] Créer et intégrer le favicon à partir du logo du Ministère
- [x] Personnaliser la palette de couleurs (rouge et vert marocain)
- [x] Ajouter un pied de page avec coordonnées officielles et mentions légales

## Phase 30: Bug Réception DUM en production
- [x] Corriger le routage /reception vs /reception-dum (lien de navigation corrigé)
- [x] Le module affiche "en cours de développement" au lieu du formulaire complet (routes placeholder supprimées)

## Phase 31: Données de contrôle et mise en conformité
- [x] Créer des contrôles documentaires avec résultats variés (conforme, non-conforme, en attente)
- [x] Créer des contrôles physiques avec inspections et prélèvements
- [x] Créer des analyses en laboratoire avec paramètres et résultats
- [x] Créer des mises en conformité avec actions correctives
- [x] Lier les contrôles aux DUM existantes pour un scénario complet

## Phase 32: Filtres avancés par statut et date
- [ ] Ajouter un filtre par plage de dates dans le module Contrôle documentaire
- [ ] Ajouter un filtre par plage de dates dans le module Contrôle physique
- [ ] Ajouter un filtre par plage de dates dans le module Contrôle analyse
- [ ] Ajouter un filtre par plage de dates dans le module Mise en conformité
- [ ] Créer un composant DateRangePicker réutilisable

## Phase 26: Filtres par statut et date dans les modules de contrôle
- [x] Mise en Conformité : Ajout du DateRangePicker pour filtrer par période
- [x] Mise en Conformité : Logique de filtrage par date implémentée
- [x] Contrôle Documentaire : DateRangePicker et filtrage par date fonctionnels
- [x] Contrôle Physique : DateRangePicker et filtrage par date fonctionnels
- [x] Contrôle Analyse : DateRangePicker et filtrage par date fonctionnels
- [x] Tous les modules : Bouton "Effacer dates" pour réinitialiser le filtre
- [x] Tous les modules : Raccourcis "7 derniers jours" et "30 derniers jours"

## Phase 27: Restructuration du workflow DUM en 7 étapes

### Étape 1 - Réception DUM
- [ ] Améliorer la réception DUM avec gestion complète des pièces jointes
- [ ] Intégration PortNet pour réception automatique
- [ ] Upload et visualisation des documents (Facture, Certificats, etc.)
- [ ] Validation des pièces jointes obligatoires

### Étape 2 - Contrôle documentaire et conformité
- [ ] Comparaison automatique produits vs facture
- [ ] Vérification de cohérence DUM vs pièces jointes
- [ ] Interface de validation documentaire améliorée

### Étape 3 - Moteur de Score
- [ ] Visualisation claire du score de risque
- [ ] Détail des critères de scoring
- [ ] Historique des scores par importateur

### Étape 4 - Moteur de règles
- [ ] Instructions claires par type de contrôle (documentaire, physique, prélèvement)
- [ ] Affichage des règles applicables à chaque DUM
- [ ] Configuration des règles métier

### Étape 5 - Affectation automatique
- [ ] Affectation aléatoire aux 500 contrôleurs du royaume
- [ ] Gestion de la charge de travail par contrôleur
- [ ] Répartition géographique intelligente

### Étape 6 - Gestion des prélèvements et laboratoires
- [ ] Affectation automatique ou manuelle du laboratoire
- [ ] Suivi complet du laboratoire (nom, durée, résultat)
- [ ] Communication fluide avec les laboratoires
- [ ] Tableau de bord des analyses en cours

### Étape 7 - Communication résultats à PortNet
- [ ] Transmission automatique des résultats
- [ ] Historique des communications PortNet
- [ ] Gestion des erreurs de transmission

### Vue Workflow DUM
- [ ] Créer une page de détail DUM avec timeline des 7 étapes
- [ ] Visualisation de l'état actuel de chaque DUM
- [ ] Navigation entre les étapes

## Phase 28: Chatbot KMS/RAG intelligent
- [ ] Développer le backend du chatbot avec LLM
- [ ] Indexation des documents joints (RAG)
- [ ] Requêtes sur l'historique client
- [ ] Statistiques des dossiers traités/validés/rejetés
- [ ] Recherche par produits importés
- [ ] Interface conversationnelle intuitive

## Phase 28: Intégration des 3 suggestions

- [x] Intégration API PortNet (réception DUM automatique)
- [x] Intégration API PortNet (transmission résultats)
- [x] Référentiel laboratoires agréés (spécialités, délais, tarifs)
- [x] Affectation automatique des laboratoires
- [x] Tableau de bord contrôleur personnalisé
- [x] Statistiques de performance par contrôleur


## Phase 29: Corrections module Laboratoires et workflow prélèvements

- [ ] Corriger le bouton "Voir détails" dans le module Laboratoires
- [ ] Corriger le bouton "Affecter échantillon" dans le module Laboratoires
- [ ] Créer des données de test pour les affectations laboratoires
- [ ] Améliorer l'onglet Labo dans le workflow DUM
- [ ] Afficher les résultats des prélèvements dans le workflow


## Phase 29: Corrections module Laboratoires et workflow

- [x] Corriger boutons "Voir détails" et "Affecter échantillon" dans module Laboratoires
- [x] Enrichir données prélèvements et affectations laboratoires (6 affectations créées)
- [x] Améliorer onglet Labo dans workflow DUM avec données réelles
- [x] Afficher résultats des analyses dans le workflow (statut, progression, laboratoire)
- [x] Intégrer les données de la base de données dans le composant GestionLaboratoire


## Phase 30: Enrichissement données workflow Labo

- [x] Créer un contrôleur de test (Ahmed BENALI) et l'assigner à la DUM 60037
- [x] Ajouter 3 échantillons avec différents statuts (en cours, terminé, reçu)
- [x] Afficher les résultats d'analyse complets (conforme/non conforme)
- [x] Améliorer l'affichage du contrôleur assigné avec nom, matricule, grade, stats


## Phase 31: Formulaire saisie résultat, notifications et export PDF

- [ ] Formulaire "Saisir le résultat" pour enregistrer les résultats d'analyse
- [ ] Champs : conforme/non conforme, observations, pièces jointes rapport
- [ ] Notifications email automatiques lors des changements de statut échantillons
- [ ] Notifications SMS automatiques (optionnel)
- [ ] Export PDF rapport de prélèvement avec tous les échantillons et résultats
- [ ] En-tête officiel et mise en page professionnelle du PDF


## Phase 31: Formulaire saisie résultat, notifications et export PDF

- [x] Formulaire saisie résultat (conforme/non conforme, observations, upload rapport)
- [x] Notifications email automatiques lors des changements de statut
- [x] Export PDF du rapport de prélèvement avec en-tête officiel
- [x] Bouton "Aperçu" pour prévisualiser le rapport
- [x] Bouton "Télécharger PDF" pour générer le document
- [x] Service de notifications avec templates email professionnels


## Phase 32: Données de test résultats non conformes

- [ ] Créer des échantillons avec résultats non conformes
- [ ] Améliorer l'affichage des alertes pour les non-conformités
- [ ] Afficher les paramètres non conformes détaillés
