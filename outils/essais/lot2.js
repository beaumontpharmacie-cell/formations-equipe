const { lancer, jour } = require('./harnais.js');
const lire = (p, k) => p.evaluate(k => JSON.parse(localStorage.getItem(k)), k);
const clic = (p, attr, juste) => p.evaluate(([attr, juste]) => {
  const x = revS.l[revS.k], bon = D.modules[x[0]].quiz[x[1]].bon, bs = [...document.querySelectorAll('[' + attr + ']')];
  (juste ? bs.find(b => +b.getAttribute(attr) === bon) : bs.find(b => +b.getAttribute(attr) !== bon)).click();
}, [attr, juste]);
lancer([
  { nom: 'Révision : paliers 1, 3, 7 jours puis acquise', ls: { winpilot_prenom: 'Test', winpilot_rev: { 'CC50:0': { b: 0, d: 1 }, 'CC50:1': { b: 2, d: 1 }, 'CC51:0': { b: 1, d: 1 }, 'CC52:3': { b: 0, d: 9999999 } } }, async jouer(p, ok, envois) {
    ok(/3 questions à revoir/.test(await p.locator('#zv').innerText()), 'carte des révisions : ' + await p.locator('#zv').innerText());
    await p.screenshot({ path: require('os').tmpdir() + '/l2_accueil.png', fullPage: true });
    await p.locator('#zv [data-reviser]').click();
    ok(await p.locator('.revision .pas i').count() === 3, 'trois questions attendues');
    const ordre = await p.evaluate(() => revS.l.map(x => x[0] + ':' + x[1]));
    const n = await p.evaluate(() => numJour());
    for (let k = 0; k < 3; k++) { await clic(p, 'data-vrep', ordre[k] !== 'CC51:0'); if (k === 0) await p.screenshot({ path: require('os').tmpdir() + '/l2_revision.png' }); await p.locator('[data-vnext]').click(); }
    const rev = await lire(p, 'winpilot_rev');
    ok(rev['CC50:0'] && rev['CC50:0'].b === 1 && rev['CC50:0'].d === n + 3, 'palier 1 → 3 jours : ' + JSON.stringify(rev['CC50:0']));
    ok(!rev['CC50:1'] && await lire(p, 'winpilot_acq') === 1, 'question acquise non retirée');
    ok(rev['CC51:0'].b === 0 && rev['CC51:0'].d === n + 1, 'question manquée : retour demain');
    ok(rev['CC52:3'].d === 9999999, 'question non due modifiée');
    const t = await p.locator('.revision').innerText();
    ok(/Révision terminée : 2 sur 3/.test(t) && /1 question acquise/.test(t) && /Revoir : Constipation/.test(t), 'bilan : ' + t.slice(0, 200));
    ok(envois.some(e => e.c.formation_id === 'R-CC51-0' && e.c.vu === false) && envois.some(e => e.c.formation_id === 'REVISION'), 'envois : ' + JSON.stringify(envois.map(e => e.c.formation_id)));
    await p.goBack(); await p.waitForSelector('.acc');
    ok(await p.locator('#zv').innerHTML() === '', 'carte des révisions encore affichée');
    await p.evaluate(() => aller('suivi'));
    ok(/0 à revoir aujourd'hui · 3 en cours · 1 acquise/.test(await p.locator('#vue').innerText()), 'résumé dans Mon suivi');
  } },
  { nom: 'Réussite avant la date prévue : sans effet', ls: { winpilot_rev: { 'CC50:0': { b: 1, d: 9999999 } } }, async jouer(p, ok) {
    await p.evaluate(() => noterReponse('CC50', 0, true));
    ok((await lire(p, 'winpilot_rev'))['CC50:0'].b === 1, 'palier modifié à tort');
    await p.evaluate(() => noterReponse('CC50', 0, false));
    ok((await lire(p, 'winpilot_rev'))['CC50:0'].b === 0, 'échec non pris en compte');
  } },
  { nom: 'Produit de la semaine : carte, comptage, point unique', ls: { winpilot_prenom: 'Test' }, async jouer(p, ok, envois) {
    const pr = await p.evaluate(() => { const a = produitSemaine(), b = produitSemaine(); return { id: a.id, n: a.x.n, meme: a.x === b.x, gr: CC_GROUPES.slice(0, 1).some(g => g[2].includes(a.id)) }; });
    ok(pr.meme && pr.gr, 'tirage instable ou hors des formations courantes');
    ok((await p.locator('#zp h3').innerText()) === pr.n, 'titre de la carte');
    await p.locator('#zp').screenshot({ path: require('os').tmpdir() + '/l2_produit.png' });
    await p.locator('#zp [data-conseille]').click();
    ok(await p.evaluate(() => points()) === 1, 'point du premier conseil');
    for (let k = 0; k < 6; k++) await p.locator('#zp [data-conseille]').click();
    const s = await lire(p, 'winpilot_prod');
    ok(s.n === 5 && await p.evaluate(() => points()) === 1, 'plafond de 5 par jour et 1 point par semaine : ' + JSON.stringify(s));
    ok(/Conseillé 5 fois cette semaine/.test(await p.locator('#zp').innerText()), 'compteur affiché');
    ok(envois.filter(e => e.c.formation_id === 'PROD-' + pr.id).length === 5, 'envois par prénom');
    await p.locator('#zp [data-mod]').click();
    ok(await p.locator('.module h2').count() === 1, 'la formation ne s\'ouvre pas');
  } },
  { nom: 'Produit : nouvelle semaine, compteur remis à zéro', ls: { winpilot_prod: { sem: '2020-S01', n: 4, j: {} } }, async jouer(p, ok) {
    ok(!/Conseillé/.test(await p.locator('#zp').innerText()), 'ancien compteur affiché');
    await p.locator('#zp [data-conseille]').click();
    ok((await lire(p, 'winpilot_prod')).n === 1, 'compteur non remis à zéro');
  } },
  { nom: 'Tous les tirages de produit sont affichables (60 semaines)', async jouer(p, ok) {
    const r = await p.evaluate(() => { const vrai = semaineId, vus = new Set(); let pb = 0; for (let k = 0; k < 60; k++) { semaineId = () => 'T-S' + k; const x = produitSemaine(); if (!x || !x.x.n || !x.x.q || !blocProduit()) pb++; else vus.add(x.id); } semaineId = vrai; return { pb, n: vus.size }; });
    ok(r.pb === 0 && r.n >= 15, 'tirages : ' + JSON.stringify(r));
  } },
]);
