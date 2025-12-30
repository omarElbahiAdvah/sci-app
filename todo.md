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
