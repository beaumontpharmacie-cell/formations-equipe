-- WinPilot : récapitulatif d'équipe de la semaine passée (lundi à dimanche, heure de Paris), à lire dans Supabase (projet « winpilot-suivi »).
-- Aucun classement : ces chiffres servent à animer la réunion d'équipe (participation, sujets à reprendre ensemble).
-- Codes de la table suivi_evenements : SEANCE = séance du jour terminée ; REVISION = révision terminée ; PROD-CCxx = produit de la semaine
-- conseillé ; R-CCxx-n (vu = faux) = question n de la formation CCxx manquée ; REF-xxx = titre de Référent ; tout autre code = formation ou actualité vue.

-- 1. Participation, par prénom
with s as (
  select lower(trim(prenom)) as prenom, formation_id, vu, (le at time zone 'Europe/Paris')::date as jour
  from public.suivi_evenements
  where (le at time zone 'Europe/Paris')::date >= date_trunc('week', now() at time zone 'Europe/Paris')::date - 7
    and (le at time zone 'Europe/Paris')::date <  date_trunc('week', now() at time zone 'Europe/Paris')::date
)
select initcap(prenom) as prenom,
       count(distinct jour) as jours_actifs,
       count(*) filter (where formation_id = 'SEANCE') as seances,
       count(distinct formation_id) filter (where vu and formation_id !~ '^(SEANCE|REVISION|PROD-|R-|REF-|AC)') as formations_vues,
       count(*) filter (where formation_id like 'PROD-%') as conseils_au_comptoir,
       count(*) filter (where formation_id = 'REVISION') as revisions
from s group by prenom order by prenom;

-- 2. L'équipe, semaine passée et semaine d'avant
with s as (
  select lower(trim(prenom)) as prenom, formation_id, vu,
         (date_trunc('week', now() at time zone 'Europe/Paris')::date - (le at time zone 'Europe/Paris')::date + 6) / 7 as il_y_a
  from public.suivi_evenements
  where (le at time zone 'Europe/Paris')::date >= date_trunc('week', now() at time zone 'Europe/Paris')::date - 14
    and (le at time zone 'Europe/Paris')::date <  date_trunc('week', now() at time zone 'Europe/Paris')::date
)
select case il_y_a when 1 then 'semaine passée' else 'semaine d''avant' end as semaine,
       count(distinct prenom) as personnes,
       count(*) filter (where formation_id = 'SEANCE') as seances,
       count(distinct prenom) filter (where formation_id = 'SEANCE') as personnes_avec_seance,
       count(*) filter (where formation_id like 'PROD-%') as conseils_au_comptoir,
       count(*) filter (where vu and formation_id !~ '^(SEANCE|REVISION|PROD-|R-|REF-|AC)') as formations_vues
from s group by il_y_a order by il_y_a;

-- 3. Les questions les plus manquées (30 derniers jours) : à reprendre ensemble en réunion
select split_part(formation_id, '-', 2) as formation, split_part(formation_id, '-', 3)::int + 1 as question,
       count(distinct lower(trim(prenom))) as personnes, count(*) as fois
from public.suivi_evenements
where formation_id like 'R-%' and not vu and le > now() - interval '30 days'
group by formation_id order by personnes desc, fois desc limit 10;

-- 4. Titres de Référent obtenus (depuis le début)
select initcap(lower(trim(prenom))) as prenom, substr(formation_id, 5) as domaine, min((le at time zone 'Europe/Paris')::date) as obtenu_le
from public.suivi_evenements where formation_id like 'REF-%' group by 1, 2 order by 3 desc;
