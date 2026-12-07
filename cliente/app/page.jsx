'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Package, Settings as Cog, MessageSquare, Send, Check, Pencil, Trash2, WifiOff, ServerCrash, UtensilsCrossed, Plus, Minus, ShoppingBag, X, ImageOff, Timer, Smartphone } from 'lucide-react';
import Splash from './components/Splash';
import Backdrop from './components/Backdrop';
import Nav from './components/Nav';
import ChatView from './components/ChatView';
import SettingsView, { Section } from './components/SettingsView';
import Toast from './components/Toast';
import { useTheme } from './lib/theme';
import { useInstall } from './lib/install';
import usePoll from './lib/usePoll';
import { req, quando, euro } from './lib/client';
import { load, save, newId, purgeChats, wipeChats, DAY } from './lib/storage';
import { beep, unlockAudio } from './lib/sound';

const VERSION = '4.1';
const attivo = (o) => o.pending || Date.now() - Date.parse(o.createdAt) < DAY;
const lista = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };
const voce = { hidden: { opacity: 0, y: 26, scale: 0.97 }, show: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 260, damping: 24 } } };

function Spunta() {
  return (
    <svg viewBox="0 0 52 52" className="w-24 h-24" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <motion.circle cx="26" cy="26" r="23" stroke="rgb(var(--accent))" strokeWidth="2.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6 }} />
      <motion.path d="M14 27 l8 8 l16 -17" stroke="rgb(var(--accent))" strokeWidth="3.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.45, delay: 0.5 }} />
    </svg>
  );
}

