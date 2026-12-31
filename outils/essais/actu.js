// Essais de « L'actu du jour » en haut de l'accueil. Usage : node outils/essais/actu.js
const { lancer } = require('./harnais.js');
const os = require('os');
const ids = p => p.evaluate(() => actusDuJour().map(a => a.id));
lancer([
  { nom: 'Trois actus en haut de l\'accueil, lues une à une', ls: { winpilot_prenom: 'Test' }, async jouer(p, ok, envois) {
    ok(await p.evaluate(() => !!(document.querySelector('.actu').compareDocumentPosition(document.getElementById('zj')) & 4)), 'l\'actu doit précéder la séance');
    const l = await ids(p); ok(l.length === 3, 'trois actus attendues');
    ok(await p.locator('.actu .aussi').count() === 2, 'deux autres titres attendus');
    await p.screenshot({ path: os.tmpdir() + '/actu1.png' });
    for (let k = 0; k < 3; k++) await p.locator('.actu [data-vu]').first().click();
    ok(/Vous êtes à jour/.test(await p.locator('.actu').innerText()), 'message de fin absent');
    ok((await ids(p)).join() === l.join(), 'le trio du jour doit rester le même après lecture');
    ok(envois.filter(e => e.c && l.includes(e.c.formation_id)).length === 3, 'lectures non envoyées au suivi');
    ok(await p.locator('.seance').count() === 1, 'séance absente');
    await p.screenshot({ path: os.tmpdir() + '/actu2.png' });
    const demain = await p.evaluate(() => { const n = Date.now() + 864e5; Date.now = () => n; const D0 = Date; window.Date = class extends D0 { constructor(...a) { a.length ? super(...a) : super(n); } }; window.Date.now = () => n; return actusDuJour().map(a => a.id); });
    ok(demain.length === 3 && !demain.some(i => l.includes(i)), 'le lendemain : trois autres actus, reçu ' + demain);
  } },
  { nom: 'Rien lu : le trio change quand même le lendemain', async jouer(p, ok) {
    const l = await ids(p);
    const d = await p.evaluate(() => { const n = Date.now() + 5 * 864e5; const D0 = Date; window.Date = class extends D0 { constructor(...a) { a.length ? super(...a) : super(n); } }; window.Date.now = () => n; return actusDuJour().map(a => a.id); });
    ok(d.join() !== l.join(), 'même trio cinq jours plus tard');
  } },
  { nom: 'Tout lu avant aujourd\'hui, puis ouverture de l\'onglet', async jouer(p, ok) {
    await p.evaluate(() => { D.actus.forEach(a => { vus[a.id] = '2026-01-01'; }); aller('accueil'); });
    ok(/Toutes les actualités sont lues/.test(await p.locator('.actu').innerText()), 'message « tout lu »');
    await p.locator('.actu [data-onglet="actus"]').click();
    ok(await p.locator('#listea .carte').count() > 0, 'onglet Actualités non ouvert');
  } },
  { nom: 'Rappel du matin : même actu que l\'accueil, et repli sans réseau', async jouer(p, ok) {
    const src = require('fs').readFileSync(__dirname + '/../../sw.js', 'utf8');
    const r = await p.evaluate(async src => {
      const simuler = async (reseau, lues) => {
        const ec = {}, notif = [];
        const self = { addEventListener: (t, f) => { ec[t] = f; }, registration: { scope: location.href, showNotification: async (t, o) => { notif.push([t, o.body]); } } };
        const caches2 = { match: async () => undefined, open: async () => ({ match: async () => new Response(JSON.stringify(lues)) }) };
        new Function('self', 'caches', 'fetch', src)(self, caches2, reseau ? window.fetch.bind(window) : async () => { throw new Error('hors ligne'); });
        let fin; ec.push({ waitUntil: x => { fin = x; } }); await fin; return notif;
      };
      const out = { a: actusDuJour().map(x => x.titre), n1: await simuler(true, {}) };
      out.n2 = await simuler(true, { [actusDuJour()[0].id]: '2026-01-01' }); out.n3 = await simuler(false, {});
      vus[actusDuJour()[0].id] = '2026-01-01'; sauver(); await new Promise(x => setTimeout(x, 300));
      out.copie = await (await (await caches.open('winpilot-lues')).match('./lues.json')).json();
      return out;
    }, src);
    ok(r.n1.length === 1 && r.n1[0][0] === "L'actu du jour" && r.n1[0][1] === r.a[0], 'titre annoncé : ' + JSON.stringify(r.n1) + ' attendu ' + r.a[0]);
    ok(r.n2[0][1] === r.a[1], 'une actu lue ne doit pas être annoncée');
    ok(/séance du jour/.test(r.n3[0][1]), 'repli hors ligne : ' + JSON.stringify(r.n3));
    ok(Object.keys(r.copie).length === 1, 'actus lues non notées pour sw.js');
  } },
  { nom: 'Ordinateur', contexte: { viewport: { width: 1366, height: 900 } }, async jouer(p, ok) {
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'débordement horizontal');
    await p.locator('.actu .aussi').first().locator('summary').first().click();
    await p.screenshot({ path: os.tmpdir() + '/actu3.png' });
  } },
]);
