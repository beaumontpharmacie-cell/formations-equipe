# Lot 3 : rendre l'expertise visible

Branche `lot-3-expertise`, construite sur les lots 1 et 2 : elle se lance après eux. Aucun réglage Supabase à faire.

## Ce que contient le lot
1. **La maîtrise par domaine**, dans Mon suivi : les formations Conseils comptoir sont réparties en dix domaines (`donnees/domaines.json`).
   Chaque domaine a sa jauge (quiz réussis sur le total) et ouvre la prochaine formation à faire.
   Tous les quiz d'un domaine réussis : la personne en devient le **Référent**. Comme le niveau, le titre ne se perd pas ; si une formation s'ajoute au domaine, elle est signalée « à valider ».
2. **Le bilan de la semaine**, en tête de l'accueil à la première visite de la semaine (jusqu'à « J'ai vu »), et en permanence dans Mon suivi :
   séances du jour, quiz réussis, fiches Winpharma, points gagnés, point fort, domaine à travailler avec la formation à ouvrir. Il est personnel : aucun classement.
3. **Le récapitulatif d'équipe** pour la réunion : `outils/recap_equipe.sql`, à lancer dans Supabase (participation par prénom, équipe d'une semaine à l'autre, questions les plus manquées, titres de Référent).

## À valider par Romain avant le lancement
La répartition des 54 formations dans les dix domaines (`donnees/domaines.json`) a été faite d'après les titres. Elle se modifie dans ce seul fichier.
Une nouvelle formation (tâche de 15 h 11) qui n'y est pas ajoutée apparaît dans « Autres sujets », sans titre de Référent.

## Lancer le lot
1. `git fetch origin && git checkout main && git pull && git merge origin/lot-3-expertise`
2. `python3 outils/version.py`, `python3 outils/verifier_modules.py`, `node outils/tester_page.js CC50` : OK.
3. `node outils/essais/lot1.js`, `lot2.js`, `lot3.js` : « TOUT EST BON ».
4. `git commit -am "Version" && git push`.

## À savoir
- Le premier bilan complet arrive le lundi qui suit une semaine entière d'usage ; les points gagnés n'apparaissent qu'à partir de la deuxième semaine (à la place : les conseils au comptoir).
- Les personnes qui ont déjà réussi tous les quiz d'un domaine reçoivent leur titre à la première ouverture, sans message.

## Indicateurs à regarder
GoatCounter : `bilan-affiche`, `bilan-vu`, `bilan-continuer`, `domaine-ouvert/CODE`, `referent/CODE`.
Supabase, par prénom : `REF-CODE` (titre de Référent obtenu).
Ce qu'il faut suivre : la part des bilans affichés qui mènent à une formation ouverte, et le nombre de quiz réussis par semaine avant et après le lot.
