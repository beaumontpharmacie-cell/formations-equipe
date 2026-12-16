// Harnais de test : sert le dépôt, ouvre la page avec un état initial, laisse le scénario agir.
const path = require('path'), fs = require('fs'), http = require('http');
const { chromium } = require('playwright');
const R = path.resolve(__dirname, '..', '..');
const TYPES = { '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.js': 'text/javascript', '.webmanifest': 'application/manifest+json' };
exports.lancer = async function (scenarios) {
  const srv = http.createServer((q, r) => {
    let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
    const f = path.join(R, p);
    if (!f.startsWith(R) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; }
    r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
  });
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
  const U = 'http://127.0.0.1:' + srv.address().port + '/';
  const b = await chromium.launch();
  let echecs = 0;
  for (const sc of scenarios) {
    const ctx = await b.newContext(Object.assign({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }, sc.contexte || {}));
    const p = await ctx.newPage(), errs = [], envois = [];
    p.on('pageerror', e => errs.push(String(e)));
    await p.route(u => !u.href.startsWith(U), async r => {
      const u = r.request().url();
      if (/supabase\.co\/rest/.test(u)) {
        envois.push({ u: u.split('/rest/v1/')[1], c: r.request().postDataJSON() });
        if (/rpc\/deposer_reprise/.test(u)) return r.fulfill({ status: 200, contentType: 'application/json', body: '"123456"' });
        if (/rpc\/prendre_reprise/.test(u)) return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(sc.reprise || null) });
        return r.fulfill({ status: 201, body: '' });
      }
      return r.abort();
    });
    if (sc.cfg) await p.route(U + 'donnees/site.json', async r => {
      const j = JSON.parse(fs.readFileSync(R + '/donnees/site.json', 'utf8')); Object.assign(j.cfg, sc.cfg);
      r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(j) });
    });
    await p.addInitScript(o => { if (sessionStorage.getItem('init')) return; sessionStorage.setItem('init', '1'); for (const k in o.ls) localStorage.setItem(k, typeof o.ls[k] === 'string' ? o.ls[k] : JSON.stringify(o.ls[k])); if (o.js) eval(o.js); }, { ls: sc.ls || {}, js: sc.js || '' });
    if (sc.avant) await p.addInitScript(sc.avant);
    await p.goto(U + (sc.adresse || ''));
    await p.waitForSelector('.acc', { timeout: 15000 });
    const ok = (c, m) => { if (!c) { echecs++; console.log('   ÉCHEC :', m); } };
    try { await sc.jouer(p, ok, envois); } catch (e) { echecs++; console.log('   ERREUR scénario :', String(e).slice(0, 300)); }
    if (errs.length) { echecs++; console.log('   ERREURS JS :', errs); }
    console.log((errs.length ? 'x ' : '- ') + sc.nom);
    await ctx.close();
  }
  await b.close(); srv.close();
  console.log(echecs ? echecs + ' ÉCHEC(S)' : 'TOUT EST BON');
  process.exitCode = echecs ? 1 : 0;
};
const z = n => String(n).padStart(2, '0');
exports.jour = k => { const d = new Date(Date.now() - k * 864e5); return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()); };
