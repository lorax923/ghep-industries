'use client';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus, Pencil, Trash2, X, Camera, ImageOff, Eye, EyeOff, Save, UtensilsCrossed, RefreshCw } from 'lucide-react';
import { req, euro } from '../lib/client';
import { comprimiImmagine } from '../lib/compress';

// Prezzi proposti: si possono attivare/disattivare con un tocco, più un prezzo libero
const PREZZI = [5, 10, 15, 20, 25, 30, 40, 50, 60, 70, 80, 100];

const lista = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };
const voce = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 260, damping: 24 } } };

export default function Prodotti({ hdr, setToast }) {
  const [prodotti, setProdotti] = useState([]);
  const [stato, setStato] = useState('loading');
  const [edit, setEdit] = useState(null); // null | {} nuovo | prodotto
  const [delId, setDelId] = useState(null);

  const carica = async () => {
    try {
      const d = await req('/api/store?action=products', {}, hdr());
      setProdotti(d.products);
      setStato('ok');
    } catch (e) {
      setStato('errore');
      setToast(e.message);
    }
  };
  useEffect(() => { carica(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const salva = async (p) => {
    const r = await req('/api/store', { method: 'POST', body: JSON.stringify({ type: 'product', product: p }) }, hdr());
    setProdotti((l) => (l.some((x) => x.id === r.product.id) ? l.map((x) => (x.id === r.product.id ? r.product : x)) : [...l, r.product]));
    return r.product;
  };

  const disponibile = async (p) => {
    setProdotti((l) => l.map((x) => (x.id === p.id ? { ...x, available: !p.available } : x)));
    try {
      await salva({ ...p, image: 'keep', available: !p.available });
      setToast(!p.available ? `${p.name} ora è visibile ai clienti` : `${p.name} nascosto ai clienti`);
    } catch (e) { setToast(e.message); carica(); }
  };

  const elimina = async (p) => {
    if (delId !== p.id) { setDelId(p.id); setTimeout(() => setDelId((x) => (x === p.id ? null : x)), 3000); return; }
    setDelId(null);
    setProdotti((l) => l.filter((x) => x.id !== p.id));
    try { await req(`/api/store?productId=${encodeURIComponent(p.id)}`, { method: 'DELETE' }, hdr()); setToast('Prodotto eliminato'); } catch (e) { setToast('Eliminazione non riuscita'); carica(); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-light tracking-wide">Prodotti</h1>
          <p className="text-xs text-muted mt-1">Il menu che vedono i clienti: foto, nome e prezzi.</p>
        </div>
        <motion.button whileTap={{ scale: 0.9 }} onClick={carica} className="p-2.5 rounded-xl bg-ink/5 text-muted hover:text-ink" aria-label="Aggiorna"><RefreshCw className="w-4 h-4" /></motion.button>
      </div>

      <motion.button whileTap={{ scale: 0.97 }} onClick={() => setEdit({})} className="btn-primary w-full py-4 text-xs tracking-widest uppercase gap-2">
        <Plus className="w-4 h-4" /> Aggiungi prodotto
      </motion.button>

      {stato === 'loading' && <div className="glass-card rounded-3xl h-40 animate-pulse" />}

      {stato !== 'loading' && prodotti.length === 0 && (
        <div className="glass-card rounded-3xl p-10 text-center space-y-3">
          <div className="w-16 h-16 mx-auto rounded-3xl bg-accent/15 text-accent flex items-center justify-center"><UtensilsCrossed className="w-8 h-8" /></div>
          <p className="text-sm text-muted">Nessun prodotto. Aggiungi il primo: comparirà subito nel menu dei clienti.</p>
        </div>
      )}

      {prodotti.length > 0 && (
        <motion.div className="space-y-3" variants={lista} initial="hidden" animate="show">
          <AnimatePresence initial={false}>
            {prodotti.map((p) => (
              <motion.div key={p.id} layout variants={voce} exit={{ opacity: 0, x: 80 }} className={`glass-card rounded-3xl p-4 flex gap-4 ${p.available ? '' : 'opacity-60'}`}>
                <div className="w-20 h-20 md:w-24 md:h-24 rounded-2xl overflow-hidden bg-ink/5 shrink-0 flex items-center justify-center">
                  {p.image ? <img src={p.image} alt={p.name} className="w-full h-full object-cover" /> : <ImageOff className="w-6 h-6 text-muted" />}
                </div>
                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="font-medium truncate">{p.name}</h2>
                      {!p.available && <p className="text-[11px] text-rose-400">Nascosto ai clienti</p>}
                      {p.desc && p.available && <p className="text-xs text-muted truncate">{p.desc}</p>}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {p.prices.map((x) => <span key={x} className="px-2.5 py-1 rounded-full border border-accent/30 text-accent text-[11px]">{euro(x)}</span>)}
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <motion.button whileTap={{ scale: 0.93 }} onClick={() => setEdit(p)} className="btn-ghost px-3 py-2 text-[11px] gap-1.5"><Pencil className="w-3.5 h-3.5" /> Modifica</motion.button>
                    <motion.button whileTap={{ scale: 0.93 }} onClick={() => disponibile(p)} className="px-3 py-2 rounded-xl border border-ink/15 text-muted text-[11px] flex items-center gap-1.5 hover:text-ink">
                      {p.available ? <><EyeOff className="w-3.5 h-3.5" /> Nascondi</> : <><Eye className="w-3.5 h-3.5" /> Mostra</>}
                    </motion.button>
                    <motion.button whileTap={{ scale: 0.93 }} onClick={() => elimina(p)}
                      className={`px-3 py-2 rounded-xl text-[11px] flex items-center gap-1.5 border transition-colors ${delId === p.id ? 'bg-rose-500 border-rose-500 text-white' : 'border-ink/15 text-muted hover:text-rose-400'}`}>
                      <Trash2 className="w-3.5 h-3.5" /> {delId === p.id ? 'Conferma?' : 'Elimina'}
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      <AnimatePresence>
        {edit && <Editor key={edit.id || 'nuovo'} prodotto={edit} onClose={() => setEdit(null)}
          onSave={async (p) => { const r = await salva(p); setToast(edit.id ? `${r.name} aggiornato` : `${r.name} aggiunto al menu`); setEdit(null); }} />}
      </AnimatePresence>
    </div>
  );
}

function Editor({ prodotto, onClose, onSave }) {
  const nuovo = !prodotto.id;
  const [name, setName] = useState(prodotto.name || '');
  const [desc, setDesc] = useState(prodotto.desc || '');
  const [image, setImage] = useState(prodotto.image || '');
  const [fotoCambiata, setFotoCambiata] = useState(false);
  const [prices, setPrices] = useState(prodotto.prices || [5, 10, 15, 20, 25]);
  const [available, setAvailable] = useState(prodotto.available !== false);
  const [altro, setAltro] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const file = useRef(null);

  const toggle = (x) => setPrices((l) => (l.includes(x) ? l.filter((y) => y !== x) : [...l, x].sort((a, b) => a - b)));
  const aggiungiAltro = () => {
    const v = Math.round(parseFloat(String(altro).replace(',', '.')) * 100) / 100;
    if (!Number.isFinite(v) || v <= 0) { setErr('Prezzo non valido'); return; }
    setErr(null);
    setPrices((l) => (l.includes(v) ? l : [...l, v].sort((a, b) => a - b)));
    setAltro('');
  };

  const scegliFoto = async (e) => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    try { setImage(await comprimiImmagine(f, 800, 0.75)); setFotoCambiata(true); setErr(null); } catch (x) { setErr(x.message); }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    if (!name.trim()) { setErr('Inserisci il nome'); return; }
    if (!prices.length) { setErr('Scegli almeno un prezzo'); return; }
    setBusy(true);
    setErr(null);
    try {
      await onSave({ id: prodotto.id, name: name.trim(), desc: desc.trim(), prices, available, image: fotoCambiata ? image : 'keep' });
    } catch (x) { setErr(x.message); setBusy(false); }
  };

  const tutti = [...new Set([...PREZZI, ...prices])].sort((a, b) => a - b);

  return (
    <motion.div className="fixed inset-0 z-[60] flex items-end md:items-center justify-center bg-black/50 backdrop-blur-sm md:p-6"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={(e) => { if (e.target === e.currentTarget && !busy) onClose(); }}>
      <motion.form onSubmit={submit} initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', stiffness: 300, damping: 34 }}
        className="glass-card !bg-panel w-full md:max-w-lg rounded-t-3xl md:rounded-3xl p-6 space-y-5 max-h-[92dvh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-light tracking-wide">{nuovo ? 'Nuovo prodotto' : 'Modifica prodotto'}</h2>
          <button type="button" onClick={onClose} disabled={busy} className="p-2.5 rounded-xl bg-ink/5" aria-label="Chiudi"><X className="w-4 h-4" /></button>
        </div>

        <div className="space-y-2">
          <p className="text-[11px] uppercase tracking-widest text-muted">Foto</p>
          <div className="flex items-center gap-4">
            <button type="button" onClick={() => file.current && file.current.click()} className="w-28 h-28 rounded-2xl overflow-hidden bg-ink/5 border border-dashed border-accent/40 flex items-center justify-center shrink-0">
              {image ? <img src={image} alt="" className="w-full h-full object-cover" /> : <Camera className="w-7 h-7 text-accent" />}
            </button>
            <div className="space-y-2">
              <button type="button" onClick={() => file.current && file.current.click()} className="btn-ghost px-4 py-2 text-xs gap-2"><Camera className="w-4 h-4" /> {image ? 'Cambia foto' : 'Scegli foto'}</button>
              {image && <button type="button" onClick={() => { setImage(''); setFotoCambiata(true); }} className="block text-xs text-muted hover:text-rose-400">Togli foto</button>}
            </div>
            <input ref={file} type="file" accept="image/*" className="hidden" onChange={scegliFoto} />
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-[11px] uppercase tracking-widest text-muted">Nome</p>
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder="Es. Purple" className="field w-full" />
        </div>

        <div className="space-y-2">
          <p className="text-[11px] uppercase tracking-widest text-muted">Descrizione (facoltativa)</p>
          <textarea value={desc} onChange={(e) => setDesc(e.target.value)} maxLength={200} rows={2} className="field w-full resize-none" />
        </div>

        <div className="space-y-2">
          <p className="text-[11px] uppercase tracking-widest text-muted">Prezzi che il cliente può scegliere</p>
          <div className="flex flex-wrap gap-2">
            {tutti.map((x) => (
              <motion.button type="button" key={x} whileTap={{ scale: 0.9 }} onClick={() => toggle(x)}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors ${prices.includes(x) ? 'bg-accent text-onaccent border-accent' : 'border-accent/40 text-accent'}`}>{euro(x)}</motion.button>
            ))}
          </div>
          <div className="flex gap-2">
            <input value={altro} onChange={(e) => setAltro(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); aggiungiAltro(); } }}
              inputMode="decimal" placeholder="Altro prezzo, es. 35" className="field flex-1 min-w-0" />
            <button type="button" onClick={aggiungiAltro} className="btn-ghost px-4 text-xs gap-1.5 shrink-0"><Plus className="w-4 h-4" /> Aggiungi</button>
          </div>
        </div>

        <button type="button" onClick={() => setAvailable((v) => !v)} className="w-full flex items-center justify-between py-3 px-4 rounded-xl bg-ink/5">
          <span className="text-sm">Visibile ai clienti</span>
          <span className={`w-11 h-6 rounded-full p-0.5 transition-colors ${available ? 'bg-accent' : 'bg-ink/20'}`}>
            <motion.span layout className={`block w-5 h-5 rounded-full bg-white shadow ${available ? 'ml-auto' : ''}`} />
          </span>
        </button>

        {err && <p className="text-xs text-rose-400">{err}</p>}
        <motion.button type="submit" disabled={busy} whileTap={{ scale: 0.97 }} className="btn-primary w-full py-4 text-xs tracking-widest uppercase gap-2 disabled:opacity-40">
          <Save className="w-4 h-4" /> {busy ? 'Salvataggio…' : nuovo ? 'Aggiungi al menu' : 'Salva modifiche'}
        </motion.button>
      </motion.form>
    </motion.div>
  );
}
