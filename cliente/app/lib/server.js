// Parte SERVER, condivisa dalle due app. Entrambe devono usare lo STESSO database Upstash Redis.
import { Redis } from '@upstash/redis';

export const VERSION = '4.1';
export const MSG_TTL = 24 * 60 * 60; // messaggi e ordini si cancellano da soli dopo 24 ore
export const ORDER_TTL = MSG_TTL;

const find = (re) => {
  const k = Object.keys(process.env).find((x) => re.test(x) && !/READ_ONLY/.test(x));
  return k ? process.env[k] : undefined;
};
let url = process.env.KV_REST_API_URL || process.env.ARCHIVIAZIONE_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || find(/(REST_API_URL|REDIS_REST_URL)$/);
let token = process.env.KV_REST_API_TOKEN || process.env.ARCHIVIAZIONE_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || find(/(REST_API_TOKEN|REDIS_REST_TOKEN)$/);

// Alternativa: se c'è solo l'indirizzo "rediss://default:TOKEN@xxx.upstash.io:6379" (KV_URL / REDIS_URL),
// ricava da lì l'indirizzo REST e il token di Upstash.
if (!url || !token) {
  const tcp = process.env.KV_URL || process.env.REDIS_URL || process.env.UPSTASH_REDIS_URL || find(/(KV_URL|REDIS_URL)$/);
  try {
    const u = tcp ? new URL(tcp) : null;
    if (u && /upstash\.io$/i.test(u.hostname) && u.password) {
      url = url || `https://${u.hostname}`;
      token = token || decodeURIComponent(u.password);
    }
  } catch (e) { /* indirizzo non valido */ }
}

// Solo i NOMI delle variabili trovate (mai i valori), per capire cosa manca
export const envTrovate = () => Object.keys(process.env).filter((k) => /(REDIS|KV_|UPSTASH|REST_API)/.test(k)).sort();

export const redis = url && token ? new Redis({ url, token }) : null;

export const K = {
  counter: 'ghep420:counter',
  orders: 'ghep420:orders',           // elenco di tutti gli id ordine
  order: (id) => `ghep420:o:${id}`,    // un ordine = una chiave (nessuna sovrascrittura tra ordini)
  cl: (cid) => `ghep420:cl:${cid}`,    // ordini di un dispositivo
  mi: (oid) => `ghep420:mi:${oid}`,    // id dei messaggi di un ordine
  msg: (id) => `ghep420:m:${id}`,      // un messaggio = una chiave, con scadenza propria
  lm: (oid) => `ghep420:lm:${oid}`,    // ultimo messaggio (solo orario e mittente)
  config: 'ghep420:config',
  products: 'ghep420:products',       // elenco degli id prodotto (in ordine di menu)
  prod: (id) => `ghep420:p:${id}`,     // un prodotto = una chiave
  dev: (cid) => `ghep420:dev:${cid}`,  // dispositivo cliente registrato
  devs: 'ghep420:devs',                // insieme dei dispositivi registrati
};

export const httpErr = (status, message) => Object.assign(new Error(message), { status });
export const clean = (s, n) => String(s == null ? '' : s).trim().slice(0, n);
export const okImg = (s) => typeof s === 'string' && /^data:image\/(jpeg|png|webp);base64,/.test(s) && s.length < 450000;
export const okId = (s) => typeof s === 'string' && /^[A-Za-z0-9_-]{8,64}$/.test(s);

export async function dbHealth() {
  if (!redis) return { ok: false, tipo: 'non collegato', variabili: envTrovate() };
  try {
    await redis.set('ghep420:selftest', Date.now(), { ex: 60 });
    const v = await redis.get('ghep420:selftest');
    return v ? { ok: true, tipo: 'redis' } : { ok: false, tipo: 'redis', errore: 'Scrittura non confermata' };
  } catch (e) {
    return { ok: false, tipo: 'redis', errore: String((e && e.message) || e).slice(0, 160) };
  }
}

