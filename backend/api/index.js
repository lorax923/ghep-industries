const express = require("express");
const cors = require("cors");
const crypto = require("crypto");
const { Redis } = require("@upstash/redis");
let webpush = null;
try { webpush = require("web-push"); } catch (e) { /* notifiche push disattivate */ }
const SEED = require("../seed");

const app = express();
app.use(cors());
app.use(express.json({ limit: "3mb" }));

// ---------- CONFIGURAZIONE ----------
const ADMIN_KEY = process.env.ADMIN_KEY || "1010";
const PRODUCTS_RESET_DAILY = process.env.PRODUCTS_RESET_DAILY === "true";
const ORDERS_RESET_DAILY = process.env.ORDERS_RESET_DAILY !== "false"; // default true (reset giornaliero)
const MSG_TTL_SEC = 24 * 60 * 60; // 24 ore esatte (86400s) per autodistruzione messaggi
const DAY_TTL = 60 * 60 * 36;
const STATI = ["in attesa", "confermato", "in preparazione", "pronto", "consegnato", "annullato"];

// ---------- STORAGE (Upstash Redis / Vercel KV) ----------
function findRedisEnv() {
  const urlKeys = [
    "KV_REST_API_URL",
    "UPSTASH_REDIS_REST_URL",
    "REDIS_REST_API_URL",
    ...Object.keys(process.env).filter((k) => k.endsWith("_KV_REST_API_URL") || k.endsWith("_UPSTASH_REDIS_REST_URL")),
  ];
  const tokenKeys = [
    "KV_REST_API_TOKEN",
    "UPSTASH_REDIS_REST_TOKEN",
    "REDIS_REST_API_TOKEN",
    ...Object.keys(process.env).filter((k) => k.endsWith("_KV_REST_API_TOKEN") || k.endsWith("_UPSTASH_REDIS_REST_TOKEN")),
  ];
  const url = urlKeys.map((k) => process.env[k]).find(Boolean);
  const token = tokenKeys.map((k) => process.env[k]).find(Boolean);
  return { url, token };
}

const { url: redisUrl, token: redisToken } = findRedisEnv();
const isVercel = !!process.env.VERCEL;
const redis = redisUrl && redisToken ? new Redis({ url: redisUrl, token: redisToken }) : null;
const mem = new Map();

// Middleware: su Vercel, se manca Redis blocca subito con messaggio chiaro invece di perdere dati silenziosamente
app.use("/api", (req, res, next) => {
  if (req.path === "/health") return next();
  if (isVercel && !redis) {
    return res.status(503).json({
      errore: "Database Redis non configurato su Vercel. Vai su Vercel -> Storage -> collega Upstash Redis al progetto API e fai Redeploy.",
    });
  }
  next();
});

const store = {
  async hset(k, f, v, ttl = 0) {
    if (redis) { await redis.hset(k, { [f]: v }); if (ttl) await redis.expire(k, ttl); }
    else { const h = mem.get(k) || {}; h[f] = v; mem.set(k, h); }
  },
  async hget(k, f) {
    if (redis) return await redis.hget(k, f);
    return (mem.get(k) || {})[f] || null;
  },
  async hgetall(k) {
    if (redis) return (await redis.hgetall(k)) || {};
    return mem.get(k) || {};
  },
  async hdel(k, f) {
    if (redis) await redis.hdel(k, f);
    else { const h = mem.get(k); if (h) delete h[f]; }
  },
  async del(k) { if (redis) await redis.del(k); else mem.delete(k); },
  async incr(k, ttl = 0) {
    if (redis) { const n = await redis.incr(k); if (n === 1 && ttl) await redis.expire(k, ttl); return n; }
    const n = (mem.get(k) || 0) + 1; mem.set(k, n); return n;
  },
  async set(k, v, ttl = 0) {
    if (redis) await (ttl ? redis.set(k, v, { ex: ttl }) : redis.set(k, v));
    else mem.set(k, v);
  },
  async get(k) {
    if (redis) return await redis.get(k);
    return mem.get(k) ?? null;
  },
};

// ---------- CHIAVI ----------
// Chiave ordine indipendente dalla mezzanotte così gli ordini creati alle 23:55 non spariscono alle 00:01!
const day = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Rome" }).format(new Date());
const K_ORDERS = "ghep:orders";
const K_COUNTER = () => `ghep:counter:${day()}`;
const kChat = (id) => `ghep:chat:${id}`;
const kProd = () => (PRODUCTS_RESET_DAILY ? `ghep:${day()}:products` : "ghep:products");
const pTTL = () => (PRODUCTS_RESET_DAILY ? DAY_TTL : 0);
const K_CLIENTS = "ghep:clients";
const K_NAMES = "ghep:names";
const K_PUSH = "ghep:push";

