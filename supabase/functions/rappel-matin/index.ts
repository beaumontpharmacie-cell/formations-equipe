// WinPilot : rappel du matin. Envoie à chaque appareil inscrit une notification sans contenu
// (le texte est écrit dans sw.js) ; retire les appareils dont l'inscription n'existe plus.
// Secrets attendus : VAPID_JWK (clé privée, voir outils/cles_vapid.js), RAPPEL_CLE (clé partagée avec la planification),
// CONTACT (facultatif, « mailto:… »). SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont fournis par Supabase.
import { clePublique, jetonVapid } from './vapid.ts';

const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });
const paris = (opt) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', ...opt }).format(new Date());

Deno.serve(async (req) => {
  const cle = Deno.env.get('RAPPEL_CLE');
  if (!cle || req.headers.get('x-rappel-cle') !== cle) return json({ erreur: 'accès refusé' }, 401);
  const forcer = new URL(req.url).searchParams.get('forcer') === '1';
  // Appelée deux fois le matin (heure d'été, heure d'hiver) : n'envoie que s'il est 8 h à Paris, jamais le dimanche.
  if (!forcer && (Number(paris({ hour: '2-digit', hour12: false })) !== 8 || paris({ weekday: 'short' }) === 'Sun')) return json({ envoi: false });

  const jwk = JSON.parse(Deno.env.get('VAPID_JWK') ?? 'null');
  const base = Deno.env.get('SUPABASE_URL'), service = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!jwk || !base || !service) return json({ erreur: 'configuration incomplète' }, 500);
  const h = { apikey: service, Authorization: 'Bearer ' + service };
  const r = await fetch(base + '/rest/v1/push_abonnements?select=id,endpoint&order=id&limit=500', { headers: h });
  if (!r.ok) return json({ erreur: 'lecture des inscriptions : ' + r.status }, 500);
  const abonnes = await r.json();

  const publique = clePublique(jwk), contact = Deno.env.get('CONTACT') ?? 'mailto:beaumont.pharmacie@gmail.com';
  const jetons = new Map();
  let envoyes = 0, retires = 0;
  const echecs = [];
  for (const a of abonnes) {
    try {
      const origine = new URL(a.endpoint).origin;
      if (!jetons.has(origine)) jetons.set(origine, await jetonVapid(jwk, origine, contact));
      const p = await fetch(a.endpoint, { method: 'POST', headers: { Authorization: 'vapid t=' + jetons.get(origine) + ', k=' + publique, TTL: '43200', Urgency: 'normal', 'Content-Length': '0' } });
      if (p.status === 404 || p.status === 410) {
        await fetch(base + '/rest/v1/push_abonnements?id=eq.' + a.id, { method: 'DELETE', headers: h });
        retires++;
      } else if (p.ok) envoyes++;
      else echecs.push(origine + ' : ' + p.status);
    } catch (e) { echecs.push(String(e).slice(0, 80)); }
  }
  return json({ envoi: true, inscrits: abonnes.length, envoyes, retires, echecs: echecs.slice(0, 10) });
});
