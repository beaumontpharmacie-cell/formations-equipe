const { lancer } = require('./harnais.js');
const lire = (p, k) => p.evaluate(k => JSON.parse(localStorage.getItem(k)), k);
const z = n => String(n).padStart(2, '0'), fmtj = d => d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate());
const auj = new Date(), lundi = new Date(auj.getFullYear(), auj.getMonth(), auj.getDate() - ((auj.getDay() || 7) - 1) - 7);
const sd = k => fmtj(new Date(lundi.getFullYear(), lundi.getMonth(), lundi.getDate() + k)); // jour k de la semaine dernière
const semJs = "(function(d){var t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())),j=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-j);return t.getUTCFullYear()+'-S'+String(Math.ceil(((t-Date.UTC(t.getUTCFullYear(),0,1))/864e5+1)/7)).padStart(2,'0')})";
const reussi = le => ({ n: 8, sur: 8, le: le, t: 1, pts: 5 });
const toutJuste = (p, id) => p.evaluate(id => { vueModule(id); D.modules[id].quiz.forEach((q, i) => document.querySelector('input[name="q' + i + '"][value="' + q.bon + '"]').click()); document.querySelector('[data-valider]').click(); }, id);
lancer([
  { nom: 'Domaines : liste, titre déjà mérité attribué sans bruit', ls: { winpilot_quiz: { CC03: reussi('2026-12-01'), CC24: reussi('2026-12-02'), CC50: reussi('2026-12-02') } }, async jouer(p, ok) {
    ok(await p.locator('.toast').count() === 0, 'message affiché pour un titre ancien');
    ok((await lire(p, 'winpilot_ref')).join() === 'SEXE', 'titre non attribué : ' + JSON.stringify(await lire(p, 'winpilot_ref')));
    await p.evaluate(() => aller('suivi'));
    ok(await p.locator('.dom').count() === 10, 'dix domaines attendus : ' + await p.locator('.dom').count());
    const t = await p.locator('.dom', { hasText: 'Contraception' }).innerText();
    ok(/Référent/.test(t) && /2 sur 2/.test(t), 'domaine complet : ' + t);
    ok(/1 sur 5/.test(await p.locator('.dom', { hasText: 'Digestif' }).innerText()), 'Digestif 1 sur 5');
    await p.screenshot({ path: require('os').tmpdir() + '/l3_domaines.png', fullPage: true });
    await p.locator('.dom', { hasText: 'Digestif' }).click();
    ok((await p.locator('.module h2').innerText()) === 'Constipation et hémorroïdes', 'la suite du domaine ne s\'ouvre pas');
  } },
  { nom: 'Titre de Référent gagné en réussissant le dernier quiz', ls: { winpilot_prenom: 'Test', winpilot_quiz: { CC03: reussi('2026-12-01') } }, async jouer(p, ok, envois) {
    await toutJuste(p, 'CC24');
    ok(/Référent Contraception/.test(await p.locator('.toast').last().innerText()), 'message du titre');
    ok((await lire(p, 'winpilot_ref')).includes('SEXE') && envois.some(e => e.c.formation_id === 'REF-SEXE'), 'titre non enregistré');
  } },
  { nom: 'Titre conservé quand une formation s\'ajoute au domaine', ls: { winpilot_ref: ['DIG'] }, async jouer(p, ok) {
    await p.evaluate(() => aller('suivi'));
    const t = await p.locator('.dom', { hasText: 'Digestif' }).innerText();
    ok(/Référent/.test(t) && /Nouvelle formation à valider/.test(t), t);
  } },
  { nom: 'Bilan de la semaine : chiffres, point fort, « J\'ai vu »', js: "localStorage.setItem('winpilot_semaines', JSON.stringify({[" + semJs + "(new Date(Date.now()-7*864e5))]: 10}))",
    ls: { winpilot_prenom: 'Test', winpilot_jours: { [sd(0)]: 3, [sd(1)]: 3, [sd(3)]: 1, [sd(4)]: 3, '2020-01-01': 3 }, winpilot_vus: { FA02: sd(2), TP04: sd(2), SG01: '2020-01-01', CC50: sd(1) }, winpilot_quiz: { CC50: reussi(sd(1)), CC51: reussi(sd(5)), CC52: reussi('2020-01-01') }, winpilot_qdjpts: '14' },
    async jouer(p, ok) {
      const t = await p.locator('#zb').innerText();
      ok(/3\s*séances du jour/.test(t) && /2\s*quiz réussis/.test(t) && /2\s*fiches Winpharma/.test(t), 'chiffres : ' + t.replace(/\n/g, ' | '));
      const pts = await p.evaluate(() => points());
      ok(new RegExp('\\+' + String(Math.round((pts - 10) * 10) / 10).replace('.', ',') + '\\s*points').test(t), 'points gagnés (' + pts + ') : ' + t.replace(/\n/g, ' | '));
      ok(/Votre point fort\. Digestif : 2 quiz réussis sur 5/.test(t) && /À travailler cette semaine\. ORL et respiratoire/.test(t), 'domaines : ' + t.replace(/\n/g, ' | '));
      await p.locator('#zb').screenshot({ path: require('os').tmpdir() + '/l3_bilan.png' });
      await p.locator('#zb [data-bilanvu]').click();
      ok(await p.locator('#zb').innerHTML() === '', 'bilan non retiré');
      await p.reload(); await p.waitForSelector('.acc');
      ok(await p.locator('#zb').innerHTML() === '', 'bilan revenu après rechargement');
      await p.evaluate(() => aller('suivi'));
      ok(await p.locator('.bilan').count() === 1 && await p.locator('.bilan [data-bilanvu]').count() === 0, 'bilan dans Mon suivi');
      await p.locator('.bilan [data-bilan]').click();
      ok(await p.locator('.module h2').count() === 1, 'bouton du bilan');
    } },
  { nom: 'Bilan : semaine sans activité', ls: { winpilot_prenom: 'Test' }, async jouer(p, ok) {
    const t = await p.locator('#zb').innerText();
    ok(/Pas de séance la semaine dernière/.test(t) && /Commencer : /.test(t), t);
  } },
  { nom: 'Nouvel arrivant : pas de bilan sur l\'accueil', async jouer(p, ok) {
    ok(await p.locator('#zb').innerHTML() === '', 'bilan affiché à un nouvel arrivant');
    ok(Object.keys(await lire(p, 'winpilot_semaines')).length === 1, 'semaine non notée');
  } },
  { nom: 'Fichier des domaines absent : le site s\'ouvre quand même', avant: () => {}, contexte: {}, adresse: '', ls: {},
    js: '', async jouer(p, ok) {
      await p.route('**/donnees/domaines.json', r => r.fulfill({ status: 404, body: '' }));
      await p.evaluate(() => { localStorage.removeItem('winpilot_donnees'); });
      await p.reload(); await p.waitForSelector('.acc');
      await p.evaluate(() => aller('suivi'));
      ok(await p.locator('.dom').count() === 1 && /Autres sujets/.test(await p.locator('.dom').innerText()), 'repli « Autres sujets »');
    } },
]);
