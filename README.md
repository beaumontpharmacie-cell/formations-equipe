# formations-equipe

Outil de formation de l'équipe (WinPilot), commun à la Pharmacie Beaumont et à la Pharmacie Nice Avenir.
Site : https://beaumontpharmacie-cell.github.io/formations-equipe/

## Règle de base : ce dépôt fait foi (décision de Romain, 10/12/2026)
- Le site en ligne est le contenu de la branche `main`. Pousser sur `main` publie.
- Toute session commence par `git pull` et travaille sur la version du dépôt, jamais sur une copie plus ancienne.
- Le dossier WinPilot du PC et son générateur (`construire_app.py`) ne servent plus à publier. Le PC sert à collecter (veille du Moniteur, vérifications dans Winpharma).
- On ajoute, on ne supprime rien sauf erreur avérée. Aucune donnée de patient, aucun mot de passe.

## Structure : le code d'un côté, le contenu de l'autre (depuis le 10/12/2026)
`index.html` ne contient plus aucun contenu : seulement le code et le design de la page. À l'ouverture, la page lit les fichiers ci-dessous. Elle garde une copie du dernier contenu lu sur l'appareil, s'ouvre aussitôt avec, puis se met à jour en arrière-plan.

| Fichier | Contenu | Qui l'écrit |
| --- | --- | --- |
| `modules/CCxx.json` | un module Conseils comptoir complet, avec sa carte (`carte`) | `outils/ajouter_module.py`, `outils/enrichir.py` |
| `modules/ordre.json` | l'ordre d'affichage des modules, par groupe ; un module absent de cette liste n'est pas affiché | `outils/ajouter_module.py` |
| `donnees/formations.json` | le catalogue des 71 formations Winpharma | à la main, par script |
| `donnees/fiches.json` | le texte des fiches Winpharma (clé = identifiant de la formation) | à la main, par script |
| `donnees/videos.json` | vidéos et résumés de vidéos | à la main, par script |
| `donnees/site.json` | adresse et clé publique du suivi par prénom, liste des PDF hébergés dans `docs/` | à la main |
| `actus.json` | actualités | tâche « Veille Le Moniteur des pharmacies » |

Conséquences pratiques :
- **Mettre à jour du contenu = modifier un de ces fichiers, lancer les contrôles, pousser.** On ne touche pas à `index.html`. Deux mises à jour de contenu faites en même temps ne se gênent plus (fichiers différents, une ligne par élément).
- **Modifier le code ou le design = modifier `index.html`, puis lancer `python3 outils/version.py`** avant de pousser : il inscrit la même version dans `index.html` et dans `version.json`, ce qui fait recharger la page sur les téléphones de l'équipe.
- Un fichier de module illisible n'empêche pas le site de s'ouvrir : le module concerné n'est simplement pas affiché, et le contrôle le signale.
- Ne jamais mettre de clé secrète dans `donnees/site.json` : le dépôt et le site sont publics.

