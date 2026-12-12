// Crée la paire de clés du rappel du matin (une seule fois, au lancement du lot 1).
// Usage : node outils/cles_vapid.js
//   - la clé publique va dans donnees/site.json : "cfg": { …, "vapid": "<clé publique>" } ;
//   - la clé privée (JWK) va dans le secret VAPID_JWK de la fonction Supabase « rappel-matin ». Elle ne doit jamais être mise dans le dépôt.
const { webcrypto } = require('crypto');
(async () => {
  const k = await webcrypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  const jwk = await webcrypto.subtle.exportKey('jwk', k.privateKey);
  const brut = Buffer.from(await webcrypto.subtle.exportKey('raw', k.publicKey));
  console.log('Clé publique (donnees/site.json, cfg.vapid) :\n' + brut.toString('base64url'));
  console.log('\nClé privée (secret VAPID_JWK, à ne pas publier) :\n' + JSON.stringify({ kty: jwk.kty, crv: jwk.crv, x: jwk.x, y: jwk.y, d: jwk.d }));
})();
