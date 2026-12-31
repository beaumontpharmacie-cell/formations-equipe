// WinPilot : permet d'ouvrir la page sans connexion (après une première visite).
// Principe : on demande toujours d'abord le réseau (la page et le contenu sont donc toujours à jour) ;
// la copie gardée sur l'appareil ne sert que si le réseau est absent ou très lent.
const CACHE = 'winpilot-v1', LUES = 'winpilot-lues'; // LUES : actualités lues, notées par la page (noterLues)
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== LUES).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  const cle = u.origin + u.pathname;
  e.respondWith((async () => {
    const copie = () => caches.match(cle);
    const reseau = fetch(r).then(rep => {
      if (rep && rep.status === 200 && rep.type === 'basic') { const c = rep.clone(); caches.open(CACHE).then(x => x.put(cle, c)).catch(() => {}); }
      return rep;
    });
    const lent = new Promise(res => setTimeout(async () => res(await copie()), 5000));
    try { return await Promise.race([reseau, lent.then(c => c || reseau)]); }
    catch (err) { return (await copie()) || (u.pathname.endsWith('/') ? caches.match(u.origin + u.pathname + 'index.html') : Response.error()); }
  })());
});
// Rappel du matin : la notification arrive sans contenu (aucune donnée ne transite). Le titre de l'actu du jour est lu ici, dans actus.json,
// avec le même tirage que « L'actu du jour » de l'accueil (actusDuJour dans index.html ; outils/essais/actu.js vérifie que les deux concordent).
// Réseau absent ou plus lent que 6 secondes : copie gardée sur l'appareil, sinon le texte de la séance.
const hache = s => { let x = 2166136261; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; };
async function actuDuJour() {
  const copie = async () => { const c = await caches.match(new URL('actus.json', self.registration.scope).href); return c ? c.json() : null; };
  const d = await Promise.race([fetch('actus.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : copie()).catch(copie), new Promise(ok => setTimeout(() => ok(copie()), 6000))]);
  const l = await caches.open(LUES).then(c => c.match('./lues.json')).then(r => r ? r.json() : {}).catch(() => ({}));
  const z = n => String(n).padStart(2, '0'), m = new Date(), j = m.getFullYear() + '-' + z(m.getMonth() + 1) + '-' + z(m.getDate());
  const n = Math.floor((Date.now() - m.getTimezoneOffset() * 6e4) / 864e5);
  const jour = a => { const x = String(a.date || '').match(/^(\d+)\/(\d+)\/(\d{4})$/); return x ? Date.UTC(+x[3], +x[2] - 1, +x[1]) / 864e5 : 0; };
  const recent = a => a.ajoute_le && Date.now() - new Date(a.ajoute_le).getTime() < 7 * 864e5;
  const rg = a => Math.abs(jour(a) - n) <= 1 ? 0 : (recent(a) ? 1 : 2);
  const c = ((d && d.actus) || []).filter(a => a && a.id && a.titre && (!a.retirer_le || a.retirer_le >= j) && !l[a.id]);
  return c.map(a => [rg(a), hache('a:' + a.id + ':' + n), a]).sort((x, y) => x[0] - y[0] || x[1] - y[1]).map(x => x[2])[0] || null;
}
self.addEventListener('push', e => e.waitUntil(actuDuJour().catch(() => null).then(a => self.registration.showNotification(a ? 'L\'actu du jour' : 'WinPilot', {
  body: a ? a.titre : 'La séance du jour est prête : 2 minutes.', icon: 'icon-192.png', badge: 'icon-192.png', tag: 'seance-du-jour', data: { url: './?src=rappel' }
}))));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => {
    const c = l.find(x => x.url.startsWith(self.registration.scope));
    if (c) return (c.navigate ? c.navigate(url).catch(() => null) : Promise.resolve()).then(() => c.focus());
    return self.clients.openWindow(url);
  }));
});
