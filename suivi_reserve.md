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

## Nouvelles formations validées par Romain le 10/12/2026 (une par passage, dans l'ordre)
Chaque ligne : numéro | thème | où trouver les fiches (sous-onglet « Pathologies et questions de comptoir », id 43394d84-cba5, sauf mention) | statut.
Chercher aussi les fiches utiles dans « Premiers soins et produits conseil » (id 02f3d4bb-e30b), sections « Phytothérapie et aromathérapie » et « Premiers soins et urgences », avec l'option -t du script.
N1 | Diarrhée de l'adulte et de l'enfant | Digestif ; Femme, grossesse et enfant | fait 10/12 (CC50)
N2 | Constipation et hémorroïdes | Digestif | fait 10/12 (CC51)
N3 | Toux | ORL et respiratoire ; Hiver | fait 10/12 (CC52)
N4 | Rhinite allergique | ORL et respiratoire | fait 11/12 (CC53)
N5 | Bouche : aphtes, bouche sèche, hygiène dentaire | ORL et respiratoire ; Femme, grossesse et enfant | fait 12/12 (CC54)
N6 | Douleurs musculaires, entorse, lombalgie | Douleur et sommeil | à faire
N7 | Troubles du sommeil | Douleur et sommeil | à faire
N8 | Verrues et mycoses | Peau | à faire
N9 | Poux, impétigo, érythème fessier | Peau | à faire
N10 | Acné et chute de cheveux | Peau | à faire
N11 | Nausées de grossesse et allaitement | Femme, grossesse et enfant | à faire
N12 | Mal des transports, voyage, piqûres | Digestif ; Voyage, piqûres et morsures | à faire

## Propositions de nouvelles formations (à valider par Romain avant toute publication)
Aucune pour l'instant. Y noter seulement un titre et la section d'où il vient, sans rien publier.

