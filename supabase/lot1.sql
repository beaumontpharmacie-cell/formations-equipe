-- WinPilot, lot 1 : à appliquer une fois dans le projet Supabase « winpilot-suivi », au lancement du lot 1.
-- 1. Appareils inscrits au rappel du matin. La page ne peut qu'ajouter une ligne ; seule la fonction d'envoi les lit.
create table if not exists public.push_abonnements (
  id bigint generated always as identity primary key,
  endpoint text not null unique check (
    char_length(endpoint) between 20 and 700
    and endpoint ~ '^https://(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[a-z0-9-]+\.push\.apple\.com|[a-z0-9.-]+\.notify\.windows\.com)/'
  ),
  prenom text check (prenom is null or char_length(prenom) between 1 and 30),
  cree timestamptz not null default now()
);
alter table public.push_abonnements enable row level security;
revoke all on public.push_abonnements from anon, authenticated;
drop policy if exists ajout_seul on public.push_abonnements;
create policy ajout_seul on public.push_abonnements for insert to anon with check (true);
grant insert on public.push_abonnements to anon;
-- La fonction d'envoi lit les inscriptions et retire celles qui n'existent plus (les nouveaux projets Supabase n'accordent aucun droit par défaut).
grant select, delete on public.push_abonnements to service_role;

-- 2. Codes de reprise : emporter son parcours vers un autre appareil. Aucun accès direct à la table :
--    la page dépose un parcours et reçoit un code à 6 chiffres, valable 1 heure et une seule fois.
create table if not exists public.reprises (
  code text primary key,
  donnees jsonb not null,
  cree timestamptz not null default now()
);
alter table public.reprises enable row level security;
revoke all on public.reprises from anon, authenticated;

create or replace function public.deposer_reprise(d jsonb) returns text
language plpgsql security definer set search_path = '' as $$
declare c text;
begin
  if d is null or jsonb_typeof(d) <> 'object' or pg_column_size(d) > 60000 then raise exception 'parcours refusé'; end if;
  delete from public.reprises where cree < now() - interval '1 hour';
  if (select count(*) from public.reprises) >= 300 then raise exception 'trop de codes en attente'; end if;
  loop
    c := lpad(((('x' || substr(md5(gen_random_uuid()::text), 1, 8))::bit(32)::bigint) % 1000000)::text, 6, '0');
    exit when not exists (select 1 from public.reprises where code = c);
  end loop;
  insert into public.reprises (code, donnees) values (c, d);
  return c;
end $$;

create or replace function public.prendre_reprise(c text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r jsonb;
begin
  delete from public.reprises where code = c and cree > now() - interval '1 hour' returning donnees into r;
  return r;
end $$;

revoke all on function public.deposer_reprise(jsonb) from public;
revoke all on function public.prendre_reprise(text) from public;
grant execute on function public.deposer_reprise(jsonb) to anon;
grant execute on function public.prendre_reprise(text) to anon;

-- 3. Clés du rappel du matin, gardées dans le coffre de Supabase (jamais dans le dépôt, jamais dans une conversation).
--    Seule la fonction d'envoi (rôle service_role) peut les lire ; la page n'y a aucun accès.
create or replace function public.verifier_cle_rappel(c text) returns boolean
language sql security definer set search_path = '' stable as $$
  select coalesce(c = (select decrypted_secret from vault.decrypted_secrets where name = 'rappel_cle'), false);
$$;

create or replace function public.lire_vapid() returns text
language sql security definer set search_path = '' stable as $$
  select decrypted_secret from vault.decrypted_secrets where name = 'vapid_jwk';
$$;

-- Enregistre la clé privée VAPID si aucune n'existe encore ; renvoie toujours celle qui est en place.
create or replace function public.ecrire_vapid(j text) returns text
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from vault.secrets where name = 'vapid_jwk') then
    perform vault.create_secret(j, 'vapid_jwk');
  end if;
  return (select decrypted_secret from vault.decrypted_secrets where name = 'vapid_jwk');
end $$;

revoke all on function public.verifier_cle_rappel(text), public.lire_vapid(), public.ecrire_vapid(text) from public, anon, authenticated;
grant execute on function public.verifier_cle_rappel(text), public.lire_vapid(), public.ecrire_vapid(text) to service_role;
