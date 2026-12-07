'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Package, PlusCircle, Settings as Cog, MessageSquare, Send, Check, Pencil, Trash2, Repeat, WifiOff, ServerCrash } from 'lucide-react';
import Splash from './components/Splash';
import Backdrop from './components/Backdrop';
import Nav from './components/Nav';
import ChatView from './components/ChatView';
import SettingsView, { Section } from './components/SettingsView';
import Toast from './components/Toast';
import { useTheme } from './lib/theme';
import { useInstall } from './lib/install';
import usePoll from './lib/usePoll';
import { req, quando } from './lib/client';
import { load, save, newId, purgeChats, wipeChats } from './lib/storage';
import { beep, unlockAudio } from './lib/sound';

const VERSION = '4.0';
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
  const [tab, setTab] = useState('orders');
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
    setName(load('ghep-name', ''));
    setOrders(load('ghep-orders-cache', []));
    setLastRead(load('ghep-lastread', {}));
    setShareUrl(window.location.origin);
    req('/api/store?action=health').then((h) => setDb(h.db)).catch(() => setDb({ ok: false, tipo: 'rete' }));
    window.addEventListener('pointerdown', unlockAudio);
    return () => window.removeEventListener('pointerdown', unlockAudio);
  }, []);

  useEffect(() => { if (!toast) return undefined; const t = setTimeout(() => setToast(null), 3800); return () => clearTimeout(t); }, [toast]);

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
      setOrders((p) => [...p.filter((o) => o.pending), ...d.orders]);
      save('ghep-orders-cache', d.orders);
      purgeChats(new Set(d.orders.map((o) => o.id)));
      setOffline(false);
    } catch (e) {
      if (e.status === 503) setDb({ ok: false, tipo: 'non collegato' });
      else setOffline(true);
    }
  }, [clientId]);
  usePoll(carica, 5000, 40000);
  useEffect(() => { if (clientId) carica(); }, [clientId]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---- nuovo ordine (compare subito, poi viene confermato) ----
  const inviaOrdine = async (text, nm) => {
    const tmp = { id: 'tmp-' + Date.now(), pending: true, client: nm, text, createdAt: new Date().toISOString(), last: null };
    setOrders((p) => [tmp, ...p]);
    try {
      const r = await req('/api/store', { method: 'POST', body: JSON.stringify({ type: 'order', clientId, name: nm, text }) });
      known.current[r.order.id] = null;
      setOrders((p) => [{ ...r.order, last: null }, ...p.filter((o) => o.id !== tmp.id && o.id !== r.order.id)]);
      return r.order;
    } catch (e) {
      setOrders((p) => p.filter((o) => o.id !== tmp.id));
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

  const tabs = [
    { id: 'orders', label: 'I miei ordini', short: 'Ordini', icon: Package, badge: nNonLetti },
    { id: 'new', label: 'Nuovo ordine', short: 'Nuovo', icon: PlusCircle },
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
                  <p className="text-xs text-muted mt-1">Ordini e chat restano salvati su questo dispositivo.</p>
                </div>

                {orders.length === 0 ? (
                  <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass-card rounded-3xl p-10 text-center space-y-4">
                    <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 3, repeat: Infinity }} className="w-16 h-16 mx-auto rounded-3xl bg-accent/15 text-accent flex items-center justify-center"><Package className="w-8 h-8" /></motion.div>
                    <p className="text-sm text-muted">Non hai ancora ordini.</p>
                    <motion.button whileTap={{ scale: 0.95 }} onClick={() => setTab('new')} className="btn-primary px-6 py-3 text-xs gap-2"><PlusCircle className="w-4 h-4" /> Fai il primo ordine</motion.button>
                  </motion.div>
                ) : (
                  <motion.div className="space-y-4" variants={lista} initial="hidden" animate="show">
                    <AnimatePresence initial={false}>
                      {orders.map((o) => {
                        const nuovo = nonLetto(o);
                        return (
                          <motion.div key={o.id} layout variants={voce} exit={{ opacity: 0, scale: 0.95 }} whileHover={{ y: -3 }}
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
                            <p className="py-3.5 border-y border-accent/15 text-sm whitespace-pre-wrap">{o.text}</p>
                            <div className="flex justify-end">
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

            {tab === 'new' && <NuovoOrdine name={name} setName={(n) => { setName(n); save('ghep-name', n); }} orders={orders}
              onSend={inviaOrdine} onDone={() => { setTab('orders'); setToast('Ordine inviato'); }} />}

            {tab === 'settings' && (
              <SettingsView theme={theme} install={install} version={VERSION}
                share={{ title: 'Condividi la piattaforma', hint: 'Manda il link a chi vuole ordinare.', url: shareUrl, message: 'Ordina su GHEP 420' }}>
                <Profilo name={name} setName={(n) => { setName(n); save('ghep-name', n); }} onWipe={() => { wipeChats(); setToast('Chat cancellate da questo dispositivo'); }} />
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

      <AnimatePresence>{splash && <Splash key="splash" subtitle="AREA CLIENTI RISERVATA" onDone={() => setSplash(false)} />}</AnimatePresence>
    </div>
  );
}

function NuovoOrdine({ name, setName, orders, onSend, onDone }) {
  const [text, setText] = useState('');
  const [editName, setEditName] = useState(!name);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const [ok, setOk] = useState(false);
  const recenti = [...new Set(orders.filter((o) => !o.pending).map((o) => o.text))].slice(0, 3);

  const submit = async (e) => {
    e.preventDefault();
    if (!text.trim() || busy) return;
    setBusy(true);
    setErr(null);
    try {
      await onSend(text.trim(), name.trim());
      setOk(true);
      setTimeout(onDone, 1500);
    } catch (x) {
      setErr(x.message);
      setBusy(false);
    }
  };

  return (
    <div className="relative">
      <form onSubmit={submit} className="glass-card rounded-3xl p-6 md:p-8 space-y-5">
        <div>
          <h1 className="text-2xl font-light tracking-wide">Nuovo ordine</h1>
          <p className="text-xs text-muted mt-1">Scrivi cosa desideri: il distributore ti risponde in chat.</p>
        </div>

        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={4} maxLength={400} autoFocus
          placeholder="Es. 5 × Purple" className="field w-full resize-none" />

        {recenti.length > 0 && (
          <div className="space-y-2">
            <p className="text-[11px] uppercase tracking-widest text-muted flex items-center gap-1.5"><Repeat className="w-3 h-3" /> Riordina</p>
            <div className="flex flex-wrap gap-2">
              {recenti.map((r) => (
                <motion.button type="button" key={r} whileTap={{ scale: 0.93 }} whileHover={{ y: -2 }} onClick={() => setText(r)}
                  className="px-3.5 py-2 rounded-full border border-accent/40 text-accent text-xs max-w-full truncate">{r}</motion.button>
              ))}
            </div>
          </div>
        )}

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
        <motion.button type="submit" disabled={!text.trim() || busy} whileTap={{ scale: 0.97 }} className="btn-primary w-full py-4 text-xs tracking-widest uppercase gap-2 disabled:opacity-40">
          <Send className="w-4 h-4" /> {busy ? 'Invio…' : 'Conferma ordine'}
        </motion.button>
      </form>

      <AnimatePresence>
        {ok && (
          <motion.div className="fixed inset-0 z-[70] flex flex-col items-center justify-center gap-4 backdrop-blur-md bg-black/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <Spunta />
            <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="text-lg font-light tracking-wide">Ordine inviato</motion.p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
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
