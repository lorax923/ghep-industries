// Parte SERVER, condivisa dalle due app. Entrambe devono usare lo STESSO database Upstash Redis.
import { Redis } from '@upstash/redis';

export const VERSION = '4.0';
export const MSG_TTL = 24 * 60 * 60; // i messaggi si cancellano da soli dopo 24 ore

const find = (re) => {
  const k = Object.keys(process.env).find((x) => re.test(x) && !/READ_ONLY/.test(x));
  return k ? process.env[k] : undefined;
};
const url = process.env.KV_REST_API_URL || process.env.ARCHIVIAZIONE_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || find(/(REST_API_URL|REDIS_REST_URL)$/);
const token = process.env.KV_REST_API_TOKEN || process.env.ARCHIVIAZIONE_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || find(/(REST_API_TOKEN|REDIS_REST_TOKEN)$/);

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
};

export const httpErr = (status, message) => Object.assign(new Error(message), { status });
export const clean = (s, n) => String(s == null ? '' : s).trim().slice(0, n);
export const okImg = (s) => typeof s === 'string' && /^data:image\/(jpeg|png|webp);base64,/.test(s) && s.length < 450000;
export const okId = (s) => typeof s === 'string' && /^[A-Za-z0-9_-]{8,64}$/.test(s);

export async function dbHealth() {
  if (!redis) return { ok: false, tipo: 'non collegato' };
  try {
    await redis.set('ghep420:selftest', Date.now(), { ex: 60 });
    const v = await redis.get('ghep420:selftest');
    return v ? { ok: true, tipo: 'redis' } : { ok: false, tipo: 'redis', errore: 'Scrittura non confermata' };
  } catch (e) {
    return { ok: false, tipo: 'redis', errore: String((e && e.message) || e).slice(0, 160) };
  }
}

// ---------- ORDINI ----------
export async function createOrder({ clientId, name, text }) {
  if (!okId(clientId)) throw httpErr(400, 'Dispositivo non valido.');
  const t = clean(text, 400);
  if (!t) throw httpErr(400, 'Scrivi cosa vuoi ordinare.');
  const n = await redis.incr(K.counter);
  const id = `GH-${String(n).padStart(3, '0')}`;
  const order = { id, clientId, client: clean(name, 40) || 'Cliente', text: t, createdAt: new Date().toISOString() };
  await redis.set(K.order(id), order);
  await redis.rpush(K.orders, id);
  await redis.rpush(K.cl(clientId), id);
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
    if (vals[i]) out.push({ ...vals[i], last: vals[n + i] || null });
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
