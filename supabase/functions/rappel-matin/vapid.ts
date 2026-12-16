// Jeton d'identification du serveur auprès des services de notification (norme VAPID, RFC 8292).
// Aucune dépendance : seulement les fonctions de chiffrement standard (WebCrypto).
const b64u = (o) => btoa(typeof o === 'string' ? o : String.fromCharCode(...new Uint8Array(o))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

// jwk : la clé privée au format JWK (gardée dans le coffre Supabase) ; audience : l'origine du service de notification ; contact : adresse du responsable.
export async function jetonVapid(jwk, audience, contact, maintenant = Date.now()) {
  const cle = await crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const corps = b64u(JSON.stringify({ typ: 'JWT', alg: 'ES256' })) + '.' + b64u(JSON.stringify({ aud: audience, exp: Math.floor(maintenant / 1000) + 12 * 3600, sub: contact }));
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, cle, new TextEncoder().encode(corps));
  return corps + '.' + b64u(sig);
}

// Clé publique au format attendu par les navigateurs (65 octets, base64 « url ») à partir de la clé JWK.
export function clePublique(jwk) {
  const d = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
  const x = d(jwk.x), y = d(jwk.y), o = new Uint8Array(65);
  o[0] = 4; o.set(x, 1); o.set(y, 33);
  return b64u(o.buffer);
}

// Crée la paire de clés (une seule fois). Renvoie la clé privée au format JWK, en texte : elle part dans le coffre, nulle part ailleurs.
export async function nouvelleCle() {
  const k = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  const j = await crypto.subtle.exportKey('jwk', k.privateKey);
  return JSON.stringify({ kty: j.kty, crv: j.crv, x: j.x, y: j.y, d: j.d });
}
