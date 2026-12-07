'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { PackageCheck, Settings as Cog, MessageSquare, Trash2, Bell, BellRing, Volume2, LogOut, Inbox, ServerCrash, WifiOff, UtensilsCrossed, Timer } from 'lucide-react';
import Prodotti from './components/Prodotti';
import Splash from './components/Splash';
import Backdrop from './components/Backdrop';
import Nav from './components/Nav';
import ChatView from './components/ChatView';
import SettingsView, { Section } from './components/SettingsView';
import Toast from './components/Toast';
import Lock from './components/Lock';
import AnimatedNumber from './components/AnimatedNumber';
import { useTheme } from './lib/theme';
import { useInstall } from './lib/install';
import usePoll from './lib/usePoll';
import { req, quando, euro } from './lib/client';
import { load, save, purgeChats, DAY } from './lib/storage';
import { beep, unlockAudio } from './lib/sound';
import { askPermission, showNotification, alertsSupported } from './lib/alerts';

const VERSION = '4.1';
const attivo = (o) => Date.now() - Date.parse(o.createdAt) < DAY;
// Messaggi rapidi del gestore
const RISPOSTE = ['sono occupato', 'vieni a melas', 'sto arrivando a melas', 'vieni sotto casa', 'sto uscendo di casa', 'sono offline'];

const lista = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } };
const voce = { hidden: { opacity: 0, y: 26, scale: 0.97 }, show: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 260, damping: 24 } } };