// ---------- PULIZIA AUTOMATICA ORDINI VECCHI E AUTODISTRUZIONE CHAT 24H ----------
async function cleanOldOrders(allOrdersObj) {
  if (!ORDERS_RESET_DAILY) return allOrdersObj;
  const now = Date.now();
  const maxAge = 36 * 60 * 60 * 1000; // 36 ore reali dalla creazione dell'ordine
  const valid = {};
  for (const [id, o] of Object.entries(allOrdersObj)) {
    const age = now - new Date(o.creatoIl || 0).getTime();
    if (age > maxAge) {
      await store.hdel(K_ORDERS, id);
      await store.del(kChat(id));
    } else {
      valid[id] = o;
    }
  }
  return valid;
}

// Legge la chat e distrugge fisicamente qualsiasi messaggio più vecchio di 24 ore senza lasciare tracce
async function getValidChat(orderId) {
  const key = kChat(orderId);
  const raw = await store.get(key);
  if (!Array.isArray(raw) || raw.length === 0) return [];
  const now = Date.now();
  const cutoff = now - MSG_TTL_SEC * 1000;
  const valid = raw.filter((m) => m && m.ts && new Date(m.ts).getTime() > cutoff);

  if (valid.length !== raw.length) {
    if (valid.length === 0) {
      // Nessun messaggio valido rimasto: cancella la chiave dal database senza lasciare tracce
      await store.del(key);
    } else {
      const oldestTs = new Date(valid[0].ts).getTime();
      const remTtl = Math.max(60, Math.ceil((oldestTs + MSG_TTL_SEC * 1000 - now) / 1000));
      await store.set(key, valid, remTtl);
    }
  }
  return valid;
}

async function appendChatMessage(orderId, msg) {
  const key = kChat(orderId);
  const valid = await getValidChat(orderId);
  const next = [...valid, msg];
  // Imposta TTL su Redis pari a 24 ore dall'ultimo messaggio (e la pulizia rimuove i singoli messaggi > 24h)
  await store.set(key, next, MSG_TTL_SEC);
  return next.length;
}

// ---------- NOTIFICHE PUSH ----------
const VAPID_PUBLIC = process.env.VAPID_PUBLIC_KEY;
const VAPID_PRIVATE = process.env.VAPID_PRIVATE_KEY;
const pushOn = !!(webpush && VAPID_PUBLIC && VAPID_PRIVATE);
if (pushOn) webpush.setVapidDetails(process.env.VAPID_SUBJECT || "mailto:admin@ghep420.com", VAPID_PUBLIC, VAPID_PRIVATE);

const subId = (endpoint) => crypto.createHash("sha1").update(endpoint).digest("hex");

async function notifyGestore(payload) {
  if (!pushOn) return;
  try {
    const subs = await store.hgetall(K_PUSH);
    const body = JSON.stringify(payload);
    await Promise.race([
      Promise.allSettled(Object.entries(subs).map(async ([id, sub]) => {
        try { await webpush.sendNotification(sub, body, { TTL: 3600, urgency: "high" }); }
        catch (e) { if (e && (e.statusCode === 404 || e.statusCode === 410)) await store.hdel(K_PUSH, id); }
      })),
      new Promise((r) => setTimeout(r, 4000)),
    ]);
  } catch (e) { console.error("push", e); }
}

// ---------- HELPER ----------
const wrap = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch((err) => {
    console.error(err);
    res.status(500).json({ errore: "Errore interno del server: " + (err.message || "sconosciuto") });
  });

const validImg = (s) => typeof s === "string" && /^data:image\/(jpeg|png|webp);base64,/.test(s) && s.length < 600000;
const normName = (s) => String(s).trim().toLowerCase().replace(/\s+/g, " ");

const requireAdmin = (req, res, next) =>
  req.get("x-admin-key") === ADMIN_KEY ? next() : res.status(401).json({ errore: "Non autorizzato" });

const requireClient = wrap(async (req, res, next) => {
  const t = req.get("x-client-token");
  const c = t ? await store.hget(K_CLIENTS, t) : null;
  if (!c) return res.status(401).json({ errore: "Sessione scaduta" });
  req.client = { id: t, nome: c.nome };
  next();
});

