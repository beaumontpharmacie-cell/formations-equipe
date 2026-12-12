-- WinPilot, lot 1 : déclenchement du rappel du matin. À appliquer après le déploiement de la fonction « rappel-matin ».
-- Remplacer <CLE_RAPPEL> par la valeur du secret RAPPEL_CLE de la fonction (une longue chaîne au hasard).
-- La fonction est appelée à 6 h 15 et 7 h 15 UTC, du lundi au samedi : elle n'envoie que s'il est 8 h à Paris (été comme hiver).
create extension if not exists pg_cron;
create extension if not exists pg_net;
select vault.create_secret('<CLE_RAPPEL>', 'rappel_cle');
select cron.schedule('winpilot-rappel-matin', '15 6,7 * * 1-6', $$
  select net.http_post(
    url := 'https://maraptplajopdacnbilr.supabase.co/functions/v1/rappel-matin',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-rappel-cle', (select decrypted_secret from vault.decrypted_secrets where name = 'rappel_cle')),
    body := '{}'::jsonb
  );
$$);
-- Pour arrêter le rappel : select cron.unschedule('winpilot-rappel-matin');