## Journal
10/12/2026 : inventaire de la réserve et outil de lecture créés. Aucune fiche traitée.
10/12/2026 (2e passage) : Romain valide 12 nouvelles formations. CC50 diarrhée créé (fiches Digestif 1, 2, 8 ; Femme 5 et 8). Vérifié : lopéramide sans ordonnance (base publique des médicaments), racécadotril (Vidal), diosmectite (ANSM 2019 et RCP), Saccharomyces boulardii (ANSM 2018), rotavirus (HAS, Vidal), colchicine (ANSM 2023), réalimentation (Vidal). Corrigé par rapport aux fiches : racécadotril en conseil réservé à l'adulte, et non dès 15 ans. Écartés (non vérifiés) : doses chiffrées des probiotiques, jus de pomme dilué en dépannage, intervalle de 4 semaines entre deux doses de vaccin, liste des aliments conseillés.
10/12/2026 (3e passage) : CC51 constipation et hémorroïdes créé (fiches Digestif 3, 6, 9, 10 ; Phytothérapie 2). Vérifié : définition et signes d'alerte (Assurance maladie, constipation adulte et enfant, hémorroïdes), familles de laxatifs, grossesse, fécalome et médicaments constipants (Vidal), macrogol 10 g et 4 g, ispaghul, bisacodyl, Microlax, Titanoréine lidocaïne, Daflon 1000 (base publique des médicaments), paraffine (RCP ANSM), Eductyl (Vidal), AINS et grossesse (ANSM 2025). Corrigé par rapport aux fiches : ispaghul réservé à l'adulte (et non dès 6 ans) ; bisacodyl contre-indiqué avant 6 ans, exceptionnel et sur prescription chez l'enfant (et non en conseil dès 12 ans) ; veinotonique 1 000 mg en cure de 7 jours (et non 10) ; grossesse : les RCP de Daflon et de Titanoréine lidocaïne demandent d'éviter par précaution. Écartés (non vérifiés) : test antidopage positif avec les anesthésiques locaux, précautions de l'heptaminol, du mélilot et du ginkgo, liste du CRAT, « 90 % d'efficacité » des topiques, durée d'une crise, délai d'action d'Eductyl, fer parmi les médicaments constipants, effet de l'ispaghul sur le cholestérol. Suite non lue des deux sous-onglets non consultée (sections sans rapport avec le thème).
10/12/2026 (4e passage) : CC52 toux de l'adulte et de l'enfant créé (fiches ORL 5, 6, 12, 14, 17 ; Phytothérapie 17, 19, 28 ; section Hiver consultée par titres, rien sur la toux). Vérifié : signes d'alerte, seuils de durée, médicaments qui font tousser (Assurance maladie, trois pages toux ; Vidal Recommandations), familles de sirops et codéine sur ordonnance sécurisée (Vidal), oxomémazine, pentoxyvérine, Hélicidine, carbocistéine, ambroxol, Prospan, Vicks VapoRub, Pérubore, dextrométhorphane liste I (base publique des médicaments), pholcodine (ANSM), sirops avant 2 ans, suppositoires terpéniques, miel avant 1 an (Vidal, d'après Afssaps et Afssa). Désaccord avec les fiches : avis médical dès 3 semaines de toux chez l'adulte (sources officielles), le seuil de 8 semaines ne définit que la toux chronique. Écartés (non vérifiés sur une page officielle) : doses, âges et contre-indications des huiles essentielles pures (cyprès, myrte, eucalyptus radié, ravintsara, niaouli), remplacées par des médicaments à base d'huiles essentielles dont le RCP a été lu ; comparaison miel et dextrométhorphane (revue Cochrane) ; propolis ; toux du platane ; neuromodulateurs hors AMM de la toux réfractaire ; statut de la noscapine et de l'éthylmorphine ; formes enfants de la carbocistéine. Suite non lue du sous-onglet « Premiers soins » non consultée (sans rapport avec le thème).
11/12/2026 : CC53 rhinite allergique créé (fiches ORL 3 et 4 ; Phytothérapie 31 ; sections Premiers soins et Fiches pratiques consultées par titres, rien de plus sur le thème). Vérifié : symptômes, allergènes, éviction, indice pollen, désensibilisation (Assurance maladie, quatre pages) ; fréquence, asthme associé, calendrier des pollens, conduite à tenir, familles de médicaments, antihistaminiques sédatifs (Vidal) ; stratégie, vasoconstricteurs et corticoïdes retard sans place, grossesse, écoulement d'un seul côté (Vidal Recommandations, partie en accès libre) ; pseudoéphédrine sur ordonnance (ANSM 2024) ; Zyrtecset, Humex Allergie Loratadine, Allervi, Humex Rhume des Foins, Alairgix Rhinite Allergique, Oralair, Acarizax (base publique des médicaments). Désaccords avec les fiches : arrêt des antihistaminiques avant tests cutanés, les sources divergent (48 heures au RCP de la loratadine, 3 jours à celui de la cétirizine, 5 à 7 jours pour Vidal Recommandations), le module donne les trois et renvoie à l'allergologue ; classification en intermittente ou persistante limitée au seuil de 4 semaines (Vidal), le seuil de 4 jours par semaine n'ayant pas été retrouvé ; alertes pollens : indice pollen d'Atmo France (Assurance maladie) au lieu du site et de l'application cités. Écartés (non vérifiés sur une page officielle) : huile essentielle de matricaire (âges, voie orale, contre-indications ; déconseillée chez l'asthmatique selon la fiche), geste de pulvérisation « vers l'extérieur de la narine » (absent des notices lues), allergies croisées autres que bouleau et pomme, atteinte oculaire dans 50 à 70 % des cas, antihistaminique maintenu au début du corticoïde nasal, délai entre spray barrière et traitement local, mométasone sans ordonnance (statut non confirmé). Collyres non repris : renvoi au module CC16. Suite non lue des deux sous-onglets non consultée (sans rapport avec le thème). Outil : outils/lire_base.py ne reconnaît plus directement le fichier de lecture (le résultat de « read » commence désormais par un champ « notesForClaude » avant « verdict ») ; contourné par une copie convertie dans le dossier temporaire de la session, outil non modifié, à corriger lors d'une session sur le code. Outil add_repo introuvable : dépôt déjà présent dans le répertoire de travail, utilisé tel quel.
12/12/2026 : CC54 bouche (aphtes, bouche sèche, hygiène dentaire) créé (fiches ORL 2, 15, 18 ; Femme 13, 18, 21 ; Premiers soins 11 et 18 ; ORL 9 propolis lue, non reprise ; section Phytothérapie consultée par titres, rien sur le thème). Vérifié : aphte, signes d'alerte, causes, médicaments en cause, traitement (Assurance maladie, trois pages ; Vidal, deux pages) ; Dynexangival, Aftagel, Paroex 0,12 %, Artisial, Salagen (base publique des médicaments) ; Pyralvex, Pansoral, Eludril (Vidal) ; bouche sèche, causes et prise en charge (Vidal, trois pages ; Assurance maladie) ; fluor et suivi dentaire (HAS, recommandation et communiqué du 23/11/2026) ; brossage, caries, gingivite, M'T dents, examen de maternité (Assurance maladie, six pages). Désaccords avec les fiches : Artisial et Sulfarlem sont sans ordonnance (et non sur ordonnance), seul Salagen est en liste I ; avis médical dès 2 semaines sans cicatrisation (et non 2 à 3 semaines) ; après un vomissement, 1 heure d'attente avant le brossage (et non 30 minutes) ; M'T dents présenté par l'Assurance maladie comme sans avance de frais, sans le partage 60 % / 40 % ; gomme sans sucre une dizaine de minutes (et non 20) ; fluor : la recommandation de la HAS écrit « jusqu'à 1 000 ppm » chez l'enfant et « à partir de 1 450 ppm » chez l'adulte, les seuils par âge de la fiche (1 000 ppm dès la première dent, 1 450 ppm après 6 ans) figurent dans son argumentaire : le module donne les deux ; Aftagel est réservé à l'adulte et Pyralvex contre-indiqué avant 16 ans (la fiche disait anesthésiques locaux dès 6 ans ou adulte, salicylés adulte). Écartés (non vérifiés sur une page officielle) : nicorandil parmi les médicaments en cause, Hextril, Lyso 6, Cantalène, pastilles et collutoires à la lidocaïne, âges des filmogènes (24 à 30 mois), avis du CRAT sur les anesthésiques locaux, pastilles XyliMelts (durées, âge), propolis, bains de bouche fluorés dès 6 ans, « recracher sans rincer », méthode BROS, fil avant le brossage (l'Assurance maladie le place après), chiffres de fréquence des caries et des maladies des gencives, baisse de 24 % des caries, supplément de fluor et seuil de 0,3 mg/l. Renvois : herpès labial vers CC41, bouche sous chimiothérapie vers CC18. Suite non lue des deux sous-onglets non consultée (sans rapport avec le thème). Outil : outils/lire_base.py ne reconnaît toujours pas le fichier de lecture (champ « notesForClaude »), contourné comme le 11/12 par une copie convertie hors du dépôt ; add_repo introuvable, dépôt déjà présent utilisé tel quel.