export default function ClienteApp() {
  const [splash, setSplash] = useState(true);
  const [clientId, setClientId] = useState('');
  const [name, setName] = useState('');
  const [tab, setTab] = useState('menu');
  const [registrato, setRegistrato] = useState(true);
  const [products, setProducts] = useState([]);
  const [menuStato, setMenuStato] = useState('loading'); // loading | ok | errore
  const [cart, setCart] = useState([]);
  const [chatId, setChatId] = useState(null);
  const [orders, setOrders] = useState([]);
  const [lastRead, setLastRead] = useState({});
  const [toast, setToast] = useState(null);
  const [db, setDb] = useState(null);
  const [offline, setOffline] = useState(false);
  const [shareUrl, setShareUrl] = useState('');
  const known = useRef({});
  const chatRef = useRef(null);
  chatRef.current = chatId;
  const theme = useTheme();
  const install = useInstall();

  // ---- avvio: riconosce il dispositivo e recupera i dati salvati ----
  useEffect(() => {
    let id = '';
    try { id = localStorage.getItem('ghep-clientId') || ''; } catch (e) { /* ignora */ }
    if (!id) { id = newId(); try { localStorage.setItem('ghep-clientId', id); } catch (e) { /* ignora */ } }
    setClientId(id);
    const nm = load('ghep-name', '');
    setName(nm);
    setRegistrato(!!load('ghep-registered', false) && !!nm);
    const cache = load('ghep-orders-cache', []).filter(attivo);
    setOrders(cache);
    if (cache.length) setTab('orders');
    setCart(load('ghep-cart', []));
    const pc = load('ghep-products-cache', null);
    if (pc) { setProducts(pc); setMenuStato('ok'); }
    setLastRead(load('ghep-lastread', {}));
    setShareUrl(window.location.origin);
    req('/api/store?action=health').then((h) => setDb(h.db)).catch(() => setDb({ ok: false, tipo: 'rete' }));
    window.addEventListener('pointerdown', unlockAudio);
    return () => window.removeEventListener('pointerdown', unlockAudio);
  }, []);

  useEffect(() => { if (!toast) return undefined; const t = setTimeout(() => setToast(null), 3800); return () => clearTimeout(t); }, [toast]);

  // ---- registrazione del dispositivo (a ogni rientro aggiorna l'ultimo accesso) ----
  const registra = useCallback(async (nm) => {
    if (!clientId) return;
    try {
      const r = await req('/api/store', { method: 'POST', body: JSON.stringify({ type: 'register', clientId, name: nm }) });
      if (r.device && r.device.name && !nm) { setName(r.device.name); save('ghep-name', r.device.name); }
    } catch (e) { /* riprova al prossimo accesso */ }
  }, [clientId]);
  useEffect(() => { if (clientId && registrato) registra(name); }, [clientId, registrato]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---- menu prodotti ----
  const caricaMenu = useCallback(async () => {
    try {
      const d = await req('/api/store?action=products');
      setProducts(d.products);
      setMenuStato('ok');
      if (!save('ghep-products-cache', d.products)) save('ghep-products-cache', d.products.map((p) => ({ ...p, image: '' })));
      // toglie dal carrello ciò che non è più disponibile o ha cambiato prezzo
      setCart((c) => c.filter((x) => d.products.some((p) => p.id === x.productId && p.prices.includes(x.price))));
    } catch (e) {
      setMenuStato((st) => (st === 'ok' ? st : 'errore'));
    }
  }, []);
  usePoll(caricaMenu, 30000, 120000);
  useEffect(() => { if (tab === 'menu') caricaMenu(); }, [tab]); // eslint-disable-line react-hooks/exhaustive-deps
  const cartPronto = useRef(false);
  useEffect(() => { if (cartPronto.current) save('ghep-cart', cart); cartPronto.current = true; }, [cart]);

  // gli ordini più vecchi di 24 ore spariscono anche dallo schermo
  useEffect(() => {
    const t = setInterval(() => setOrders((p) => { const v = p.filter(attivo); return v.length === p.length ? p : v; }), 60000);
    return () => clearInterval(t);
  }, []);

  const aggiungi = (p, price) => setCart((c) => {
    const i = c.findIndex((x) => x.productId === p.id && x.price === price);
    if (i >= 0) return c.map((x, j) => (j === i ? { ...x, qty: Math.min(20, x.qty + 1) } : x));
    return [...c, { productId: p.id, name: p.name, price, qty: 1 }];
  });
  const cambiaQta = (k, d) => setCart((c) => c.map((x, j) => (j === k ? { ...x, qty: Math.min(20, x.qty + d) } : x)).filter((x) => x.qty > 0));

  // ---- aggiornamento ordini ----
  const carica = useCallback(async () => {
    if (!clientId) return;
    try {
      const d = await req(`/api/store?clientId=${clientId}`);
      d.orders.forEach((o) => {
        const prev = known.current[o.id];
        const at = o.last ? o.last.at : null;
        if (prev !== undefined && at && at !== prev && o.last.from === 'distributore' && o.id !== chatRef.current) {
          setToast(`Nuovo messaggio · ordine ${o.id}`);
          beep();
        }
        known.current[o.id] = at;
      });
      const validi = d.orders.filter(attivo);
      setOrders((p) => [...p.filter((o) => o.pending), ...validi]);
      save('ghep-orders-cache', validi);
      purgeChats(new Set(d.orders.map((o) => o.id)));
      setOffline(false);
    } catch (e) {
      if (e.status === 503) setDb((x) => ({ ...(x || {}), ok: false, tipo: 'non collegato' }));
      else setOffline(true);
    }
  }, [clientId]);
  usePoll(carica, 5000, 40000);
  useEffect(() => { if (clientId) carica(); }, [clientId]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---- nuovo ordine (compare subito, poi viene confermato) ----
  const inviaOrdine = async (note) => {
    const items = cart.map(({ productId, price, qty }) => ({ productId, price, qty }));
    const total = cart.reduce((t, x) => t + x.price * x.qty, 0);
    const tmp = { id: 'tmp-' + Date.now(), pending: true, client: name, items: cart, total, note, text: '', createdAt: new Date().toISOString(), last: null };
    setOrders((p) => [tmp, ...p]);
    try {
      const r = await req('/api/store', { method: 'POST', body: JSON.stringify({ type: 'order', clientId, name, items, note }) });
      setCart([]);
      known.current[r.order.id] = null;
      setOrders((p) => [{ ...r.order, last: null }, ...p.filter((o) => o.id !== tmp.id && o.id !== r.order.id)]);
      return r.order;
    } catch (e) {
      setOrders((p) => p.filter((o) => o.id !== tmp.id));
      if (e.status === 409) caricaMenu();
      throw e;
    }
  };

  const nonLetto = (o) => !!(o.last && o.last.from === 'distributore' && Date.parse(o.last.at) > Date.parse(lastRead[o.id] || 0));
  const nNonLetti = orders.filter(nonLetto).length;

  const segnaLetto = useCallback((at) => {
    const id = chatRef.current;
    if (!id) return;
    setLastRead((p) => {
      if (p[id] && Date.parse(p[id]) >= Date.parse(at)) return p;
      const n = { ...p, [id]: at };
      save('ghep-lastread', n);
      return n;
    });
  }, []);

  const chatOrder = orders.find((o) => o.id === chatId && !o.pending);
  const fetchMessages = useCallback((since) => req(`/api/store?clientId=${clientId}&orderId=${chatId}&since=${since}`), [clientId, chatId]);
  const sendMessage = useCallback((m) => req('/api/store', { method: 'POST', body: JSON.stringify({ type: 'message', clientId, orderId: chatId, text: m.text, image: m.image }) }), [clientId, chatId]);

  const nCart = cart.reduce((t, x) => t + x.qty, 0);
  const tabs = [
    { id: 'menu', label: 'Menu', short: 'Menu', icon: UtensilsCrossed, badge: nCart },
    { id: 'orders', label: 'I miei ordini', short: 'Ordini', icon: Package, badge: nNonLetti },
    { id: 'settings', label: 'Impostazioni', short: 'Impostazioni', icon: Cog },
  ];

  return (
    <div className="min-h-screen pb-36 md:pb-14">
      <Backdrop />
      <Toast message={toast} />
      <Nav brand={['GHEP', '420']} tabs={tabs} active={tab} onChange={(t) => { setTab(t); setChatId(null); }} hideDock={!!chatId} />

      <AnimatePresence>
        {db && !db.ok && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="bg-rose-500/15 text-rose-300 text-xs px-5 py-2.5 flex items-center justify-center gap-2 text-center"><ServerCrash className="w-4 h-4 shrink-0" /> Servizio momentaneamente non disponibile: gli ordini non possono essere inviati. Avvisa il gestore.</div>
          </motion.div>
        )}
        {offline && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="bg-amber-500/15 text-amber-300 text-xs px-5 py-2.5 flex items-center justify-center gap-2"><WifiOff className="w-4 h-4" /> Sei offline: vedi gli ultimi dati salvati.</div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="max-w-3xl mx-auto px-4 md:px-8 pt-7">
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.28 }}>

            {tab === 'orders' && (
              <div className="space-y-6">
                <div>
                  <h1 className="text-3xl font-light tracking-wide">I miei ordini</h1>
                  <p className="text-xs text-muted mt-1 flex items-center gap-1.5"><Timer className="w-3.5 h-3.5 text-accent shrink-0" /> Ordini e chat restano salvati su questo telefono e si cancellano da soli dopo 24 ore.</p>
                </div>

                {orders.length === 0 ? (
                  <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass-card rounded-3xl p-10 text-center space-y-4">
                    <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 3, repeat: Infinity }} className="w-16 h-16 mx-auto rounded-3xl bg-accent/15 text-accent flex items-center justify-center"><Package className="w-8 h-8" /></motion.div>
                    <p className="text-sm text-muted">Non hai ancora ordini.</p>
                    <motion.button whileTap={{ scale: 0.95 }} onClick={() => setTab('menu')} className="btn-primary px-6 py-3 text-xs gap-2"><UtensilsCrossed className="w-4 h-4" /> Apri il menu</motion.button>
                  </motion.div>
                ) : (
                  <motion.div className="space-y-4" variants={lista} initial="hidden" animate="show">
                    <AnimatePresence initial={false}>
                      {orders.map((o) => {
                        const nuovo = nonLetto(o);
                        return (
                          <motion.div key={o.id} layout variants={voce} initial="hidden" animate="show" exit={{ opacity: 0, scale: 0.95 }} whileHover={{ y: -3 }}
                            className={`glass-card rounded-3xl p-5 space-y-4 ${o.pending ? 'opacity-60' : ''} ${nuovo ? 'ring-2 ring-accent/70 glow' : ''}`}>
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <h2 className="text-xl font-medium tracking-wide">{o.pending ? 'Invio…' : o.id}</h2>
                                <p className="text-xs text-muted mt-0.5">{quando(o.createdAt)}</p>
                              </div>
                              <AnimatePresence>
                                {nuovo && (
                                  <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="px-3 py-1.5 rounded-full bg-accent text-onaccent text-[11px] font-semibold flex items-center gap-1.5">
                                    <span className="w-1.5 h-1.5 rounded-full bg-onaccent animate-ping" /> Nuovo messaggio
                                  </motion.span>
                                )}
                              </AnimatePresence>
                            </div>
                            <Righe o={o} />
                            <div className="flex items-center justify-between gap-3">
                              <span className="text-[11px] text-muted flex items-center gap-1"><Timer className="w-3 h-3" /> {o.pending ? '' : scadenza(o.createdAt)}</span>
                              <motion.button whileTap={{ scale: 0.94 }} disabled={o.pending} onClick={() => setChatId(o.id)} className="btn-primary px-5 py-2.5 text-xs gap-2 disabled:opacity-40">
                                <MessageSquare className="w-4 h-4" /> Apri chat
                              </motion.button>
                            </div>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  </motion.div>
                )}
              </div>
            )}

            {tab === 'menu' && <Menu products={products} stato={menuStato} cart={cart} onAdd={aggiungi} onQty={cambiaQta} onRetry={caricaMenu}
              name={name} setName={(n) => { setName(n); save('ghep-name', n); }}
              onSend={inviaOrdine} onDone={() => { setTab('orders'); setToast('Ordine inviato'); }} />}

            {tab === 'settings' && (
              <SettingsView theme={theme} install={install} version={VERSION}
                share={{ title: 'Condividi la piattaforma', hint: 'Manda il link a chi vuole ordinare.', url: shareUrl, message: 'Ordina su GHEP 420' }}>
                <Profilo name={name} setName={(n) => { setName(n); save('ghep-name', n); registra(n); }} onWipe={() => { wipeChats(); setToast('Chat cancellate da questo dispositivo'); }} />
              </SettingsView>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <AnimatePresence>
        {chatOrder && (
          <ChatView key={chatOrder.id} me="cliente" order={chatOrder} title="GHEP 420"
            subtitle={`Ordine ${chatOrder.id} · i messaggi si cancellano dopo 24 ore`}
            fetchMessages={fetchMessages} sendMessage={sendMessage} onBack={() => setChatId(null)} onRead={segnaLetto} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {!registrato && !splash && (
          <Benvenuto key="benvenuto" onDone={(n) => { setName(n); save('ghep-name', n); save('ghep-registered', true); setRegistrato(true); registra(n); }} />
        )}
      </AnimatePresence>

      <AnimatePresence>{splash && <Splash key="splash" subtitle="AREA CLIENTI RISERVATA" onDone={() => setSplash(false)} />}</AnimatePresence>
    </div>
  );
}

// Tempo che manca alla cancellazione automatica (24 ore dalla creazione)
function scadenza(iso) {
  const ms = Date.parse(iso) + DAY - Date.now();
  if (ms <= 0) return 'In cancellazione';
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return `Si cancella tra ${h > 0 ? `${h} h ` : ''}${m} min`;
}

// Righe di un ordine: prodotti, quantità, prezzi e totale
function Righe({ o }) {
  if (!o.items || !o.items.length) return <p className="py-3.5 border-y border-accent/15 text-sm whitespace-pre-wrap">{o.text}</p>;
  return (
    <div className="py-3.5 border-y border-accent/15 space-y-1.5 text-sm">
      {o.items.map((r, i) => (
        <div key={i} className="flex justify-between gap-3">
          <span><span className="text-accent font-medium">{r.qty} ×</span> {r.name}</span>
          <span className="text-muted tabular-nums">{euro(r.price * r.qty)}</span>
        </div>
      ))}
      {o.note && <p className="text-xs text-muted pt-1">Nota: {o.note}</p>}
      <div className="flex justify-between gap-3 pt-2 font-semibold">
        <span>Totale</span><span className="text-accent tabular-nums">{euro(o.total)}</span>
      </div>
    </div>
  );
}

// ---------- MENU con foto e prezzi ----------
function Menu({ products, stato, cart, onAdd, onQty, onRetry, name, setName, onSend, onDone }) {
  const [carrello, setCarrello] = useState(false);
  const [zoom, setZoom] = useState(null);
  const [aggiunto, setAggiunto] = useState(null);
  const nCart = cart.reduce((s, x) => s + x.qty, 0);
  const totale = cart.reduce((s, x) => s + x.price * x.qty, 0);

  const scegli = (p, price) => {
    onAdd(p, price);
    setAggiunto(`${p.id}-${price}`);
    setTimeout(() => setAggiunto((x) => (x === `${p.id}-${price}` ? null : x)), 900);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-light tracking-wide">Menu</h1>
        <p className="text-xs text-muted mt-1">Scegli un prodotto e tocca il prezzo che vuoi: si aggiunge al carrello.</p>
      </div>

      {stato === 'loading' && products.length === 0 && (
        <div className="grid sm:grid-cols-2 gap-4">
          {[0, 1, 2, 3].map((i) => <div key={i} className="glass-card rounded-3xl h-72 animate-pulse" />)}
        </div>
      )}

      {stato === 'errore' && products.length === 0 && (
        <div className="glass-card rounded-3xl p-8 text-center space-y-3">
          <p className="text-sm text-muted">Non riesco a caricare il menu.</p>
          <button onClick={onRetry} className="btn-ghost px-5 py-2.5 text-xs">Riprova</button>
        </div>
      )}

      {stato === 'ok' && products.length === 0 && (
        <div className="glass-card rounded-3xl p-10 text-center space-y-3">
          <div className="w-16 h-16 mx-auto rounded-3xl bg-accent/15 text-accent flex items-center justify-center"><UtensilsCrossed className="w-8 h-8" /></div>
          <p className="text-sm text-muted">Al momento non ci sono prodotti disponibili.</p>
        </div>
      )}

      {products.length > 0 && (
        <motion.div className="grid sm:grid-cols-2 gap-4" variants={lista} initial="hidden" animate="show">
          {products.map((p) => (
            <motion.div key={p.id} variants={voce} className="glass-card rounded-3xl overflow-hidden flex flex-col">
              <button type="button" onClick={() => p.image && setZoom(p)} className="relative aspect-[4/3] bg-ink/5 overflow-hidden">
                {p.image
                  ? <img src={p.image} alt={p.name} className="w-full h-full object-cover" loading="lazy" />
                  : <span className="absolute inset-0 flex items-center justify-center text-muted"><ImageOff className="w-8 h-8" /></span>}
              </button>
              <div className="p-4 space-y-3 flex-1 flex flex-col">
                <div className="flex-1">
                  <h2 className="text-lg font-medium tracking-wide">{p.name}</h2>
                  {p.desc && <p className="text-xs text-muted mt-1 leading-relaxed">{p.desc}</p>}
                </div>
                <div className="flex flex-wrap gap-2">
                  {p.prices.map((pr) => {
                    const k = `${p.id}-${pr}`;
                    const inCart = cart.find((x) => x.productId === p.id && x.price === pr);
                    return (
                      <motion.button key={pr} type="button" whileTap={{ scale: 0.9 }} onClick={() => scegli(p, pr)}
                        className={`relative px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors ${inCart ? 'bg-accent text-onaccent border-accent' : 'border-accent/40 text-accent hover:bg-accent/10'}`}>
                        {aggiunto === k ? <Check className="w-3.5 h-3.5 inline" /> : euro(pr)}
                        {inCart && <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] flex items-center justify-center">{inCart.qty}</span>}
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* barra carrello */}
      <AnimatePresence>
        {nCart > 0 && !carrello && (
          <motion.div initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 80, opacity: 0 }}
            className="fixed inset-x-0 bottom-24 md:bottom-6 z-30 flex justify-center px-4">
            <motion.button whileTap={{ scale: 0.97 }} onClick={() => setCarrello(true)}
              className="btn-primary w-full max-w-md py-4 px-5 text-sm justify-between shadow-2xl">
              <span className="flex items-center gap-2"><ShoppingBag className="w-5 h-5" /> {nCart} {nCart === 1 ? 'articolo' : 'articoli'}</span>
              <span>Vedi carrello · {euro(totale)}</span>
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {carrello && <Carrello cart={cart} totale={totale} onQty={onQty} name={name} setName={setName} onSend={onSend} onDone={onDone} onClose={() => setCarrello(false)} />}
      </AnimatePresence>

      <AnimatePresence>
        {zoom && (
          <motion.div className="fixed inset-0 z-[80] bg-black/85 backdrop-blur-sm flex flex-col items-center justify-center p-4 gap-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setZoom(null)}>
            <button className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 text-white" aria-label="Chiudi"><X className="w-5 h-5" /></button>
            <motion.img initial={{ scale: 0.9 }} animate={{ scale: 1 }} src={zoom.image} alt={zoom.name} className="max-w-full max-h-[80dvh] rounded-2xl object-contain" />
            <p className="text-white text-sm">{zoom.name}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Carrello({ cart, totale, onQty, name, setName, onSend, onDone, onClose }) {
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const [ok, setOk] = useState(false);
  const [editName, setEditName] = useState(!name);

  useEffect(() => { if (!cart.length && !ok) onClose(); }, [cart.length, ok, onClose]);

  const conferma = async () => {
    if (!cart.length || busy) return;
    setBusy(true);
    setErr(null);
    try {
      await onSend(note.trim());
      setOk(true);
      setTimeout(onDone, 1500);
    } catch (x) {
      setErr(x.message);
      setBusy(false);
    }
  };

  return (
    <motion.div className="fixed inset-0 z-[60] flex items-end md:items-center justify-center bg-black/50 backdrop-blur-sm md:p-6"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={(e) => { if (e.target === e.currentTarget && !busy) onClose(); }}>
      <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', stiffness: 300, damping: 34 }}
        className="glass-card !bg-panel w-full md:max-w-lg rounded-t-3xl md:rounded-3xl p-6 space-y-5 max-h-[90dvh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-light tracking-wide">Il tuo ordine</h2>
          <button onClick={onClose} disabled={busy} className="p-2.5 rounded-xl bg-ink/5" aria-label="Chiudi"><X className="w-4 h-4" /></button>
        </div>

        <div className="space-y-2.5">
          {cart.map((x, k) => (
            <div key={`${x.productId}-${x.price}`} className="flex items-center gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{x.name}</p>
                <p className="text-xs text-muted">{euro(x.price)} cad.</p>
              </div>
              <div className="flex items-center gap-1.5">
                <motion.button whileTap={{ scale: 0.85 }} onClick={() => onQty(k, -1)} className="w-8 h-8 rounded-full border border-accent/40 text-accent flex items-center justify-center" aria-label="Meno"><Minus className="w-3.5 h-3.5" /></motion.button>
                <span className="w-6 text-center text-sm tabular-nums">{x.qty}</span>
                <motion.button whileTap={{ scale: 0.85 }} onClick={() => onQty(k, 1)} disabled={x.qty >= 20} className="w-8 h-8 rounded-full border border-accent/40 text-accent flex items-center justify-center disabled:opacity-40" aria-label="Più"><Plus className="w-3.5 h-3.5" /></motion.button>
              </div>
              <span className="w-16 text-right text-sm tabular-nums">{euro(x.price * x.qty)}</span>
            </div>
          ))}
        </div>

        <div className="flex justify-between items-baseline border-t border-accent/15 pt-4">
          <span className="text-sm text-muted">Totale</span>
          <span className="text-2xl font-light text-accent tabular-nums">{euro(totale)}</span>
        </div>

        <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} maxLength={300} placeholder="Nota per il distributore (facoltativa)" className="field w-full resize-none" />

        <div>
          {editName ? (
            <input value={name} onChange={(e) => setName(e.target.value)} onBlur={() => name.trim() && setEditName(false)} maxLength={40} placeholder="Il tuo nome" className="field w-full" />
          ) : (
            <button type="button" onClick={() => setEditName(true)} className="text-xs text-muted flex items-center gap-2">
              Ordini come <b className="text-ink">{name}</b> <Pencil className="w-3 h-3 text-accent" />
            </button>
          )}
        </div>

        {err && <p className="text-xs text-rose-400">{err}</p>}
        <motion.button onClick={conferma} disabled={!cart.length || busy || !name.trim()} whileTap={{ scale: 0.97 }} className="btn-primary w-full py-4 text-xs tracking-widest uppercase gap-2 disabled:opacity-40">
          <Send className="w-4 h-4" /> {busy ? 'Invio…' : 'Conferma ordine'}
        </motion.button>
        <p className="text-[11px] text-muted text-center">Dopo l'invio puoi chattare con il distributore e mandare foto.</p>
      </motion.div>

      <AnimatePresence>
        {ok && (
          <motion.div className="fixed inset-0 z-[70] flex flex-col items-center justify-center gap-4 backdrop-blur-md bg-black/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <Spunta />
            <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="text-lg font-light tracking-wide text-white">Ordine inviato</motion.p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ---------- Primo accesso: registra il telefono ----------
function Benvenuto({ onDone }) {
  const [n, setN] = useState('');
  const invia = (e) => { e.preventDefault(); if (n.trim()) onDone(n.trim()); };
  return (
    <motion.div className="fixed inset-0 z-[75] flex items-center justify-center p-5 bg-black/60 backdrop-blur-md" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.form onSubmit={invia} initial={{ y: 30, scale: 0.96 }} animate={{ y: 0, scale: 1 }} className="glass-card !bg-panel rounded-3xl p-7 w-full max-w-sm space-y-5 text-center">
        <div className="w-16 h-16 mx-auto rounded-3xl bg-accent/15 text-accent flex items-center justify-center"><Smartphone className="w-8 h-8" /></div>
        <div>
          <h2 className="text-2xl font-light tracking-wide">Benvenuto</h2>
          <p className="text-xs text-muted mt-2 leading-relaxed">Scegli un nome: registriamo questo telefono così, quando torni, ritrovi ordini e chat. Tutto si cancella da solo dopo 24 ore.</p>
        </div>
        <input value={n} onChange={(e) => setN(e.target.value)} maxLength={40} autoFocus placeholder="Il tuo nome" className="field w-full text-center" />
        <motion.button type="submit" disabled={!n.trim()} whileTap={{ scale: 0.97 }} className="btn-primary w-full py-3.5 text-xs tracking-widest uppercase disabled:opacity-40">Entra</motion.button>
      </motion.form>
    </motion.div>
  );
}

function Profilo({ name, setName, onWipe }) {
  const [v, setV] = useState(name);
  const [salvato, setSalvato] = useState(false);
  const [conferma, setConferma] = useState(false);
  useEffect(() => setV(name), [name]);
  return (
    <Section icon={Check} title="Il tuo profilo" hint="Il nome che vede il distributore.">
      <div className="flex gap-2">
        <input className="field flex-1" value={v} onChange={(e) => setV(e.target.value)} maxLength={40} placeholder="Il tuo nome" />
        <motion.button whileTap={{ scale: 0.92 }} onClick={() => { setName(v.trim()); setSalvato(true); setTimeout(() => setSalvato(false), 1800); }}
          className="px-4 rounded-xl border border-accent/50 text-accent text-xs font-semibold">{salvato ? 'Salvato ✓' : 'Salva'}</motion.button>
      </div>
      <motion.button whileTap={{ scale: 0.97 }} onClick={() => { if (conferma) { onWipe(); setConferma(false); } else { setConferma(true); setTimeout(() => setConferma(false), 3000); } }}
        className={`w-full py-3 rounded-xl border text-xs font-medium flex items-center justify-center gap-2 transition-colors ${conferma ? 'bg-rose-500 border-rose-500 text-white' : 'border-ink/15 text-muted'}`}>
        <Trash2 className="w-4 h-4" /> {conferma ? 'Tocca ancora per confermare' : 'Cancella le chat da questo dispositivo'}
      </motion.button>
    </Section>
  );
}