export default function GestoreApp() {
  const [splash, setSplash] = useState(true);
  const [pin, setPin] = useState(null); // null = verifica, '' = bloccato, altrimenti sbloccato
  const [tab, setTab] = useState('orders');
  const [chatId, setChatId] = useState(null);
  const [orders, setOrders] = useState([]);
  const [seen, setSeen] = useState([]);
  const [lastRead, setLastRead] = useState({});
  const [toast, setToast] = useState(null);
  const [db, setDb] = useState(null);
  const [offline, setOffline] = useState(false);
  const [clientUrl, setClientUrl] = useState('');
  const [delId, setDelId] = useState(null);
  const [devices, setDevices] = useState(0);
  const knownIds = useRef(null);
  const knownLast = useRef({});
  const lastRemind = useRef(0);
  const seenRef = useRef([]);
  const chatRef = useRef(null);
  chatRef.current = chatId;
  seenRef.current = seen;
  const pinRef = useRef('');
  pinRef.current = pin || '';
  const theme = useTheme();
  const install = useInstall();

  const hdr = useCallback(() => ({ 'x-admin-pin': pinRef.current }), []);
  const blocca = useCallback(() => { try { localStorage.removeItem('ghep-g-pin'); } catch (e) { /* ignora */ } setPin(''); setChatId(null); }, []);

  // ---- avvio: PIN salvato sul dispositivo ----
  useEffect(() => {
    window.addEventListener('pointerdown', unlockAudio);
    req('/api/store?action=health').then((h) => setDb(h.db)).catch(() => setDb({ ok: false, tipo: 'rete' }));
    let stored = '';
    try { stored = localStorage.getItem('ghep-g-pin') || ''; } catch (e) { /* ignora */ }
    let cached = load('ghep-g-orders', null);
    if (cached) { cached = cached.filter(attivo); setOrders(cached); knownIds.current = new Set(cached.map((o) => o.id)); }
    setSeen(load('ghep-g-seen', cached ? cached.map((o) => o.id) : []));
    setLastRead(load('ghep-g-lastread', {}));
    if (!stored) setPin('');
    else req('/api/store?action=auth', {}, { 'x-admin-pin': stored }).then(() => setPin(stored)).catch((e) => setPin(e.status === 401 ? '' : stored));
    return () => window.removeEventListener('pointerdown', unlockAudio);
  }, []);

  useEffect(() => { if (!toast) return undefined; const t = setTimeout(() => setToast(null), 4200); return () => clearTimeout(t); }, [toast]);

  const avvisa = useCallback((titolo, testo, tag) => {
    setToast(testo);
    beep();
    if (document.hidden) showNotification(titolo, testo, tag);
  }, []);

  // ---- aggiornamento ordini ----
  const carica = useCallback(async () => {
    if (!pin) return;
    try {
      const d = await req('/api/store', {}, hdr());
      const list = d.orders.filter(attivo);
      if (typeof d.devices === 'number') setDevices(d.devices);
      if (knownIds.current) {
        const nuovi = list.filter((o) => !knownIds.current.has(o.id));
        if (nuovi.length) avvisa('GHEP 420', nuovi.length === 1 ? `Nuovo ordine ${nuovi[0].id} da ${nuovi[0].client}` : `${nuovi.length} nuovi ordini`, `ordine-${nuovi[0].id}`);
        else {
          const m = list.find((o) => o.last && o.last.from === 'cliente' && knownLast.current[o.id] !== undefined && o.last.at !== knownLast.current[o.id] && o.id !== chatRef.current);
          if (m) avvisa('GHEP 420', `Nuovo messaggio da ${m.client}`, `chat-${m.id}`);
        }
      } else {
        setSeen((s) => { const n = s.length ? s : list.map((o) => o.id); save('ghep-g-seen', n); return n; });
      }
      knownIds.current = new Set(list.map((o) => o.id));
      list.forEach((o) => { knownLast.current[o.id] = o.last ? o.last.at : null; });
      setOrders(list);
      save('ghep-g-orders', list);
      purgeChats(knownIds.current);
      setOffline(false);
      setDb((x) => (x && !x.ok && x.tipo === 'non collegato' ? { ok: true, tipo: 'redis' } : x));

      // promemoria ogni 3 minuti finché ci sono ordini non letti
      const daLeggere = list.filter((o) => !seenRef.current.includes(o.id)).length;
      if (daLeggere > 0 && Date.now() - lastRemind.current > 180000) {
        if (lastRemind.current) avvisa('GHEP 420', `Hai ${daLeggere} ${daLeggere === 1 ? 'ordine' : 'ordini'} da leggere`, 'promemoria');
        lastRemind.current = Date.now();
      }
      if (!daLeggere) lastRemind.current = 0;
    } catch (e) {
      if (e.status === 401) blocca();
      else if (e.status === 503) setDb((x) => ({ ...(x || {}), ok: false, tipo: 'non collegato' }));
      else setOffline(true);
    }
  }, [pin, hdr, avvisa, blocca]);
  usePoll(carica, 4500, 40000);

  // gli ordini più vecchi di 24 ore spariscono anche dallo schermo
  useEffect(() => {
    const t = setInterval(() => setOrders((p) => { const v = p.filter(attivo); return v.length === p.length ? p : v; }), 60000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => { if (pin) carica(); }, [pin]); // eslint-disable-line react-hooks/exhaustive-deps

  // link della piattaforma clienti
  useEffect(() => {
    if (!pin) return;
    req('/api/store?action=config', {}, hdr()).then((c) => setClientUrl(c.clientUrl || '')).catch(() => {});
  }, [pin, hdr]);

  const nonVisto = (o) => !seen.includes(o.id);
  const nonLetto = (o) => !!(o.last && o.last.from === 'cliente' && Date.parse(o.last.at) > Date.parse(lastRead[o.id] || 0));
  const nDaLeggere = orders.filter((o) => nonVisto(o) || nonLetto(o)).length;

  useEffect(() => {
    document.title = nDaLeggere > 0 ? `(${nDaLeggere}) GHEP 420 Gestore` : 'GHEP 420 Gestore';
    try { if (navigator.setAppBadge) { if (nDaLeggere > 0) navigator.setAppBadge(nDaLeggere); else navigator.clearAppBadge(); } } catch (e) { /* ignora */ }
  }, [nDaLeggere]);

  const apriChat = (o) => {
    setSeen((s) => { if (s.includes(o.id)) return s; const n = [...s, o.id]; save('ghep-g-seen', n); return n; });
    setChatId(o.id);
  };

  const segnaLetto = useCallback((at) => {
    const id = chatRef.current;
    if (!id) return;
    setLastRead((p) => {
      if (p[id] && Date.parse(p[id]) >= Date.parse(at)) return p;
      const n = { ...p, [id]: at };
      save('ghep-g-lastread', n);
      return n;
    });
  }, []);

  const elimina = async (o) => {
    if (delId !== o.id) { setDelId(o.id); setTimeout(() => setDelId((x) => (x === o.id ? null : x)), 3000); return; }
    setDelId(null);
    setOrders((p) => p.filter((x) => x.id !== o.id));
    try { await req(`/api/store?orderId=${o.id}`, { method: 'DELETE' }, hdr()); } catch (e) { setToast('Eliminazione non riuscita'); carica(); }
  };

  const chatOrder = orders.find((o) => o.id === chatId);
  const fetchMessages = useCallback((since) => req(`/api/store?orderId=${chatId}&since=${since}`, {}, hdr()), [chatId, hdr]);
  const sendMessage = useCallback((m) => req('/api/store', { method: 'POST', body: JSON.stringify({ type: 'message', orderId: chatId, text: m.text, image: m.image }) }, hdr()), [chatId, hdr]);

  const tabs = [
    { id: 'orders', label: 'Ordini', short: 'Ordini', icon: PackageCheck, badge: nDaLeggere },
    { id: 'products', label: 'Prodotti', short: 'Prodotti', icon: UtensilsCrossed },
    { id: 'settings', label: 'Impostazioni', short: 'Impostazioni', icon: Cog },
  ];

  const splashEl = <AnimatePresence>{splash && <Splash key="splash" subtitle="PANNELLO DISTRIBUTORE" onDone={() => setSplash(false)} />}</AnimatePresence>;

  if (!pin) {
    return (
      <>
        <Backdrop />
        {pin === '' && <Lock onUnlock={(p) => { try { localStorage.setItem('ghep-g-pin', p); } catch (e) { /* ignora */ } setPin(p); }} />}
        {splashEl}
      </>
    );
  }

  return (
    <div className="min-h-screen pb-36 md:pb-14">
      <Backdrop />
      <Toast message={toast} />
      <Nav brand={['GHEP', 'GESTORE']} tabs={tabs} active={tab} onChange={(t) => { setTab(t); setChatId(null); }} hideDock={!!chatId} />

      <AnimatePresence>
        {db && !db.ok && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="bg-rose-500/15 text-rose-300 text-xs px-5 py-2.5 flex items-center justify-center gap-2 text-center">
              <ServerCrash className="w-4 h-4 shrink-0" />
              <span>{db.tipo === 'non collegato' ? 'Database non collegato: ordini e messaggi NON vengono salvati. Collega Upstash Redis a questo progetto e fai il Redeploy.' : `Problema con il database${db.errore ? `: ${db.errore}` : ''}`}
                {db.tipo === 'non collegato' && Array.isArray(db.variabili) && (
                  <span className="block mt-1 opacity-80">{db.variabili.length ? `Variabili trovate: ${db.variabili.join(', ')}` : 'Nessuna variabile del database trovata in questo progetto.'}</span>
                )}</span>
            </div>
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
                  <h1 className="text-3xl font-light tracking-wide">Ordini ricevuti</h1>
                  <p className="text-xs text-muted mt-1">Tocca un ordine per rispondere in chat. Ordini e chat si cancellano da soli dopo 24 ore.</p>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {[['Ordini', orders.length], ['Da leggere', nDaLeggere], ['Clienti', devices]].map(([l, v], i) => (
                    <motion.div key={l} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className={`glass-card rounded-3xl p-4 md:p-5 ${l === 'Da leggere' && v > 0 ? 'ring-2 ring-accent/60 glow' : ''}`}>
                      <p className="text-[11px] uppercase tracking-widest text-muted">{l}</p>
                      <p className="text-3xl md:text-4xl font-light mt-1 text-accent"><AnimatedNumber value={v} /></p>
                    </motion.div>
                  ))}
                </div>

                {orders.length === 0 ? (
                  <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass-card rounded-3xl p-10 text-center space-y-3">
                    <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 3, repeat: Infinity }} className="w-16 h-16 mx-auto rounded-3xl bg-accent/15 text-accent flex items-center justify-center"><Inbox className="w-8 h-8" /></motion.div>
                    <p className="text-sm text-muted">Nessun ordine per ora.<br />Quando ne arriva uno ti avviso con un suono.</p>
                  </motion.div>
                ) : (
                  <motion.div className="space-y-4" variants={lista} initial="hidden" animate="show">
                    <AnimatePresence initial={false}>
                      {orders.map((o) => {
                        const nuovo = nonVisto(o);
                        const msg = nonLetto(o);
                        return (
                          <motion.div key={o.id} layout variants={voce} initial="hidden" animate="show" exit={{ opacity: 0, x: 80, scale: 0.95 }} whileHover={{ y: -3 }}
                            className={`glass-card rounded-3xl p-5 space-y-4 ${nuovo || msg ? 'ring-2 ring-accent/70 glow' : ''}`}>
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <h2 className="text-xl font-medium">{o.id} <span className="text-accent">· {o.client}</span></h2>
                                <p className="text-xs text-muted mt-0.5">Ricevuto {quando(o.createdAt).toLowerCase()}</p>
                              </div>
                              <AnimatePresence>
                                {(nuovo || msg) && (
                                  <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="px-3 py-1.5 rounded-full bg-accent text-onaccent text-[11px] font-semibold flex items-center gap-1.5">
                                    <span className="w-1.5 h-1.5 rounded-full bg-onaccent animate-ping" /> {nuovo ? 'Nuovo' : 'Messaggio'}
                                  </motion.span>
                                )}
                              </AnimatePresence>
                            </div>
                            <Righe o={o} />
                            <p className="text-[11px] text-muted flex items-center gap-1 -mt-1"><Timer className="w-3 h-3" /> {scadenza(o.createdAt)}</p>
                            <div className="flex items-center justify-between gap-3">
                              <motion.button whileTap={{ scale: 0.93 }} onClick={() => elimina(o)}
                                className={`px-3.5 py-2.5 rounded-xl text-xs font-medium flex items-center gap-2 border transition-colors ${delId === o.id ? 'bg-rose-500 border-rose-500 text-white' : 'border-ink/15 text-muted hover:text-rose-400'}`}>
                                <Trash2 className="w-4 h-4" /> {delId === o.id ? 'Conferma?' : 'Elimina'}
                              </motion.button>
                              <motion.button whileTap={{ scale: 0.94 }} onClick={() => apriChat(o)} className="btn-primary px-5 py-2.5 text-xs gap-2">
                                <MessageSquare className="w-4 h-4" /> Rispondi in chat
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

            {tab === 'products' && <Prodotti hdr={hdr} setToast={setToast} />}

            {tab === 'settings' && (
              <SettingsView theme={theme} install={install} version={VERSION}
                share={{
                  title: 'Link per i clienti', hint: 'Il link della piattaforma clienti, da mandare a chi deve ordinare.',
                  url: clientUrl, editable: true, message: 'Ordina su GHEP 420',
                  onSave: async (u) => { const r = await req('/api/store', { method: 'POST', body: JSON.stringify({ type: 'config', clientUrl: u }) }, hdr()); setClientUrl(r.clientUrl); },
                }}>
                <Avvisi onTest={() => avvisa('GHEP 420', 'Prova avviso: funziona', 'prova')} onLock={blocca} />
              </SettingsView>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <AnimatePresence>
        {chatOrder && (
          <ChatView key={chatOrder.id} me="distributore" order={chatOrder} title={chatOrder.client}
            subtitle={`Ordine ${chatOrder.id} · i messaggi si cancellano dopo 24 ore`} replies={RISPOSTE}
            fetchMessages={fetchMessages} sendMessage={sendMessage} onBack={() => setChatId(null)} onRead={segnaLetto} />
        )}
      </AnimatePresence>

      {splashEl}
    </div>
  );
}

function scadenza(iso) {
  const ms = Date.parse(iso) + DAY - Date.now();
  if (ms <= 0) return 'In cancellazione';
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return `Si cancella tra ${h > 0 ? `${h} h ` : ''}${m} min`;
}

function Righe({ o }) {
  if (!o.items || !o.items.length) return <p className="py-3.5 border-y border-accent/15 text-sm whitespace-pre-wrap">{o.text}</p>;
  return (
    <div className="py-3.5 border-y border-accent/15 space-y-1.5 text-sm">
      {o.items.map((r, i) => (
        <div key={i} className="flex justify-between gap-3">
          <span><span className="text-accent font-medium">{r.qty} ×</span> {r.name} <span className="text-muted text-xs">({euro(r.price)})</span></span>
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

function Avvisi({ onTest, onLock }) {
  const [perm, setPerm] = useState('default');
  useEffect(() => { if (alertsSupported()) setPerm(Notification.permission); else setPerm('unsupported'); }, []);
  const attiva = async () => setPerm(await askPermission());
  return (
    <Section icon={BellRing} title="Avvisi" hint="Suono e notifiche quando arriva un ordine o un messaggio.">
      <div className="grid grid-cols-2 gap-2">
        <motion.button whileTap={{ scale: 0.95 }} onClick={onTest} className="btn-ghost py-3 text-xs gap-2"><Volume2 className="w-4 h-4" /> Prova suono</motion.button>
        <motion.button whileTap={{ scale: 0.95 }} onClick={attiva} disabled={perm === 'granted' || perm === 'unsupported' || perm === 'denied'} className="btn-primary py-3 text-xs gap-2 disabled:opacity-50">
          <Bell className="w-4 h-4" /> {perm === 'granted' ? 'Notifiche attive' : perm === 'denied' ? 'Bloccate' : 'Attiva notifiche'}
        </motion.button>
      </div>
      {perm === 'denied' && <p className="text-xs text-muted">Le notifiche sono bloccate: abilitale dalle impostazioni del browser per questo sito.</p>}
      <p className="text-xs text-muted leading-relaxed">Gli avvisi arrivano finché l'app è aperta, anche in secondo piano. Ogni 3 minuti ti ricorda gli ordini non letti.</p>
      <motion.button whileTap={{ scale: 0.97 }} onClick={onLock} className="w-full py-3 rounded-xl border border-ink/15 text-muted text-xs font-medium flex items-center justify-center gap-2 hover:text-ink">
        <LogOut className="w-4 h-4" /> Blocca il pannello
      </motion.button>
    </Section>
  );
}
