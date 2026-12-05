const express = require("express");
const cors = require("cors");
const crypto = require("crypto");
const { Redis } = require("@upstash/redis");
const SEED = require("../seed");

const app = express();
app.use(cors());
app.use(express.json({ limit: "3mb" }));

const ADMIN_KEY = process.env.ADMIN_KEY || "ghep-admin";
const PRODUCTS_RESET_DAILY = process.env.PRODUCTS_RESET_DAILY === "true";
const TTL = 60 * 60 * 36; // i dati giornalieri scadono comunque dopo 36 ore
const STATI = ["in attesa", "confermato", "in preparazione", "pronto", "consegnato", "annullato"];

// ---------- STORAGE (Redis su Vercel, memoria in locale) ----------
const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const redis = url && token ? new Redis({ url, token }) : null;
const mem = new Map();

const store = {
  async hset(k, f, v, ttl = TTL) {
    if (redis) {
      await redis.hset(k, { [f]: v });
      if (ttl) await redis.expire(k, ttl);
    } else {
      const h = mem.get(k) || {};
      h[f] = v;
      mem.set(k, h);
    }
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
  async del(k) {
    if (redis) await redis.del(k);
    else mem.delete(k);
  },
  async incr(k) {
    if (redis) {
      const n = await redis.incr(k);
      if (n === 1) await redis.expire(k, TTL);
      return n;
    }
    const n = (mem.get(k) || 0) + 1;
    mem.set(k, n);
    return n;
  },
  async rpush(k, v) {
    if (redis) { await redis.rpush(k, v); await redis.expire(k, TTL); }
    else { const l = mem.get(k) || []; l.push(v); mem.set(k, l); }
  },
  async lrange(k) {
    if (redis) return (await redis.lrange(k, 0, -1)) || [];
    return mem.get(k) || [];
  },
  async set(k, v, ttl = TTL) {
    if (redis) await (ttl ? redis.set(k, v, { ex: ttl }) : redis.set(k, v));
    else mem.set(k, v);
  },
  async get(k) {
    if (redis) return await redis.get(k);
    return mem.get(k) ?? null;
  },
};

// ---------- CHIAVI: tutto ciò che è "del giorno" contiene la data (ora italiana) ----------
const day = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Rome" }).format(new Date());
const kOrders = () => `ghep:${day()}:orders`;
const kCounter = () => `ghep:${day()}:counter`;
const kChat = (id) => `ghep:${day()}:chat:${id}`;
const kClient = (t) => `ghep:${day()}:client:${t}`;
const kProd = () => (PRODUCTS_RESET_DAILY ? `ghep:${day()}:products` : "ghep:products");
const pTTL = () => (PRODUCTS_RESET_DAILY ? TTL : 0);

// ---------- HELPER ----------
const wrap = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch((err) => {
    console.error(err);
    res.status(500).json({ errore: "Errore interno del server" });
  });

const validImg = (s) =>
  typeof s === "string" && /^data:image\/(jpeg|png|webp);base64,/.test(s) && s.length < 600000;

const requireAdmin = (req, res, next) =>
  req.get("x-admin-key") === ADMIN_KEY ? next() : res.status(401).json({ errore: "Non autorizzato" });

const requireClient = wrap(async (req, res, next) => {
  const t = req.get("x-client-token");
  const c = t ? await store.get(kClient(t)) : null;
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

const pulisciProdotto = (b, id) => ({
  id,
  nome: String(b.nome || "").trim().slice(0, 80),
  descrizione: String(b.descrizione || "").trim().slice(0, 400),
  immagine: validImg(b.immagine) ? b.immagine : "",
  disponibile: b.disponibile !== false,
  tipi: (Array.isArray(b.tipi) ? b.tipi : []).map((s) => String(s).trim().slice(0, 40)).filter(Boolean).slice(0, 20),
  grammature: (Array.isArray(b.grammature) ? b.grammature : [])
    .map((g) => ({ label: String((g && g.label) || "").trim().slice(0, 30), prezzo: Math.max(0, Number(g && g.prezzo) || 0) }))
    .filter((g) => g.label)
    .slice(0, 20),
  ordine: Number(b.ordine) || Date.now(),
});

// ---------- PUBBLICHE / CLIENTE ----------
app.get("/api/health", (req, res) =>
  res.json({ status: "OK", azienda: "GHEP Industries", storage: redis ? "redis" : "memoria", giorno: day() })
);

app.post("/api/login", wrap(async (req, res) => {
  const nome = String((req.body && req.body.nome) || "").trim().slice(0, 40);
  if (nome.length < 2) return res.status(400).json({ errore: "Inserisci il tuo nome (almeno 2 caratteri)." });
  const t = crypto.randomBytes(16).toString("hex");
  await store.set(kClient(t), { nome });
  res.json({ token: t, nome });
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
    const g = p.grammature.length
      ? p.grammature.find((x) => x.label === String(r.grammatura || ""))
      : { label: "", prezzo: 0 };
    if (!g) return res.status(400).json({ errore: `Grammatura non valida per ${p.nome}.` });
    const quantita = Number(r.quantita);
    if (!Number.isInteger(quantita) || quantita < 1 || quantita > 999)
      return res.status(400).json({ errore: `Quantità non valida per ${p.nome}.` });
    out.push({ productId: p.id, nome: p.nome, tipo, grammatura: g.label, quantita, prezzo: g.prezzo });
  }

  const n = await store.incr(kCounter());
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
  await store.hset(kOrders(), ordine.id, ordine);
  res.status(201).json(ordine);
}));

app.get("/api/orders/mine", requireClient, wrap(async (req, res) => {
  const all = Object.values(await store.hgetall(kOrders()));
  res.json(all.filter((o) => o.clienteId === req.client.id).sort((a, b) => b.creatoIl.localeCompare(a.creatoIl)));
}));

// ---------- CHAT (condivisa) ----------
const chatGet = (ruolo) => async (req, res) => {
  const o = await store.hget(kOrders(), req.params.id);
  if (!o || (ruolo === "cliente" && o.clienteId !== req.client.id))
    return res.status(404).json({ errore: "Ordine non trovato." });
  const campo = ruolo === "cliente" ? "nonLettiCliente" : "nonLettiGestore";
  if (o[campo] > 0) { o[campo] = 0; await store.hset(kOrders(), o.id, o); }
  res.json(await store.lrange(kChat(o.id)));
};

const chatPost = (ruolo) => async (req, res) => {
  const o = await store.hget(kOrders(), req.params.id);
  if (!o || (ruolo === "cliente" && o.clienteId !== req.client.id))
    return res.status(404).json({ errore: "Ordine non trovato." });
  const testo = String((req.body && req.body.testo) || "").trim().slice(0, 1000);
  const immagine = validImg(req.body && req.body.immagine) ? req.body.immagine : "";
  if (!testo && !immagine) return res.status(400).json({ errore: "Messaggio vuoto." });

  const m = { id: crypto.randomBytes(6).toString("hex"), da: ruolo, testo, immagine, ts: new Date().toISOString() };
  await store.rpush(kChat(o.id), m);
  const campo = ruolo === "cliente" ? "nonLettiGestore" : "nonLettiCliente";
  o[campo] = (o[campo] || 0) + 1;
  await store.hset(kOrders(), o.id, o);
  res.status(201).json(m);
};

app.get("/api/orders/:id/chat", requireClient, wrap(chatGet("cliente")));
app.post("/api/orders/:id/chat", requireClient, wrap(chatPost("cliente")));

// ---------- GESTORE ----------
app.post("/api/gestore/login", requireAdmin, (req, res) => res.json({ ok: true }));

app.get("/api/gestore/products", requireAdmin, wrap(async (req, res) => res.json(await getProducts())));

app.post("/api/gestore/products", requireAdmin, wrap(async (req, res) => {
  await getProducts();
  const p = pulisciProdotto(req.body || {}, "p" + Date.now().toString(36));
  if (!p.nome) return res.status(400).json({ errore: "Il nome è obbligatorio." });
  await store.hset(kProd(), p.id, p, pTTL());
  res.status(201).json(p);
}));

app.put("/api/gestore/products/:id", requireAdmin, wrap(async (req, res) => {
  const esistente = await store.hget(kProd(), req.params.id);
  if (!esistente) return res.status(404).json({ errore: "Prodotto non trovato." });
  const p = pulisciProdotto({ ...req.body, ordine: esistente.ordine }, req.params.id);
  if (!p.nome) return res.status(400).json({ errore: "Il nome è obbligatorio." });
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
  const all = Object.values(await store.hgetall(kOrders()));
  res.json(all.sort((a, b) => b.creatoIl.localeCompare(a.creatoIl)));
}));

app.patch("/api/gestore/orders/:id", requireAdmin, wrap(async (req, res) => {
  const { stato } = req.body || {};
  if (!STATI.includes(stato)) return res.status(400).json({ errore: "Stato non valido." });
  const o = await store.hget(kOrders(), req.params.id);
  if (!o) return res.status(404).json({ errore: "Ordine non trovato." });
  o.stato = stato;
  await store.hset(kOrders(), o.id, o);
  res.json(o);
}));

app.get("/api/gestore/orders/:id/chat", requireAdmin, wrap(chatGet("gestore")));
app.post("/api/gestore/orders/:id/chat", requireAdmin, wrap(chatPost("gestore")));

module.exports = app;

if (require.main === module) {
  const PORT = process.env.PORT || 5001;
  app.listen(PORT, () => console.log(`GHEP API su http://localhost:${PORT}`));
}
