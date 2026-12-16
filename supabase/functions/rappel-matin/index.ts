// WinPilot : rappel du matin. Envoie à chaque appareil inscrit une notification sans contenu
// (le texte est écrit dans sw.js) ; retire les appareils dont l'inscription n'existe plus.
// Les deux clés (celle de la planification, la paire VAPID) sont dans le coffre de Supabase et se lisent par les fonctions
// verifier_cle_rappel, lire_vapid et ecrire_vapid (supabase/lot1.sql). SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont fournis par Supabase.
// Appels : en-tête x-rappel-cle obligatoire ; ?cle=1 renvoie la clé publique (la crée au premier appel) ; ?forcer=1 envoie sans attendre 8 h.
import { clePublique, jetonVapid, nouvelleCle } from './vapid.ts';

const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });
const paris = (opt) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', ...opt }).format(new Date());

Deno.serve(async (req) => {
  const base = Deno.env.get('SUPABASE_URL'), service = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!base || !service) return json({ erreur: 'configuration incomplète' }, 500);
  const h = { apikey: service, Authorization: 'Bearer ' + service, 'Content-Type': 'application/json' };
  const rpc = async (nom, corps = {}) => {
    const r = await fetch(base + '/rest/v1/rpc/' + nom, { method: 'POST', headers: h, body: JSON.stringify(corps) });
    if (!r.ok) throw new Error(nom + ' : ' + r.status);
    return r.json();
  };

  const cle = req.headers.get('x-rappel-cle');
  try { if (!cle || (await rpc('verifier_cle_rappel', { c: cle })) !== true) return json({ erreur: 'accès refusé' }, 401); }
  catch (e) { return json({ erreur: 'vérification impossible : ' + String(e).slice(0, 80) }, 500); }

  const q = new URL(req.url).searchParams;
  let jwk;
  try {
    let texte = await rpc('lire_vapid');
    if (!texte) texte = await rpc('ecrire_vapid', { j: await nouvelleCle() });
    jwk = JSON.parse(texte);
  } catch (e) { return json({ erreur: 'clés VAPID indisponibles : ' + String(e).slice(0, 80) }, 500); }
  const publique = clePublique(jwk);
  if (q.get('cle') === '1') return json({ cle_publique: publique });

  // Appelée deux fois le matin (heure d'été, heure d'hiver) : n'envoie que s'il est 8 h à Paris, jamais le dimanche.
  if (q.get('forcer') !== '1' && (Number(paris({ hour: '2-digit', hour12: false })) !== 8 || paris({ weekday: 'short' }) === 'Sun')) return json({ envoi: false });

  const r = await fetch(base + '/rest/v1/push_abonnements?select=id,endpoint&order=id&limit=500', { headers: h });
  if (!r.ok) return json({ erreur: 'lecture des inscriptions : ' + r.status }, 500);
  const abonnes = await r.json();
  if (!Array.isArray(abonnes)) return json({ erreur: 'inscriptions illisibles' }, 500);

  const contact = Deno.env.get('CONTACT') ?? 'mailto:beaumont.pharmacie@gmail.com';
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