async function seedProducts() {
  for (const [i, p] of SEED.entries()) await store.hset(kProd(), p.id, { ...p, ordine: i }, pTTL());
}
async function getProducts() {
  if (!(await store.get(kProd() + ":init"))) {
    await seedProducts();
    await store.set(kProd() + ":init", 1, pTTL());
  }
  const all = await store.hgetall(kProd());
  return Object.values(all).sort((a, b) => a.ordine - b.ordine);
}

const pulisciProdotto = (b, id) => {
  const visti = new Set();
  const grammature = [];
  for (const g of Array.isArray(b.grammature) ? b.grammature : []) {
    const prezzo = Math.max(0, Math.round((Number(g && g.prezzo) || 0) * 100) / 100);
    const label = String((g && g.label) || "").trim().slice(0, 30) || (prezzo > 0 ? `€ ${prezzo}` : "");
    if (!label || visti.has(label)) continue;
    visti.add(label);
    grammature.push({ label, prezzo });
  }
  grammature.sort((a, b2) => a.prezzo - b2.prezzo);
  return {
    id,
    nome: String(b.nome || "").trim().slice(0, 80),
    descrizione: String(b.descrizione || "").trim().slice(0, 400),
    immagine: validImg(b.immagine) ? b.immagine : "",
    disponibile: b.disponibile !== false,
    tipi: (Array.isArray(b.tipi) ? b.tipi : []).map((s) => String(s).trim().slice(0, 40)).filter(Boolean).slice(0, 20),
    grammature: grammature.slice(0, 30),
    ordine: Number(b.ordine) || Date.now(),
  };
};

// ---------- PUBBLICHE ----------
app.get("/api/health", (req, res) =>
  res.json({
    status: redis || !isVercel ? "OK" : "ERRORE_DB",
    azienda: "GHEP 420",
    storage: redis ? "redis" : "memoria",
    vercel: isVercel,
    push: pushOn,
    autodistruzioneChatOre: 24,
  })
);

// ---------- CLIENTE ----------
app.post("/api/login", wrap(async (req, res) => {
  const nome = String((req.body && req.body.nome) || "").trim().replace(/\s+/g, " ").slice(0, 40);
  if (nome.length < 2) return res.status(400).json({ errore: "Inserisci il tuo nome (almeno 2 caratteri)." });
  const key = normName(nome);
  const tok = String((req.body && req.body.token) || "");

  let id = null;
  if (tok) {
    const c = await store.hget(K_CLIENTS, tok);
    if (c && normName(c.nome) === key) id = tok;
  }
  if (!id) id = (await store.hget(K_NAMES, key)) || crypto.randomBytes(16).toString("hex");

  const esistente = await store.hget(K_CLIENTS, id);
  await store.hset(K_CLIENTS, id, { nome, creato: (esistente && esistente.creato) || new Date().toISOString(), ultimoAccesso: new Date().toISOString() });
  await store.hset(K_NAMES, key, id);
  res.json({ token: id, nome });
}));

app.get("/api/products", requireClient, wrap(async (req, res) => {
  res.json((await getProducts()).filter((p) => p.disponibile));
}));

app.post("/api/orders", requireClient, wrap(async (req, res) => {
  const { righe, note } = req.body || {};
  if (!Array.isArray(righe) || righe.length === 0 || righe.length > 30)
    return res.status(400).json({ errore: "Il carrello è vuoto." });

  const prodotti = await getProducts();
  const out = [];
  for (const r of righe) {
    const p = prodotti.find((x) => x.id === r.productId);
    if (!p || !p.disponibile) return res.status(400).json({ errore: "Un prodotto non è più disponibile." });
    const tipo = String(r.tipo || "");
    if (p.tipi.length ? !p.tipi.includes(tipo) : tipo !== "")
      return res.status(400).json({ errore: `Tipo non valido per ${p.nome}.` });
    const g = p.grammature.length ? p.grammature.find((x) => x.label === String(r.grammatura || "")) : { label: "", prezzo: 0 };
    if (!g) return res.status(400).json({ errore: `Opzione non valida per ${p.nome}.` });
    const quantita = Number(r.quantita);
    if (!Number.isInteger(quantita) || quantita < 1 || quantita > 999)
      return res.status(400).json({ errore: `Quantità non valida per ${p.nome}.` });
    out.push({ productId: p.id, nome: p.nome, tipo, grammatura: g.label, quantita, prezzo: g.prezzo });
  }

  const n = await store.incr(K_COUNTER(), DAY_TTL);
  const ordine = {
    id: `GH-${String(n).padStart(3, "0")}`,
    clienteId: req.client.id,
    cliente: req.client.nome,
    righe: out,
    note: String(note || "").trim().slice(0, 500),
    totale: Math.round(out.reduce((s, r) => s + r.prezzo * r.quantita, 0) * 100) / 100,
    stato: "in attesa",
    creatoIl: new Date().toISOString(),
    nonLettiGestore: 0,
    nonLettiCliente: 0,
  };
  await store.hset(K_ORDERS, ordine.id, ordine);
  await notifyGestore({
    title: `Nuovo ordine ${ordine.id}`,
    body: `${ordine.cliente} · ${out.reduce((s, r) => s + r.quantita, 0)} articoli${ordine.totale > 0 ? ` · € ${ordine.totale}` : ""}`,
    tag: `ordine-${ordine.id}`,
  });
  res.status(201).json(ordine);
}));