## Qui fait quoi
| Rôle | Où | A besoin du PC | Écrit dans |
| --- | --- | --- | --- |
| Collecte (lecture du Moniteur avec l'abonnement) | tâche « Veille Le Moniteur des pharmacies » | oui | base Claude Docs, `actus.json` |
| Fabrication (modules, quiz, corrections) | sessions et tâche « Réserve du Moniteur vers le site » dans le cloud | non | `modules/`, `donnees/`, fichiers de suivi |
| Code et design | sessions dans le cloud | non | `index.html`, `version.json`, `outils/` |
| Site | GitHub Pages | non | rien |

## Autres fichiers
- `docs/` : PDF hébergés. `fiches/` : quelques fiches Winpharma en texte (historique, non lues par la page).
- `suivi_cahiers.md` : cahiers du Moniteur intégrés (49 sur 49). `suivi_reserve.md` : réserve de fiches restant à exploiter et nouvelles formations validées.
- `lancement/` : une fiche par lot d'évolution (contenu, étapes de lancement, indicateurs). `supabase/` : SQL et fonction du rappel du matin, à appliquer au lancement du lot 1. `outils/essais/` : essais de chaque lot, en navigateur (`node outils/essais/lot1.js`) et pour la fonction d'envoi du rappel (`node outils/essais/rappel.js`).
- `.github/workflows/controle.yml` (s'il est présent) : relance les deux contrôles à chaque publication ; GitHub prévient par courriel si l'un échoue.

## Outils (à lancer depuis la racine)
- `outils/verifier_modules.py` : contrôle tout le contenu (modules, cartes, ordre, fichiers de `donnees/`, actualités). Doit afficher OK.
- `outils/tester_page.js` : ouvre la page sur un serveur local, parcourt les onglets, ouvre un module (`node outils/tester_page.js CC50`). Doit afficher OK.
- `outils/enrichir.py` : ajoute une section et des questions à un module.
- `outils/ajouter_module.py` : crée un nouveau module (fichier avec sa carte, place dans `ordre.json`), seulement pour un thème validé par Romain.
- `outils/version.py` : à lancer après toute modification de `index.html` (voir plus haut).
- `outils/maj_modules.py` : gardé pour les anciennes consignes ; relance seulement le contrôle du contenu.
- `outils/lire_base.py` : met en texte un sous-onglet de la base Claude Docs lu pendant la session (la base n'est jamais copiée ici).

## Avant de pousser
1. `python3 outils/verifier_modules.py` : OK.
2. Si `index.html` a changé : `python3 outils/version.py`.
3. `node outils/tester_page.js CC50` : OK.

## L'actu du jour (haut de l'accueil)
Trois actualités de `actus.json` non lues, tirées chaque jour (fonction `actusDuJour` dans `index.html`) : d'abord celles datées de la veille, du jour ou du lendemain, puis les ajouts de la semaine, puis les autres. Le trio change chaque jour, même sans nouvelle publication ; une actualité lue un jour précédent ne revient pas. Essais : `node outils/essais/actu.js`. Lecture depuis l'accueil comptée dans GoatCounter sous `actu-accueil-lue`.

## Publication des actualités et rappel du matin
- La veille du Moniteur (PC) prépare les actualités dans la base Claude Docs, sans pouvoir publier. La tâche planifiée « Publier les actualités » (cloud, 6 h 47, lundi à samedi) les reprend avec `outils/publier_actus.py` et pousse `actus.json` sur `main`.
- Le rappel de 8 h 15 annonce le titre de l'actu du jour : `sw.js` refait le tirage de `actusDuJour`. Toute modification du tirage se fait aux deux endroits.

## Hors connexion
`sw.js` garde une copie de la page et des fichiers pour l'ouvrir sans réseau après une première visite. Il demande toujours le réseau d'abord (copie utilisée seulement si le réseau est absent ou plus lent que 5 secondes) : une nouvelle version publiée est donc toujours vue en ligne. Pour forcer le renouvellement de toutes les copies, changer le nom `CACHE` dans `sw.js`.

## Phytoaroma (modules PA01, PA02…)

Affichage : les modules PAxx ont leur propre onglet « Phytoaroma » dans la barre (à côté de « Conseils »), avec liste, recherche et « Continuer », et un encart sur l'accueil. Ils restent hors du décompte et de la liste « Conseils comptoir », sauf par une recherche (par exemple « valériane »). Dans la barre du téléphone, l'onglet Winpharma s'affiche « Win » pour gagner de la place. Le code est dans `index.html` (fonction `estPA`, vue `phyto`).

Modules de phytothérapie, d'aromathérapie et de produits naturels, rangés dans le groupe « Phytoaroma » de `modules/ordre.json` (en dernier, pour ne pas changer les coefficients de points des autres groupes). Même format que les Conseils comptoir, avec en plus une section « Avant de conseiller » (bloc alerte obligatoire).

La matière vient du Moniteur des pharmacies (onglet Santé naturelle). Le texte des articles est protégé : il reste sur le PC du titulaire et n'est jamais publié ici. Ce dépôt ne contient que les outils et le plan.

- `outils/phytoaroma/plan_phytoaroma.json` : les 28 modules prévus (thème, requête, statut `à faire` ou `fait (PAxx)`).
- `outils/phytoaroma/construire_dossiers.py BASE.md SORTIE [slug…]` : construit un dossier source par thème (articles les plus récents d'abord).
- `outils/phytoaroma/verifier_fidelite.py` : chaque dose, âge, durée ou pourcentage doit figurer dans un article récent du dossier (tous datent de 2023 ou après) ; chaque marque aussi ; pas de recopie (10 mots identiques) ; pas de substance retirée du marché ; sources = articles du Moniteur.
- `outils/phytoaroma/ajouter_pa.py SLUG module.json DOSSIER.md` : contrôle de structure, contrôle Phytoaroma, contrôle de fidélité, puis écriture du module, du groupe et du plan. Rien n'est écrit si une erreur subsiste.

Règle de Romain (18/12/2026) : aucun article antérieur à 2023, ni dans les dossiers ni dans les sources ; en cas de désaccord entre deux articles, le plus récent l'emporte.
