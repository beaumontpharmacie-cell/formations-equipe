// WinPilot : permet d'ouvrir la page sans connexion (après une première visite).
// Principe : on demande toujours d'abord le réseau (la page et le contenu sont donc toujours à jour) ;
// la copie gardée sur l'appareil ne sert que si le réseau est absent ou très lent.
const CACHE = 'winpilot-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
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
// Rappel du matin : la notification arrive sans contenu (aucune donnée ne transite), le texte est écrit ici.
self.addEventListener('push', e => e.waitUntil(self.registration.showNotification('WinPilot', {
  body: 'La séance du jour est prête : 2 minutes.', icon: 'icon-192.png', badge: 'icon-192.png', tag: 'seance-du-jour', data: { url: './?src=rappel' }
})));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => {
    const c = l.find(x => x.url.startsWith(self.registration.scope));
    if (c) return (c.navigate ? c.navigate(url).catch(() => null) : Promise.resolve()).then(() => c.focus());
    return self.clients.openWindow(url);
  }));
});