app.get("/api/orders/mine", requireClient, wrap(async (req, res) => {
  const allObj = await cleanOldOrders(await store.hgetall(K_ORDERS));
  const all = Object.values(allObj);
  res.json(all.filter((o) => o.clienteId === req.client.id).sort((a, b) => b.creatoIl.localeCompare(a.creatoIl)));
}));

// ---------- CHAT (condivisa con autodistruzione a 24h) ----------
const chatGet = (ruolo) => async (req, res) => {
  const o = await store.hget(K_ORDERS, req.params.id);
  if (!o || (ruolo === "cliente" && o.clienteId !== req.client.id))
    return res.status(404).json({ errore: "Ordine non trovato." });

  const allValid = await getValidChat(o.id);
  const since = Math.max(0, parseInt(req.query.since, 10) || 0);
  // Se alcuni vecchi messaggi sono stati autodistrutti, `since` potrebbe essere maggiore di `allValid.length`:
  // in tal caso inviamo l'intera lista aggiornata e segnaliamo `reset: true`
  const reset = since > allValid.length;
  const msgs = reset ? allValid : allValid.slice(since);

  const campo = ruolo === "cliente" ? "nonLettiCliente" : "nonLettiGestore";
  if (o[campo] > 0) {
    o[campo] = 0;
    await store.hset(K_ORDERS, o.id, o);
  }
  res.json({ msgs, total: allValid.length, reset });
};

const chatPost = (ruolo) => async (req, res) => {
  const o = await store.hget(K_ORDERS, req.params.id);
  if (!o || (ruolo === "cliente" && o.clienteId !== req.client.id))
    return res.status(404).json({ errore: "Ordine non trovato." });
  const testo = String((req.body && req.body.testo) || "").trim().slice(0, 1000);
  const immagine = validImg(req.body && req.body.immagine) ? req.body.immagine : "";
  if (!testo && !immagine) return res.status(400).json({ errore: "Messaggio vuoto." });

  const now = Date.now();
  const m = {
    id: crypto.randomBytes(6).toString("hex"),
    da: ruolo,
    testo,
    immagine,
    ts: new Date(now).toISOString(),
    expiresAt: new Date(now + MSG_TTL_SEC * 1000).toISOString(),
  };
  const total = await appendChatMessage(o.id, m);
  const campo = ruolo === "cliente" ? "nonLettiGestore" : "nonLettiCliente";
  o[campo] = (o[campo] || 0) + 1;
  await store.hset(K_ORDERS, o.id, o);
  if (ruolo === "cliente")
    await notifyGestore({ title: `${o.cliente} · ${o.id}`, body: testo || "Ha inviato una foto", tag: `chat-${o.id}` });
  res.status(201).json({ msg: m, total });
};

// Eliminazione immediata manuale della chat senza lasciare tracce
const chatDelete = (ruolo) => async (req, res) => {
  const o = await store.hget(K_ORDERS, req.params.id);
  if (!o || (ruolo === "cliente" && o.clienteId !== req.client.id))
    return res.status(404).json({ errore: "Ordine non trovato." });
  await store.del(kChat(o.id));
  o.nonLettiCliente = 0;
  o.nonLettiGestore = 0;
  await store.hset(K_ORDERS, o.id, o);
  res.json({ ok: true });
};

app.get("/api/orders/:id/chat", requireClient, wrap(chatGet("cliente")));
app.post("/api/orders/:id/chat", requireClient, wrap(chatPost("cliente")));
app.delete("/api/orders/:id/chat", requireClient, wrap(chatDelete("cliente")));

