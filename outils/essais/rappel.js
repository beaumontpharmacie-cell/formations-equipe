// Essai de la fonction « rappel-matin » sans Supabase : la base, les services de notification et Deno sont simulés.
// Usage : node outils/essais/rappel.js
const fs = require('fs'), vm = require('vm'), { webcrypto } = require('crypto');
const dir = __dirname + '/../../supabase/functions/rappel-matin/';
const code = fs.readFileSync(dir + 'vapid.ts', 'utf8').replace(/^export /gm, '') + '\n' +
  fs.readFileSync(dir + 'index.ts', 'utf8').replace(/^import .*$/m, '');
let erreurs = 0;
const ok = (c, m) => { if (!c) { erreurs++; console.log('  ÉCHEC : ' + m); } };

async function essai(nom, cfg, appels) {
  const base = { vapid: null, abonnes: [{ id: 1, endpoint: 'https://fcm.googleapis.com/fcm/send/ok1' }, { id: 2, endpoint: 'https://fcm.googleapis.com/fcm/send/mort' }, { id: 3, endpoint: 'https://web.push.apple.com/Qabc' }, { id: 4, endpoint: 'https://fcm.googleapis.com/fcm/send/refus' }], supprimes: [], envois: [], rpcs: [] };
  const etat = Object.assign(base, cfg || {});
  let handler;
  const ctx = {
    Deno: { env: { get: k => ({ SUPABASE_URL: 'https://x.supabase.co', SUPABASE_SERVICE_ROLE_KEY: 'service' })[k] }, serve: f => { handler = f; } },
    fetch: async (url, o = {}) => {
      url = String(url);
      const rep = (corps, status = 200) => new Response(corps === undefined ? null : JSON.stringify(corps), { status });
      if (url.includes('/rest/v1/rpc/')) {
        const nom = url.split('/rpc/')[1], c = JSON.parse(o.body || '{}');
        etat.rpcs.push(nom);
        if (o.headers.Authorization !== 'Bearer service') return rep({}, 401);
        if (nom === 'verifier_cle_rappel') return rep(c.c === 'bonne');
        if (nom === 'lire_vapid') return rep(etat.vapid);
        if (nom === 'ecrire_vapid') { if (!etat.vapid) etat.vapid = c.j; return rep(etat.vapid); }
      }
      if (url.includes('/rest/v1/push_abonnements?select')) return rep(etat.abonnes);
      if (url.includes('/rest/v1/push_abonnements?id=eq.') && o.method === 'DELETE') { etat.supprimes.push(+url.split('eq.')[1]); return rep(); }
      etat.envois.push({ url, auth: o.headers.Authorization });
      if (url.endsWith('/mort')) return new Response(null, { status: 410 });
      if (url.endsWith('/refus')) return new Response(null, { status: 403 });
      return new Response(null, { status: 201 });
    },
    Intl, Response, Request, URL, TextEncoder, crypto: webcrypto, btoa, atob, Uint8Array, JSON, Map, Number, String, Math, Date, console
  };
  vm.createContext(ctx); vm.runInContext(code, ctx);
  console.log('• ' + nom);
  await appels(h => handler(new Request('https://x.supabase.co/functions/v1/rappel-matin' + (h.q || ''), { headers: h.cle ? { 'x-rappel-cle': h.cle } : {} })), etat);
}

(async () => {
  await essai('accès refusé sans clé, avec une mauvaise clé', null, async (appel, e) => {
    ok((await appel({})).status === 401, 'sans clé');
    ok((await appel({ cle: 'mauvaise' })).status === 401, 'mauvaise clé');
    ok(!e.rpcs.includes('lire_vapid') && e.envois.length === 0, 'rien ne doit être lu ni envoyé sans accès');
  });
  await essai('clé publique : créée au premier appel, identique ensuite, privée jamais renvoyée', null, async (appel, e) => {
    const a = await appel({ cle: 'bonne', q: '?cle=1' }), ja = await a.json();
    ok(a.status === 200 && /^[A-Za-z0-9_-]{87}$/.test(ja.cle_publique), 'clé publique de 65 octets attendue : ' + JSON.stringify(ja));
    const jwk = JSON.parse(e.vapid);
    ok(jwk.d && !JSON.stringify(ja).includes(jwk.d), 'la clé privée ne doit pas sortir');
    const b = await (await appel({ cle: 'bonne', q: '?cle=1' })).json();
    ok(b.cle_publique === ja.cle_publique, 'clé publique changée au second appel');
    ok(e.rpcs.filter(r => r === 'ecrire_vapid').length === 1, 'la paire doit être créée une seule fois');
  });
  await essai('hors de 8 h à Paris : aucun envoi', null, async (appel, e) => {
    const h = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', hour: '2-digit', hour12: false }).format(new Date()));
    const j = await (await appel({ cle: 'bonne' })).json();
    if (h !== 8) ok(j.envoi === false && e.envois.length === 0, 'envoi hors de l\'heure : ' + JSON.stringify(j));
  });
  await essai('envoi forcé : jetons signés, endpoint mort retiré, refus signalé', null, async (appel, e) => {
    const j = await (await appel({ cle: 'bonne', q: '?forcer=1' })).json();
    ok(j.envoi && j.inscrits === 4 && j.envoyes === 2 && j.retires === 1 && j.echecs.length === 1, 'bilan : ' + JSON.stringify(j));
    ok(e.supprimes.length === 1 && e.supprimes[0] === 2, 'seul l\'endpoint 410 est retiré : ' + e.supprimes);
    ok(/403/.test(j.echecs[0]), 'le refus 403 doit être signalé');
    // Chaque envoi : en-tête VAPID dont la signature se vérifie avec la clé publique transmise.
    for (const x of e.envois) {
      const m = /^vapid t=([^,]+), k=(.+)$/.exec(x.auth);
      ok(m, 'en-tête VAPID mal formé : ' + x.auth);
      if (!m) continue;
      const [en, co, sig] = m[1].split('.'), d = s => Buffer.from(s, 'base64url');
      const corps = JSON.parse(d(co).toString()), origine = new URL(x.url).origin;
      ok(corps.aud === origine, 'audience ' + corps.aud + ' ≠ ' + origine);
      ok(corps.exp > Date.now() / 1000 && corps.exp - Date.now() / 1000 <= 24 * 3600, 'expiration hors de la limite des 24 h');
      ok(/^mailto:/.test(corps.sub), 'contact absent');
      const pub = await webcrypto.subtle.importKey('raw', d(m[2]), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
      ok(await webcrypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, pub, d(sig), Buffer.from(en + '.' + co)), 'signature invalide pour ' + origine);
    }
    ok(new Set(e.envois.map(x => new URL(x.url).origin)).size === 2, 'un jeton par service attendu');
  });
  await essai('base muette : erreur claire, pas d\'envoi', { abonnes: null }, async (appel, e) => {
    const r = await appel({ cle: 'bonne', q: '?forcer=1' });
    ok(r.status === 500 && e.envois.length === 0, 'erreur 500 attendue, statut ' + r.status);
  });
  console.log(erreurs ? '\n' + erreurs + ' ÉCHEC(S)' : '\nTOUT EST BON');
  process.exit(erreurs ? 1 : 0);
})();
