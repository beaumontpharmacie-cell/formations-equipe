const { lancer, jour } = require('./harnais.js');
const lire = (p, k) => p.evaluate(k => JSON.parse(localStorage.getItem(k)), k);
// Répond à l'étape affichée : juste ou faux.
async function repondre(p, juste) {
  await p.evaluate(juste => {
    const s = etatSeance(), t = s.etapes[seance.vue];
    let bon, attr = t === 0 ? 'data-rep' : 'data-srep';
    if (t === 0) bon = D.modules[s.q[0]].quiz[s.q[1]].bon; else if (t === 1) bon = D.modules[seance.r[0]].quiz[seance.r[1]].bon; else bon = seance.ph.indexOf(seance.p[0]);
    const bs = [...document.querySelectorAll('#zj [' + attr + ']')];
    (juste ? bs.find(b => +b.getAttribute(attr) === bon) : bs.find(b => +b.getAttribute(attr) !== bon)).click();
  }, juste);
}
lancer([
  { nom: 'Séance complète, tout juste', ls: { winpilot_prenom: 'Test' }, async jouer(p, ok, envois) {
    ok(await p.locator('.seance').count() === 1, 'carte de séance absente');
    ok(await p.locator('.seance .pas i').count() === 3, 'trois étapes attendues');
    for (let k = 0; k < 3; k++) {
      await repondre(p, true);
      ok(await p.locator('#zj .rep.bon').count() === 1, 'correction non affichée, étape ' + k);
      await p.locator('[data-snext]').click();
    }
    const t = await p.locator('.seance').innerText();
    ok(/Séance terminée : 3 bonnes réponses sur 3/.test(t), 'bilan : ' + t.slice(0, 120));
    ok(/\+4 points/.test(t), 'points du jour attendus : 4 → ' + t);
    ok((await lire(p, 'winpilot_jours'))[jour(0)] === 3, 'jour non noté 3');
    ok(await p.locator('.sem7 .plein').count() === 1, 'pastille du jour');
    ok(envois.some(e => e.c && e.c.formation_id === 'SEANCE' && e.c.prenom === 'Test'), 'événement SEANCE non envoyé');
    ok(await p.evaluate(() => points()) === 4, 'total de points');
    await p.screenshot({ path: require('os').tmpdir() + '/l1_fin.png' });
    await p.reload(); await p.waitForSelector('.seance');
    ok(/Séance terminée/.test(await p.locator('.seance').innerText()), 'bilan perdu au rechargement');
    await p.evaluate(() => aller('conseils'));
    ok(await p.locator('.jour.ph').count() === 1, 'phrase du jour absente de Conseils après la séance');
  } },
  { nom: 'Question manquée : elle revient le lendemain', ls: { winpilot_prenom: 'Test' }, async jouer(p, ok) {
    await p.screenshot({ path: require('os').tmpdir() + '/l1_debut.png' });
    await repondre(p, false);
    await p.screenshot({ path: require('os').tmpdir() + '/l1_faux.png' });
    const rev = await lire(p, 'winpilot_rev'), k = Object.keys(rev);
    ok(k.length === 1 && rev[k[0]].d === await p.evaluate(() => numJour() + 1), 'question non mise à revoir : ' + JSON.stringify(rev));
    ok((await lire(p, 'winpilot_jours'))[jour(0)] === 1, 'jour noté 1');
    await p.evaluate(() => aller('conseils'));
    ok(await p.locator('.jour.ph').count() === 0, 'phrase du jour visible avant la fin de la séance');
    ok(await p.locator('.seance').count() === 1, 'séance absente de Conseils');
  } },
  { nom: 'Question à revoir proposée puis réussie', ls: { winpilot_rev: { 'CC51:2': { b: 0, d: 1 } } }, async jouer(p, ok, envois) {
    ok(await p.evaluate(() => { etatSeance(); return seance.r[0] === 'CC51' && seance.r[1] === 2 && seance.r[2] === 1; }), 'question due non choisie');
    await repondre(p, true); await p.locator('[data-snext]').click();
    ok(/À revoir, vous l'aviez manquée/.test(await p.locator('.seance').innerText()), 'libellé « à revoir »');
    await repondre(p, true);
    const rv = await lire(p, 'winpilot_rev'); // lot 1 : la question est retirée ; à partir du lot 2 : elle passe au palier suivant
    ok(Object.keys(rv).length === 0 || rv['CC51:2'].b === 1, 'question à revoir non prise en compte après réussite');
    ok(!envois.length, 'aucun envoi sans prénom');
  } },
  { nom: 'Joker : deux jours manqués, série sauvée', ls: { winpilot_qdj: { jour: jour(3), choix: 0, serie: 4, id: 'CC50', i: 0, pts: 2 } }, async jouer(p, ok) {
    ok(/série de 4 jours/i.test(await p.locator('.seance .et').innerText()), 'série en jeu non affichée');
    await repondre(p, true);
    const q = await lire(p, 'winpilot_qdj');
    ok(q.serie === 5 && q.pts === 4, 'série attendue 5, points 4 : ' + JSON.stringify(q));
    ok(await lire(p, 'winpilot_joker') === await p.evaluate(() => semaineId()), 'joker non marqué utilisé');
    ok(await p.locator('.toast').count() === 1, 'message du joker');
  } },
  { nom: 'Joker déjà utilisé : la série repart', js: "localStorage.setItem('winpilot_joker', JSON.stringify((function(){var d=new Date(),t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())),j=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-j);return t.getUTCFullYear()+'-S'+String(Math.ceil(((t-Date.UTC(t.getUTCFullYear(),0,1))/864e5+1)/7)).padStart(2,'0')})()))", ls: { winpilot_qdj: { jour: jour(2), choix: 0, serie: 6, id: 'CC50', i: 0, pts: 2 } }, async jouer(p, ok) {
    ok(!/série/i.test(await p.locator('.seance .et').innerText()), 'série affichée à tort');
    await repondre(p, true);
    ok((await lire(p, 'winpilot_qdj')).serie === 1, 'série non remise à 1');
  } },
  { nom: 'Trois jours manqués : joker sans effet', ls: { winpilot_qdj: { jour: jour(4), choix: 0, serie: 6, id: 'CC50', i: 0, pts: 2 } }, async jouer(p, ok) {
    await repondre(p, true);
    ok((await lire(p, 'winpilot_qdj')).serie === 1 && (await lire(p, 'winpilot_joker')) == null, 'joker utilisé à tort');
  } },
  { nom: 'Hier fait : série normale, sans joker', ls: { winpilot_qdj: { jour: jour(1), choix: 0, serie: 2, id: 'CC50', i: 0, pts: 2 } }, async jouer(p, ok) {
    await repondre(p, false);
    const q = await lire(p, 'winpilot_qdj');
    ok(q.serie === 3 && q.pts === 0 && (await lire(p, 'winpilot_joker')) == null, JSON.stringify(q));
  } },
  { nom: 'Rappel : carte, activation, arrêt', cfg: { vapid: 'BBCNeZJuVpilYjm-UtzPiAGh9EkOaz17wycarCpu3FLozTtJwZIGiYQxzJ_CtUuZ8ivcTtGJXyOEIEsFnuG2tS8' }, ls: { winpilot_prenom: 'Test' },
    avant: () => {
      const sub = { endpoint: 'https://fcm.googleapis.com/fcm/send/essai-0123456789', unsubscribe: async () => { window.desabonne = 1; return true; } };
      let actuel = null;
      Object.defineProperty(navigator, 'serviceWorker', { value: { ready: Promise.resolve({ pushManager: { getSubscription: async () => actuel, subscribe: async o => { window.cleVapid = o.applicationServerKey.length; actuel = sub; return sub; } } }), register: async () => ({}) }, configurable: true });
      window.PushManager = window.PushManager || function () {};
      window.Notification = { permission: 'default', requestPermission: async () => { window.Notification.permission = 'granted'; return 'granted'; } };
    },
    async jouer(p, ok, envois) {
      ok(await p.locator('#zr [data-rappel]').count() === 1, 'carte du rappel absente');
      await p.screenshot({ path: require('os').tmpdir() + '/l1_rappel.png', fullPage: true });
      await p.locator('#zr [data-rappel]').click(); await p.waitForTimeout(300);
      ok(await p.evaluate(() => window.cleVapid) === 65, 'clé publique mal décodée');
      ok(envois.some(e => /^push_abonnements/.test(e.u) && e.c.endpoint.includes('essai') && e.c.prenom === 'Test'), 'inscription non envoyée');
      ok(await lire(p, 'winpilot_rappel') === 1 && await p.locator('#zr [data-rappel]').count() === 0, 'carte non retirée après activation');
      await p.evaluate(() => aller('suivi'));
      ok(await p.locator('[data-rarret]').count() === 1, 'bouton d\'arrêt absent de Mon suivi');
      await p.locator('[data-rarret]').click(); await p.waitForTimeout(200);
      ok(await p.evaluate(() => window.desabonne) === 1 && await lire(p, 'winpilot_rappel') === 0, 'arrêt non pris en compte');
      ok(await p.locator('[data-rappel]').count() === 1, 'bouton d\'activation non revenu');
    } },
  { nom: 'Rappel « plus tard » et site sans clé : rien d\'affiché', cfg: { vapid: undefined, reprise: undefined }, async jouer(p, ok) {
    ok(await p.locator('#zr').innerHTML() === '', 'carte affichée sans clé de rappel');
    await p.evaluate(() => aller('suivi'));
    ok(!/Rappel et appareil/.test(await p.locator('#vue').innerText()), 'bloc appareil affiché sans configuration');
  } },
  { nom: 'iPhone hors installation : pas à pas et code de reprise', cfg: { vapid: 'BBCN', reprise: true }, ls: { winpilot_prenom: 'Test' },
    contexte: { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1' },
    async jouer(p, ok, envois) {
      ok(await p.locator('#zr .pasapas li').count() === 3, 'pas à pas absent');
      await p.locator('#zr [data-reprise]').click(); await p.waitForTimeout(200);
      ok(/123 456/.test(await p.locator('#coderep').innerText()), 'code non affiché');
      const d = envois.find(e => /rpc\/deposer_reprise/.test(e.u));
      ok(d && d.c.d.winpilot_prenom === 'Test', 'parcours non déposé');
      await p.locator('#zr').screenshot({ path: require('os').tmpdir() + '/l1_iphone.png' });
      await p.locator('#zr [data-rtard]').click();
      ok(await p.locator('#zr').innerHTML() === '', '« Plus tard » sans effet');
    } },
  { nom: 'Reprise : saisie du code sur le nouvel appareil', cfg: { reprise: true }, reprise: { winpilot_prenom: 'Amélie', winpilot_vus: '{"FA02":"2026-12-09"}', autre: 'x' },
    async jouer(p, ok) {
      ok(await p.locator('#aicode').isVisible(), 'lien « J\'ai un code » absent');
      await p.locator('#aicode').click(); await p.locator('#code').fill('12'); await p.locator('#okcode').click();
      ok(/6 chiffres/.test(await p.locator('#msgcode').innerText()), 'contrôle du code');
      await p.locator('#code').fill('123 456'); await p.locator('#okcode').click();
      await p.waitForFunction(() => typeof prenom !== 'undefined' && prenom === 'Amélie', null, { timeout: 5000 });
      ok(await p.evaluate(() => vus.FA02 === '2026-12-09' && localStorage.getItem('autre') === null), 'parcours mal repris');
      ok(/Bonjour Amélie/.test(await p.locator('#vue').innerText()), 'accueil au prénom repris');
    } },
  { nom: 'Ouverture depuis la notification', adresse: '?src=rappel', async jouer(p, ok) {
    ok(await p.evaluate(() => DEPUIS_RAPPEL && !/src=rappel/.test(location.href) && fileGC.some(o => o.path === 'ouverture-depuis-rappel')), 'ouverture depuis le rappel non comptée');
  } },
  { nom: 'Quiz d\'un module : les erreurs partent en révision', async jouer(p, ok) {
    await p.evaluate(() => { vueModule('CC50'); const m = D.modules.CC50; m.quiz.forEach((q, i) => { document.querySelector('input[name="q' + i + '"][value="' + (i < 2 ? (q.bon + 1) % q.choix.length : q.bon) + '"]').click(); }); document.querySelector('[data-valider]').click(); });
    const rev = await lire(p, 'winpilot_rev');
    ok(Object.keys(rev).sort().join() === 'CC50:0,CC50:1', 'révisions : ' + JSON.stringify(rev));
  } },
]);