// ---------- DISPOSITIVI CLIENTE ----------
// Ogni telefono ha un id salvato in locale: qui lo registriamo e ne ricordiamo il nome.
export async function registerDevice(clientId, name) {
  if (!okId(clientId)) throw httpErr(400, 'Dispositivo non valido.');
  const prev = (await redis.get(K.dev(clientId))) || {};
  const nm = clean(name, 40) || prev.name || '';
  const now = new Date().toISOString();
  const dev = { id: clientId, name: nm, createdAt: prev.createdAt || now, lastSeen: now };
  await redis.set(K.dev(clientId), dev);
  await redis.sadd(K.devs, clientId);
  return dev;
}
export const getDevice = (clientId) => redis.get(K.dev(clientId));
export const countDevices = async () => (await redis.scard(K.devs)) || 0;

// ---------- PRODOTTI (menu) ----------
const okPrezzi = (arr) => [...new Set((Array.isArray(arr) ? arr : [])
  .map((x) => Math.round(Number(x) * 100) / 100)
  .filter((x) => Number.isFinite(x) && x > 0 && x <= 10000))].sort((a, b) => a - b).slice(0, 20);

export async function listProducts({ soloDisponibili = false } = {}) {
  const ids = (await redis.lrange(K.products, 0, -1)) || [];
  if (!ids.length) return [];
  const vals = await redis.mget(...ids.map(K.prod));
  const out = [];
  for (let i = 0; i < ids.length; i++) {
    if (!vals[i]) { await redis.lrem(K.products, 0, ids[i]); continue; }
    if (soloDisponibili && !vals[i].available) continue;
    out.push(vals[i]);
  }
  return out;
}

export async function saveProduct(p) {
  const name = clean(p.name, 60);
  if (!name) throw httpErr(400, 'Inserisci il nome del prodotto.');
  const prices = okPrezzi(p.prices);
  if (!prices.length) throw httpErr(400, 'Scegli almeno un prezzo.');
  let id = clean(p.id, 30);
  const prev = id ? await redis.get(K.prod(id)) : null;
  if (id && !prev) throw httpErr(404, 'Prodotto non trovato.');
  if (!id) id = 'P' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  let image = prev ? prev.image : '';
  if (p.image === '') image = '';
  else if (okImg(p.image)) image = p.image;
  else if (p.image && p.image !== 'keep') throw httpErr(400, 'Foto non valida o troppo grande.');
  const prod = {
    id, name, desc: clean(p.desc, 200), image, prices,
    available: p.available !== false,
    updatedAt: new Date().toISOString(), createdAt: prev ? prev.createdAt : new Date().toISOString(),
  };
  await redis.set(K.prod(id), prod);
  if (!prev) await redis.rpush(K.products, id);
  return prod;
}

export async function deleteProduct(id) {
  id = clean(id, 30);
  await redis.del(K.prod(id));
  await redis.lrem(K.products, 0, id);
}

// ---------- ORDINI (si cancellano da soli dopo 24 ore) ----------
const euro = (n) => `${Number(n).toLocaleString('it-IT', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })} €`;

export async function createOrder({ clientId, name, items, note }) {
  if (!okId(clientId)) throw httpErr(400, 'Dispositivo non valido.');
  const nota = clean(note, 300);
  const richiesti = (Array.isArray(items) ? items : []).slice(0, 30);
  if (!richiesti.length) throw httpErr(400, 'Scegli almeno un prodotto dal menu.');
  const ids = [...new Set(richiesti.map((x) => clean(x && x.productId, 30)))];
  const vals = await redis.mget(...ids.map(K.prod));
  const prodotti = Object.fromEntries(ids.map((id, i) => [id, vals[i]]));
  const righe = [];
  for (const r of richiesti) {
    const p = prodotti[clean(r && r.productId, 30)];
    const price = Math.round(Number(r && r.price) * 100) / 100;
    const qty = Math.min(20, Math.max(1, parseInt(r && r.qty, 10) || 1));
    if (!p || !p.available) throw httpErr(409, 'Un prodotto scelto non è più disponibile. Aggiorna il menu.');
    if (!p.prices.includes(price)) throw httpErr(409, `Il prezzo di ${p.name} è cambiato. Aggiorna il menu.`);
    righe.push({ productId: p.id, name: p.name, price, qty });
  }
  const total = Math.round(righe.reduce((s, r) => s + r.price * r.qty, 0) * 100) / 100;
  const text = righe.map((r) => `${r.qty} × ${r.name} · ${euro(r.price)}`).join('\n') + (nota ? `\nNota: ${nota}` : '');
  const dev = await registerDevice(clientId, name);
  const n = await redis.incr(K.counter);
  const id = `GH-${String(n).padStart(3, '0')}`;
  const order = { id, clientId, client: dev.name || 'Cliente', items: righe, total, note: nota, text, createdAt: new Date().toISOString() };
  await redis.set(K.order(id), order, { ex: ORDER_TTL });
  await redis.rpush(K.orders, id);
  await redis.rpush(K.cl(clientId), id);
  await redis.expire(K.cl(clientId), ORDER_TTL);
  return order;
}

