# Lot 1 : faire revenir chaque jour

Branche `lot-1-retour-quotidien`. Rien n'est en ligne tant que la branche n'est pas fusionnée dans `main`.

## Ce que contient le lot
1. **La séance du jour (2 minutes)**, sur l'accueil et dans Conseils comptoir, en trois étapes :
   la question du jour (inchangée, la même pour toute l'équipe), une question à revoir (une question manquée la veille ou avant, sinon un rappel tiré d'une formation déjà ouverte), la phrase du jour à rattacher à sa formation.
   Trois pastilles suivent l'avancement ; à la fin, le bilan du jour et les sept jours de la semaine.
2. **La série protégée** : un joker par semaine sauve la série après un ou deux jours sans séance.
3. **Le rappel du matin** : notification « La séance du jour est prête » à 8 h 15, du lundi au samedi, sur les appareils où la personne l'a activé.
   Sur iPhone, le rappel demande d'installer WinPilot sur l'écran d'accueil : un pas à pas en trois étapes le propose.
4. **Le code de reprise** : sur iPhone, l'icône installée repart de zéro (c'est le fonctionnement d'iOS). Un code à 6 chiffres, valable une heure, emporte le parcours (points, niveau, prénom) vers l'icône ou vers un autre appareil.

Points : la question du jour reste à 2 points + 0,5 par jour de série ; la question à revoir et la phrase rapportent 1 point chacune. Le plafond de 100 points pour ce poste n'a pas été modifié.

## Lancer le lot
**Étape A, la page (séance et joker fonctionnent sans autre réglage)**
1. `git fetch origin && git checkout main && git pull && git merge origin/lot-1-retour-quotidien`
2. `python3 outils/version.py`, puis `python3 outils/verifier_modules.py` et `node outils/tester_page.js CC50` : OK.
3. `node outils/essais/lot1.js` : « TOUT EST BON ».
4. `git commit -am "Version" && git push` : le site est à jour.

**Étape B, le rappel du matin et le code de reprise (projet Supabase « winpilot-suivi »)**
1. Appliquer `supabase/lot1.sql` (deux tables, deux fonctions).
2. `node outils/cles_vapid.js` : garder la clé privée pour l'étape 3, la clé publique pour l'étape 5.
3. Déployer la fonction `supabase/functions/rappel-matin` (deux fichiers), sans vérification du jeton (`verify_jwt` à faux), avec les secrets `VAPID_JWK` (clé privée) et `RAPPEL_CLE` (longue chaîne au hasard).
4. Appliquer `supabase/lot1_planification.sql` après y avoir mis la même `RAPPEL_CLE`.
5. Dans `donnees/site.json`, ajouter dans `cfg` : `"vapid": "<clé publique>"` et `"reprise": true`, puis publier. Tant que ces deux lignes sont absentes, la page ne propose ni rappel ni code.
6. Essai réel : activer le rappel sur un iPhone (installé) et un Android, puis appeler la fonction avec `?forcer=1` et l'en-tête `x-rappel-cle`. La réponse indique le nombre d'envois.

## Ce qui n'a pas pu être essayé avant le lancement
- La réception d'une vraie notification sur un téléphone (iPhone surtout) : elle demande la fonction déployée et un appareil réel. Tout le reste est couvert par `outils/essais/lot1.js`.
- La fonction d'envoi n'a jamais tourné chez Supabase ; sa signature (jeton VAPID) est vérifiée, pas son déploiement.

## Indicateurs à regarder
GoatCounter (événements) : `seance-terminee`, `question-du-jour`, `seance-revision-juste` / `-manquee`, `seance-phrase-juste` / `-manquee`, `joker-utilise`, `installation-proposee`, `application-installee`, `rappel-active`, `rappel-refuse`, `rappel-erreur`, `rappel-arrete`, `ouverture-depuis-rappel`, `reprise-code-demande`, `reprise-code-utilise`.
Supabase, par prénom : une ligne `SEANCE` par séance terminée (table `suivi_evenements`).
Ce qu'il faut suivre : le nombre de personnes qui terminent au moins 3 séances dans la semaine, et la part des ouvertures venant du rappel.
