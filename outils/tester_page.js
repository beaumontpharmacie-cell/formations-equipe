// Contrôle d'affichage : ouvre index.html, puis le module donné, et signale toute erreur JavaScript.
// Usage depuis la racine du dépôt : node outils/tester_page.js CC50      (affiche OK ou la liste des erreurs)
const path = require('path');
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { console.log('Playwright absent : contrôle non fait'); process.exit(2); }
(async () => {
  const id = process.argv[2] || '';
  const f = 'file://' + path.resolve(__dirname, '..', 'index.html');
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  await p.goto(f); await p.waitForTimeout(800);
  const d = await p.evaluate(() => { const D = JSON.parse(document.getElementById('donnees').textContent);
    return { maj: D.maj, modules: Object.keys(D.modules), cartes: D.conseils.map(c => c.id), ordre: typeof CC_ORDRE !== 'undefined' ? CC_ORDRE : [] }; });
  try { const v = JSON.parse(require('fs').readFileSync(path.resolve(__dirname, '..', 'version.json'), 'utf8')).v; if (v !== d.maj) errs.push('version.json ne correspond pas à la page : lancer python3 outils/maj_modules.py'); } catch (e) { errs.push('version.json absent : lancer python3 outils/maj_modules.py'); }
  for (const m of d.modules) { if (!d.cartes.includes(m)) errs.push('module sans carte : ' + m); if (!d.ordre.includes(m)) errs.push('module hors ordre : ' + m); }
  if (id) {
    if (!d.modules.includes(id)) errs.push('module absent : ' + id);
    await p.goto(f + '#conseil=' + id); await p.reload(); await p.waitForTimeout(1200);
    const t = await p.evaluate(() => { const h = document.querySelector('.module h2'); return { titre: h ? h.textContent : '', quiz: document.querySelectorAll('.q').length, prod: document.querySelectorAll('.prod').length }; });
    if (!t.titre) errs.push('le module ne s\'ouvre pas : ' + id);
    if (!t.quiz) errs.push('quiz non affiché');
    console.log(id, '|', t.titre, '|', t.quiz, 'questions |', t.prod, 'blocs produits');
  }
  await b.close();
  console.log(errs.length ? 'ERREURS : ' + JSON.stringify(errs) : 'OK (' + d.modules.length + ' modules)');
  process.exit(errs.length ? 1 : 0);
})();