// ---------- GESTORE ----------
app.post("/api/gestore/login", requireAdmin, (req, res) =>
  res.json({ ok: true, storage: redis ? "redis" : "memoria", push: pushOn })
);

app.get("/api/gestore/products", requireAdmin, wrap(async (req, res) => res.json(await getProducts())));

app.post("/api/gestore/products", requireAdmin, wrap(async (req, res) => {
  await getProducts();
  const p = pulisciProdotto(req.body || {}, "p" + Date.now().toString(36));
  if (!p.nome) return res.status(400).json({ errore: "Scrivi il nome del prodotto." });
  await store.hset(kProd(), p.id, p, pTTL());
  res.status(201).json(p);
}));

app.put("/api/gestore/products/:id", requireAdmin, wrap(async (req, res) => {
  const esistente = await store.hget(kProd(), req.params.id);
  if (!esistente) return res.status(404).json({ errore: "Prodotto non trovato." });
  const p = pulisciProdotto({ ...esistente, ...req.body, ordine: esistente.ordine }, req.params.id);
  if (!p.nome) return res.status(400).json({ errore: "Scrivi il nome del prodotto." });
  await store.hset(kProd(), p.id, p, pTTL());
  res.json(p);
}));

app.delete("/api/gestore/products/:id", requireAdmin, wrap(async (req, res) => {
  await store.hdel(kProd(), req.params.id);
  res.json({ ok: true });
}));

app.post("/api/gestore/products/reset", requireAdmin, wrap(async (req, res) => {
  await store.del(kProd());
  await seedProducts();
  await store.set(kProd() + ":init", 1, pTTL());
  res.json({ ok: true });
}));

app.get("/api/gestore/orders", requireAdmin, wrap(async (req, res) => {
  const allObj = await cleanOldOrders(await store.hgetall(K_ORDERS));
  const all = Object.values(allObj);
  res.json(all.sort((a, b) => b.creatoIl.localeCompare(a.creatoIl)));
}));

app.patch("/api/gestore/orders/:id", requireAdmin, wrap(async (req, res) => {
  const { stato } = req.body || {};
  if (!STATI.includes(stato)) return res.status(400).json({ errore: "Stato non valido." });
  const o = await store.hget(K_ORDERS, req.params.id);
  if (!o) return res.status(404).json({ errore: "Ordine non trovato." });
  o.stato = stato;
  await store.hset(K_ORDERS, o.id, o);
  res.json(o);
}));

app.delete("/api/gestore/orders/:id", requireAdmin, wrap(async (req, res) => {
  await store.hdel(K_ORDERS, req.params.id);
  await store.del(kChat(req.params.id));
  res.json({ ok: true });
}));

app.get("/api/gestore/orders/:id/chat", requireAdmin, wrap(chatGet("gestore")));
app.post("/api/gestore/orders/:id/chat", requireAdmin, wrap(chatPost("gestore")));
app.delete("/api/gestore/orders/:id/chat", requireAdmin, wrap(chatDelete("gestore")));

// ---------- NOTIFICHE DEL GESTORE ----------
app.get("/api/gestore/push-key", requireAdmin, (req, res) => res.json({ key: pushOn ? VAPID_PUBLIC : null }));

app.post("/api/gestore/push/subscribe", requireAdmin, wrap(async (req, res) => {
  const sub = req.body && req.body.subscription;
  if (!sub || !sub.endpoint || !sub.keys) return res.status(400).json({ errore: "Sottoscrizione non valida." });
  await store.hset(K_PUSH, subId(sub.endpoint), sub);
  res.json({ ok: true });
}));

app.post("/api/gestore/push/unsubscribe", requireAdmin, wrap(async (req, res) => {
  const ep = req.body && req.body.endpoint;
  if (ep) await store.hdel(K_PUSH, subId(ep));
  res.json({ ok: true });
}));

app.post("/api/gestore/push/test", requireAdmin, wrap(async (req, res) => {
  if (!pushOn) return res.status(400).json({ errore: "Notifiche non configurate sul server (mancano le chiavi VAPID)." });
  await notifyGestore({ title: "GHEP 420", body: "Le notifiche funzionano. Riceverai un avviso per ogni nuovo ordine.", tag: "test" });
  res.json({ ok: true });
}));

module.exports = app;

if (require.main === module) {
  const PORT = process.env.PORT || 5001;
  app.listen(PORT, () => console.log(`GHEP 420 API su http://localhost:${PORT}`));
}
