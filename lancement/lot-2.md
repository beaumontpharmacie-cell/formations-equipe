# Lot 2 : le jeu au service du comptoir

Branche `lot-2-comptoir`, construite sur le lot 1 : elle se lance après lui. Aucun réglage Supabase à faire.
La jauge collective n'est pas dans ce lot (décision de Romain du 12/12/2026).

## Ce que contient le lot
1. **Le produit de la semaine**, sur l'accueil, le même pour toute l'équipe et pour les deux officines, renouvelé chaque lundi.
   Il est tiré au sort parmi les produits à conseiller des formations « Les plus courants au comptoir » : le sujet, le produit, quand le proposer, des exemples.
   Le bouton « Je l'ai conseillé au comptoir » compte les conseils de la semaine (5 au plus par jour). Le premier conseil de la semaine rapporte 1 point.
2. **La révision des questions manquées** : toute question manquée (quiz d'une formation, séance du jour) revient le lendemain ;
   réussie, elle revient 3 jours puis 7 jours plus tard ; à la troisième réussite elle est acquise. Une carte « Mes révisions » apparaît sur l'accueil dès qu'une question est à revoir (5 questions par passage). Les révisions ne rapportent pas de points.
   La « question à revoir » de la séance du jour (lot 1) suit désormais ces paliers.

## Lancer le lot
1. `git fetch origin && git checkout main && git pull && git merge origin/lot-2-comptoir`
2. `python3 outils/version.py`, `python3 outils/verifier_modules.py`, `node outils/tester_page.js CC50` : OK.
3. `node outils/essais/lot1.js` et `node outils/essais/lot2.js` : « TOUT EST BON ».
4. `git commit -am "Version" && git push`.

## À savoir
- Le produit tiré dépend du contenu des formations : un nouveau module ajouté dans le premier groupe peut changer le produit en cours de semaine (rare).
- Le texte « Quand le proposer » est repris tel quel de la formation ; s'il est trop court pour être compris seul (moins de 25 caractères), le produit n'est pas tiré.

## Indicateurs à regarder
GoatCounter : `produit-conseille/CCxx` (un événement par conseil déclaré), `revision-ouverte`, `revision-terminee`.
Supabase, par prénom : `PROD-CCxx` (conseil déclaré), `REVISION` (révision terminée), `R-CCxx-n` avec `vu = false` (question n de la formation CCxx manquée : sert à repérer les questions les plus ratées par l'équipe).
Ce qu'il faut suivre : le nombre de personnes qui déclarent au moins un conseil dans la semaine, et la part des révisions ouvertes qui sont terminées.
