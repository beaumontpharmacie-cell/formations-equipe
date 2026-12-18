// Contrôle d'affichage : sert le dépôt sur un petit serveur local, ouvre la page, parcourt les onglets, ouvre le module donné
// et signale toute erreur JavaScript ou tout fichier de contenu illisible.
// Usage depuis la racine du dépôt : node outils/tester_page.js CC50      (affiche OK ou la liste des erreurs)
const path = require('path'), fs = require('fs'), http = require('http');
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { console.log('Playwright absent : contrôle non fait'); process.exit(2); }
const R = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.pdf': 'application/pdf', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(R, p);
  if (!f.startsWith(R) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Last-Modified': fs.statSync(f).mtime.toUTCString() }); fs.createReadStream(f).pipe(r);
});
srv.listen(0, '127.0.0.1', async () => {
  const U = 'http://127.0.0.1:' + srv.address().port + '/';
  const id = process.argv[2] || '';
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  p.on('response', r => { if (r.url().startsWith(U) && r.status() >= 400) errs.push('fichier introuvable : ' + r.url().slice(U.length)); });
  await p.route(u => !u.href.startsWith(U), r => r.abort());
  await p.goto(U);
  try { await p.waitForSelector('.acc', { timeout: 15000 }); } catch (e) { errs.push('la page ne s\'ouvre pas (contenu non chargé)'); }
  const d = await p.evaluate(() => {
    const o = { version: typeof VERSION !== 'undefined' ? VERSION : '', modules: Object.keys(D.modules || {}), ordre: typeof CC_ORDRE !== 'undefined' ? CC_ORDRE : [], formations: (D.formations || []).length, actus: (D.actus || []).length };
    for (const v of ['formations', 'conseils', 'actus', 'videos', 'suivi', 'accueil']) aller(v);
    return o;
  }).catch(e => { errs.push('erreur pendant le parcours des onglets : ' + e); return { modules: [], ordre: [] }; });
  const fichiers = fs.readdirSync(path.join(R, 'modules')).filter(f => /^(CC|PA)\d+\.json$/.test(f)).map(f => f.slice(0, -5));
  for (const m of fichiers) { if (!d.modules.includes(m)) errs.push('module non affiché (illisible, sans carte ou absent de modules/ordre.json) : ' + m); }
  if (!d.formations) errs.push('aucune formation Winpharma chargée');
  try { const v = JSON.parse(fs.readFileSync(path.join(R, 'version.json'), 'utf8')).v; if (v !== d.version) errs.push('version.json ne correspond pas à index.html : lancer python3 outils/version.py'); } catch (e) { errs.push('version.json absent : lancer python3 outils/version.py'); }
  if (id) {
    if (!d.modules.includes(id)) errs.push('module absent : ' + id);
    await p.goto(U + '#conseil=' + id); await p.reload(); await p.waitForTimeout(1500);
    const t = await p.evaluate(() => { const h = document.querySelector('.module h2'); return { titre: h ? h.textContent : '', quiz: document.querySelectorAll('.q').length, prod: document.querySelectorAll('.prod').length }; });
    if (!t.titre) errs.push('le module ne s\'ouvre pas : ' + id);
    if (!t.quiz) errs.push('quiz non affiché');
    console.log(id, '|', t.titre, '|', t.quiz, 'questions |', t.prod, 'blocs produits');
  }
  await b.close(); srv.close();
  console.log(errs.length ? 'ERREURS : ' + JSON.stringify(errs) : 'OK (' + d.modules.length + ' modules, ' + d.formations + ' formations Winpharma, ' + d.actus + ' actualités)');
  process.exit(errs.length ? 1 : 0);
});
