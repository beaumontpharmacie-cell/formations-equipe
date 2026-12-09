# Suivi : réserve de fiches « Comptoir — équipe » à exploiter sans le PC

Réserve : base Claude Docs « Base de connaissances — Le Moniteur des pharmacies » (doc 6c5f9db1-3474-483b-adef-d82396cb4f66), onglet « Comptoir — équipe », six sous-onglets relevés les 01 et 02/12/2026. Lecture seule. La base n'est jamais copiée dans ce dépôt.

Lecture d'un sous-onglet : « read » sur l'id du corps ci-dessous (le résultat, trop long, est enregistré dans un fichier), puis `python3 -I outils/lire_base.py FICHIER` pour la liste des sections, et `-s "Section" -d 1 -n 12` pour le texte des fiches. Si le script affiche « SUITE NON LUE », refaire le « read » avec le payload indiqué et ajouter le fichier obtenu à la commande.

Chaque ligne : ordre | sous-onglet | id du corps | section | fiches | usage | fiches traitées | statut.
Les nombres de fiches sont ceux du relevé du 10/12/2026 ; « + » signale une suite non comptée en fin de sous-onglet.

## 1. Conseil au comptoir (priorité : sujets les plus courants)
1 | Pathologies et questions de comptoir | 43394d84-cba5 | Digestif | 10 | conseil | 0 | à faire
2 | Pathologies et questions de comptoir | 43394d84-cba5 | ORL et respiratoire | 18 | conseil | 0 | à faire
3 | Pathologies et questions de comptoir | 43394d84-cba5 | Peau | 15 | conseil | 0 | à faire
4 | Pathologies et questions de comptoir | 43394d84-cba5 | Douleur et sommeil | 16 | conseil | 0 | à faire
5 | Pathologies et questions de comptoir | 43394d84-cba5 | Femme, grossesse et enfant | 26 | conseil | 0 | à faire
6 | Pathologies et questions de comptoir | 43394d84-cba5 | Hiver : infections, vaccination et prévention | 9 | conseil | 0 | à faire
7 | Pathologies et questions de comptoir | 43394d84-cba5 | Voyage, piqûres et morsures | 6 | conseil | 0 | à faire
8 | Pathologies et questions de comptoir | 43394d84-cba5 | Autres questions de comptoir | 15 | conseil | 0 | à faire
9 | Pathologies et questions de comptoir | 43394d84-cba5 | Sujet âgé et maladies chroniques | 27 | conseil | 0 | à faire
10 | Premiers soins et produits conseil | 02f3d4bb-e30b | Premiers soins et urgences | 51 | conseil | 0 | à faire
11 | Premiers soins et produits conseil | 02f3d4bb-e30b | Phytothérapie et aromathérapie | 35 | conseil | 0 | à faire
12 | Premiers soins et produits conseil | 02f3d4bb-e30b | Fiches pratiques | 24 | conseil | 0 | à faire
13 | Premiers soins et produits conseil | 02f3d4bb-e30b | Micronutrition et diététique, puis la suite | 4+ | conseil | 0 | à faire

## 2. Délivrance et médicaments (à rattacher aux modules existants)
14 | Mieux délivrer | 1e3f350b-d453 | Conseils de dispensation, puis la suite | 26+ | délivrance | 0 | à faire
15 | Mieux délivrer | 1e3f350b-d453 | Règles de délivrance | 67 | délivrance | 0 | à faire
16 | Mieux délivrer | 1e3f350b-d453 | Ruptures et remplacements | 24 | délivrance | 0 | à faire
17 | Nouveaux médicaments et vigilances | a532786e-3b7b | Alertes et pharmacovigilance, puis la suite | 38+ | délivrance | 0 | à faire
18 | Nouveaux médicaments et vigilances | a532786e-3b7b | Nouveaux médicaments | 81 | délivrance | 0 | à faire
19 | Réglementation, vente et équipe | 71015d16-ce57 | Règles de dispensation et ordonnances | 25 | délivrance | 0 | à faire
20 | Réglementation, vente et équipe | 71015d16-ce57 | Vente-conseil et accueil | 20 | délivrance | 0 | à faire

## 3. Missions
21 | Nouvelles missions et préparateurs | 82de87ab-e228 | Vaccination à l'officine | 23 | missions | 0 | à faire
22 | Nouvelles missions et préparateurs | 82de87ab-e228 | Dépistages et TROD | 12 | missions | 0 | à faire
23 | Nouvelles missions et préparateurs | 82de87ab-e228 | Prévention | 14 | missions | 0 | à faire
24 | Nouvelles missions et préparateurs | 82de87ab-e228 | Accompagnement des patients | 8 | missions | 0 | à faire
25 | Nouvelles missions et préparateurs | 82de87ab-e228 | Savoirs des préparateurs | 19 | missions | 0 | à faire
26 | Nouvelles missions et préparateurs | 82de87ab-e228 | Délivrance au quotidien (rubrique Préparateurs) | 7 | missions | 0 | à faire

## 4. Hors périmètre de l'outil de l'équipe (ne pas traiter sans demande de Romain)
- Nouvelles missions et préparateurs : « Entretiens et bilans » (ne pas inciter aux bilans partagés de médication), « Métier et évolution des préparateurs », suite du sous-onglet.
- Réglementation, vente et équipe : « Documents et registres obligatoires », « Questions juridiques au quotidien », « Droit du travail utile à l'équipe », « Management et formation de l'équipe », suite du sous-onglet.

## Modules déjà enrichis depuis cette réserve
CC10, CC33, CC42, CC43, CC47 (02/12/2026, une section chacun).

## Propositions de nouvelles formations (à valider par Romain avant toute publication)
Aucune validée pour l'instant.

## Journal
10/12/2026 : inventaire de la réserve et outil de lecture créés. Aucune fiche traitée.
