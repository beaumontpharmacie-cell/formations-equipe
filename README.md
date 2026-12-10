# formations-equipe

Outil de formation de l'équipe (WinPilot), commun à la Pharmacie Beaumont et à la Pharmacie Nice Avenir.
Site : https://beaumontpharmacie-cell.github.io/formations-equipe/

## Règle de base : ce dépôt fait foi (décision de Romain, 10/12/2026)
- Le site en ligne est le fichier `index.html` de la branche `main`. Pousser sur `main` publie.
- Toute session commence par `git pull` et travaille sur la version du dépôt, jamais sur une copie plus ancienne.
- On ne reconstruit pas `index.html` depuis le dossier WinPilot du PC : son générateur (`construire_app.py`) est plus ancien que le site. Le PC sert à collecter (veille du Moniteur, vérifications dans Winpharma), pas à publier.
- On ajoute, on ne supprime rien sauf erreur avérée. Aucune donnée de patient, aucun mot de passe.

## Qui fait quoi
| Rôle | Où | A besoin du PC | Écrit dans |
| --- | --- | --- | --- |
| Collecte (lecture du Moniteur avec l'abonnement) | tâche « Veille Le Moniteur des pharmacies » | oui | base Claude Docs, `actus.json` |
| Fabrication (modules, quiz, corrections) | sessions et tâches dans le cloud | non | `modules/`, `index.html`, fichiers de suivi |
| Site | GitHub Pages | non | rien |

## Contenu
- `index.html` : l'application entière ; données dans le bloc `<script id="donnees">`.
- `modules/CCxx.json` : les modules Conseils comptoir, un fichier chacun.
- `actus.json` : actualités, lues en direct par le site.
- `docs/` : PDF hébergés. `fiches/` : fiches Winpharma en texte.
- `suivi_cahiers.md` : cahiers du Moniteur intégrés (49 sur 49). `suivi_reserve.md` : réserve de fiches restant à exploiter et nouvelles formations validées.

## Outils (à lancer depuis la racine)
- `outils/enrichir.py` : ajoute une section et des questions à un module.
- `outils/verifier_modules.py` : contrôle les modules, doit afficher OK.
- `outils/maj_modules.py` : recopie `modules/` dans `index.html`. Met aussi à jour la date du pied de page, la liste de secours des actualités et `version.json`. **À lancer avant toute publication qui modifie `index.html`** : c'est `version.json` qui fait recharger la page sur les téléphones de l'équipe (les actualités seules, dans `actus.json`, n'en ont pas besoin).
- `outils/ajouter_module.py` : crée un nouveau module (fichier, carte, place dans l'ordre), seulement pour un thème validé par Romain.
- `outils/tester_page.js` : contrôle que la page et un module s'affichent sans erreur (`node outils/tester_page.js CC50`).
- `outils/lire_base.py` : met en texte un sous-onglet de la base Claude Docs lu pendant la session (la base n'est jamais copiée ici).
