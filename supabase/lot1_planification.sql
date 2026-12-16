-- WinPilot, lot 1 : déclenchement du rappel du matin. À appliquer après le déploiement de la fonction « rappel-matin ».
-- La clé qui lie la planification à la fonction est tirée au hasard dans le coffre de Supabase : personne n'a à la voir ni à la recopier.
-- La fonction est appelée à 6 h 15 et 7 h 15 UTC, du lundi au samedi : elle n'envoie que s'il est 8 h à Paris (été comme hiver).
create extension if not exists pg_cron;
create extension if not exists pg_net;
select vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'rappel_cle')
where not exists (select 1 from vault.secrets where name = 'rappel_cle');
select cron.schedule('winpilot-rappel-matin', '15 6,7 * * 1-6', $$
  select net.http_post(
    url := 'https://maraptplajopdacnbilr.supabase.co/functions/v1/rappel-matin',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-rappel-cle', (select decrypted_secret from vault.decrypted_secrets where name = 'rappel_cle')),
    body := '{}'::jsonb
  );
$$);
-- Pour arrêter le rappel : select cron.unschedule('winpilot-rappel-matin');