export const getOrder = (id) => redis.get(K.order(clean(id, 20)));

// Carica gli ordini di un elenco di id (con l'ultimo messaggio) in UNA richiesta
export async function loadOrders(ids, idxKey) {
  if (!ids.length) return [];
  const n = ids.length;
  const vals = await redis.mget(...ids.map(K.order), ...ids.map(K.lm));
  const out = [];
  for (let i = 0; i < n; i++) {
    const o = vals[i];
    if (o && Date.now() - Date.parse(o.createdAt) < ORDER_TTL * 1000) out.push({ ...o, last: vals[n + i] || null });
    else if (o) await destroyOrder(o);
    else await redis.lrem(idxKey, 0, ids[i]);
  }
  return out;
}

export async function destroyOrder(o) {
  const ids = (await redis.lrange(K.mi(o.id), 0, -1)) || [];
  await redis.del(K.order(o.id), K.mi(o.id), K.lm(o.id), ...ids.map(K.msg));
  await redis.lrem(K.orders, 0, o.id);
  if (o.clientId) await redis.lrem(K.cl(o.clientId), 0, o.id);
}

// ---------- MESSAGGI (ognuno si autodistrugge dopo 24 ore) ----------
const idTs = (id) => parseInt(String(id).split('-')[0], 36) || 0;

export async function listMessages(orderId, since = 0) {
  const ids = (await redis.lrange(K.mi(orderId), 0, -1)) || [];
  const limite = Date.now() - MSG_TTL * 1000;
  for (const id of ids.filter((x) => idTs(x) <= limite)) await redis.lrem(K.mi(orderId), 0, id);
  const nuovi = ids.filter((x) => idTs(x) > limite && idTs(x) > since);
  if (!nuovi.length) return [];
  return (await redis.mget(...nuovi.map(K.msg))).filter(Boolean);
}

export async function addMessage(order, from, text, image) {
  const t = clean(text, 1000);
  const img = okImg(image) ? image : '';
  if (!t && !img) throw httpErr(400, 'Messaggio vuoto.');
  const now = Date.now();
  const id = `${now.toString(36).padStart(9, '0')}-${Math.random().toString(36).slice(2, 8)}`;
  const msg = { id, from, text: t, image: img, at: new Date(now).toISOString() };
  await redis.set(K.msg(id), msg, { ex: MSG_TTL });
  await redis.rpush(K.mi(order.id), id);
  await redis.expire(K.mi(order.id), MSG_TTL);
  await redis.set(K.lm(order.id), { at: msg.at, from }, { ex: MSG_TTL });
  return msg;
}

// ---------- CONFIGURAZIONE (link della piattaforma clienti) ----------
export const getConfig = async () => (await redis.get(K.config)) || {};
export async function setConfig({ clientUrl }) {
  const u = clean(clientUrl, 300);
  if (u && !/^https?:\/\/[^\s]+\.[^\s]+$/i.test(u)) throw httpErr(400, 'Il link non è valido (deve iniziare con https://).');
  await redis.set(K.config, { clientUrl: u });
  return { clientUrl: u };
}
