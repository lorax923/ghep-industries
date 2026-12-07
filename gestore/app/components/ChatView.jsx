'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Send, Camera, X, Timer } from 'lucide-react';
import usePoll from '../lib/usePoll';
import { loadChat, saveChat, DAY } from '../lib/storage';
import { comprimiImmagine } from '../lib/compress';
import { ora } from '../lib/client';

const sameDay = (a, b) => new Date(a).toDateString() === new Date(b).toDateString();
const etichetta = (iso) => {
  if (sameDay(iso, Date.now())) return 'Oggi';
  if (sameDay(iso, Date.now() - DAY)) return 'Ieri';
  return new Date(iso).toLocaleDateString('it-IT', { day: 'numeric', month: 'long' });
};

// Chat a schermo intero su telefono, finestra centrale su computer.
// `me` = chi scrive qui ('cliente' | 'distributore').
export default function ChatView({ me, order, title, subtitle, replies = [], fetchMessages, sendMessage, onBack, onRead }) {
  const [msgs, setMsgs] = useState(() => loadChat(order.id));
  const [testo, setTesto] = useState('');
  const [img, setImg] = useState('');
  const [err, setErr] = useState(null);
  const [zoom, setZoom] = useState(null);
  const lastTs = useRef(loadChat(order.id).reduce((m, x) => Math.max(m, Date.parse(x.at) || 0), 0));
  const box = useRef(null);
  const file = useRef(null);

  const carica = useCallback(async () => {
    const d = await fetchMessages(Math.max(0, lastTs.current - 5000));
    const now = Date.now();
    const nuovi = (d.messages || []).filter((m) => now - Date.parse(m.at) < DAY);
    if (!nuovi.length) return;
    nuovi.forEach((m) => { lastTs.current = Math.max(lastTs.current, Date.parse(m.at)); });
    setMsgs((p) => {
      const ids = new Set(p.map((m) => m.id));
      const add = nuovi.filter((m) => !ids.has(m.id));
      return add.length ? [...p, ...add].sort((a, b) => Date.parse(a.at) - Date.parse(b.at)) : p;
    });
  }, [fetchMessages]);

  usePoll(carica, 2200, 20000);

  // i messaggi vecchi di 24 ore spariscono anche dallo schermo e dal dispositivo
  useEffect(() => {
    const t = setInterval(() => setMsgs((p) => { const v = p.filter((m) => Date.now() - Date.parse(m.at) < DAY); return v.length === p.length ? p : v; }), 60000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => { saveChat(order.id, msgs); }, [msgs, order.id]);

  useEffect(() => {
    const altri = msgs.filter((m) => m.from !== me && !m.pending);
    if (altri.length && onRead) onRead(altri[altri.length - 1].at);
  }, [msgs, me, onRead]);

  useEffect(() => {
    if (box.current) box.current.scrollTo({ top: box.current.scrollHeight, behavior: 'smooth' });
  }, [msgs.length]);

  // Invio immediato: il messaggio compare subito e poi viene confermato dal server
  const invia = async (t, image = '') => {
    t = t.trim();
    if (!t && !image) return;
    const tmp = { id: 'tmp-' + Date.now() + Math.random().toString(36).slice(2, 5), from: me, text: t, image, at: new Date().toISOString(), pending: true };
    setMsgs((p) => [...p, tmp]);
    setErr(null);
    try {
      const r = await sendMessage({ text: t, image });
      setMsgs((p) => (p.some((m) => m.id === r.message.id) ? p.filter((m) => m.id !== tmp.id) : p.map((m) => (m.id === tmp.id ? r.message : m))));
    } catch (e) {
      setMsgs((p) => p.filter((m) => m.id !== tmp.id));
      setErr('Messaggio non inviato: ' + e.message);
      setTesto((cur) => cur || t);
      setImg((cur) => cur || image);
    }
  };

  const submit = (e) => {
    e.preventDefault();
    const t = testo;
    const i = img;
    if (!t.trim() && !i) return;
    setTesto('');
    setImg('');
    invia(t, i);
  };

  const scegliFoto = async (e) => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    try { setImg(await comprimiImmagine(f)); setErr(null); } catch (x) { setErr(x.message); }
  };

  const pronto = testo.trim() || img;

  return (
    <motion.div className="fixed inset-0 z-[60] flex md:items-center md:justify-center md:p-6 bg-black/50 backdrop-blur-sm"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={(e) => { if (e.target === e.currentTarget) onBack(); }}>
      <motion.div
        className="glass-card !rounded-none md:!rounded-3xl w-full md:max-w-2xl h-[100dvh] md:h-[84dvh] flex flex-col overflow-hidden shadow-2xl"
        initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
        transition={{ type: 'spring', stiffness: 300, damping: 34 }}>

        <div className="px-4 py-3.5 border-b border-accent/20 flex items-center gap-3">
          <motion.button whileTap={{ scale: 0.88 }} onClick={onBack} className="p-2.5 rounded-xl bg-ink/5 hover:bg-ink/10" aria-label="Indietro">
            <ArrowLeft className="w-4 h-4" />
          </motion.button>
          <div className="w-10 h-10 rounded-full bg-accent text-onaccent flex items-center justify-center font-semibold uppercase">
            {(title || '?').trim().charAt(0)}
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-semibold truncate">{title}</h3>
            <p className="text-[11px] text-muted flex items-center gap-1.5 truncate"><Timer className="w-3 h-3 text-accent shrink-0" />{subtitle}</p>
          </div>
        </div>

        <div ref={box} className="flex-1 overflow-y-auto px-4 py-4 space-y-2.5">
          {msgs.length === 0 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="h-full flex flex-col items-center justify-center text-center text-muted text-sm gap-2">
              <div className="w-14 h-14 rounded-full bg-accent/15 flex items-center justify-center text-accent"><Send className="w-6 h-6" /></div>
              Nessun messaggio.<br />Scrivi qui sotto per iniziare.
            </motion.div>
          )}
          <AnimatePresence initial={false}>
            {msgs.map((m, i) => {
              const mio = m.from === me;
              const nuovoGiorno = i === 0 || !sameDay(msgs[i - 1].at, m.at);
              return (
                <div key={m.id}>
                  {nuovoGiorno && <div className="text-center text-[10px] uppercase tracking-widest text-muted py-2">{etichetta(m.at)}</div>}
                  <motion.div layout="position"
                    initial={{ opacity: 0, y: 16, scale: 0.94 }} animate={{ opacity: m.pending ? 0.6 : 1, y: 0, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                    className={`flex ${mio ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] px-3.5 py-2.5 rounded-2xl text-sm break-words ${mio ? 'bg-accent text-onaccent rounded-br-md' : 'bg-ink/10 border border-accent/15 rounded-bl-md'}`}>
                      {m.image && <img src={m.image} alt="Foto" onClick={() => setZoom(m.image)} className="rounded-xl mb-1.5 max-h-56 w-auto cursor-zoom-in" />}
                      {m.text && <p className="whitespace-pre-wrap">{m.text}</p>}
                      <span className="block text-[10px] opacity-60 mt-1 text-right">{m.pending ? 'invio…' : ora(m.at)}</span>
                    </div>
                  </motion.div>
                </div>
              );
            })}
          </AnimatePresence>
        </div>

        {replies.length > 0 && (
          <div className="border-t border-accent/15 px-3 pt-2.5 pb-1">
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1.5">
              {replies.map((r, i) => (
                <motion.button key={r} onClick={() => invia(r)} whileTap={{ scale: 0.92 }} whileHover={{ y: -2 }}
                  initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                  className="shrink-0 px-3.5 py-2 rounded-full border border-accent/50 text-accent text-xs font-medium hover:bg-accent hover:text-onaccent transition-colors">
                  {r}
                </motion.button>
              ))}
            </div>
          </div>
        )}

        <form onSubmit={submit} className="border-t border-accent/20 p-3 space-y-2">
          <AnimatePresence>
            {img && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="relative w-24 overflow-visible">
                <img src={img} alt="Anteprima" className="w-24 h-24 object-cover rounded-xl border border-accent/30" />
                <button type="button" onClick={() => setImg('')} className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-rose-500 text-white flex items-center justify-center"><X className="w-3.5 h-3.5" /></button>
              </motion.div>
            )}
          </AnimatePresence>
          {err && <p className="text-xs text-rose-400">{err}</p>}
          <div className="flex items-center gap-2">
            <input ref={file} type="file" accept="image/*" hidden onChange={scegliFoto} />
            <motion.button type="button" whileTap={{ scale: 0.88 }} onClick={() => file.current.click()} className="p-3 rounded-xl bg-ink/5 hover:bg-ink/10 text-accent" aria-label="Allega foto">
              <Camera className="w-5 h-5" />
            </motion.button>
            <input value={testo} onChange={(e) => setTesto(e.target.value)} placeholder="Scrivi un messaggio…" maxLength={1000}
              className="field flex-1" />
            <motion.button type="submit" disabled={!pronto} whileTap={{ scale: 0.88 }}
              animate={{ scale: pronto ? 1 : 0.9, opacity: pronto ? 1 : 0.45 }}
              className="p-3 rounded-xl bg-accent text-onaccent" aria-label="Invia">
              <Send className="w-5 h-5" />
            </motion.button>
          </div>
        </form>
      </motion.div>

      <AnimatePresence>
        {zoom && (
          <motion.div className="fixed inset-0 z-[70] bg-black/90 flex items-center justify-center p-4 cursor-zoom-out"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setZoom(null)}>
            <motion.img src={zoom} alt="Ingrandimento" className="max-w-full max-h-full rounded-xl" initial={{ scale: 0.85 }} animate={{ scale: 1 }} />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
