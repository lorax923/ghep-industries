'use client';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Moon, Sun, MonitorSmartphone, Palette, Share2, Copy, Check, ExternalLink, Smartphone, Download, Chrome, Compass, Share, PlusSquare, X, ArrowDown, PartyPopper } from 'lucide-react';
import { PALETTES } from '../lib/palettes';

const container = { hidden: {}, show: { transition: { staggerChildren: 0.09 } } };
const item = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 260, damping: 26 } } };

function Section({ icon: Icon, title, hint, children }) {
  return (
    <motion.section variants={item} className="glass-card rounded-3xl p-5 md:p-6 space-y-4">
      <div className="flex items-center gap-3.5">
        <div className="w-11 h-11 rounded-2xl bg-accent/15 text-accent flex items-center justify-center"><Icon className="w-5 h-5" /></div>
        <div>
          <h2 className="font-semibold text-[15px]">{title}</h2>
          {hint && <p className="text-xs text-muted mt-0.5">{hint}</p>}
        </div>
      </div>
      {children}
    </motion.section>
  );
}

const MODI = [
  { id: 'dark', label: 'Scuro', icon: Moon },
  { id: 'light', label: 'Chiaro', icon: Sun },
  { id: 'auto', label: 'Automatico', icon: MonitorSmartphone },
];

function Aspetto({ theme }) {
  return (
    <Section icon={Palette} title="Aspetto" hint="Scegli schermo chiaro o scuro e il colore dell'app.">
      <div className="relative grid grid-cols-3 gap-1 p-1 rounded-2xl bg-ink/5">
        {MODI.map((m) => (
          <button key={m.id} onClick={(e) => theme.setMode(m.id, e)}
            className={`relative py-2.5 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 transition-colors ${theme.mode === m.id ? 'text-onaccent' : 'text-muted hover:text-ink'}`}>
            {theme.mode === m.id && <motion.span layoutId="mode-pill" className="absolute inset-0 rounded-xl bg-accent shadow-md shadow-accent/30" transition={{ type: 'spring', stiffness: 420, damping: 32 }} />}
            <m.icon className="relative w-4 h-4" /><span className="relative">{m.label}</span>
          </button>
        ))}
      </div>

      <div>
        <p className="text-[11px] uppercase tracking-widest text-muted mb-2.5">Colore</p>
        <div className="grid grid-cols-4 gap-2.5">
          {PALETTES.map((p) => {
            const on = theme.palette === p.id;
            return (
              <motion.button key={p.id} onClick={() => theme.setPalette(p.id)} whileTap={{ scale: 0.9 }} whileHover={{ y: -3 }}
                className={`relative rounded-2xl p-2.5 flex flex-col items-center gap-1.5 border transition-colors ${on ? 'border-accent bg-accent/10' : 'border-ink/10 hover:border-ink/30'}`}>
                <span className="relative w-10 h-10 rounded-full flex items-center justify-center shadow-lg" style={{ background: `rgb(${p.dark.accent})`, boxShadow: on ? `0 0 0 3px rgb(${p.dark.accent} / .25)` : undefined }}>
                  <AnimatePresence>
                    {on && <motion.span initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }} transition={{ type: 'spring', stiffness: 500, damping: 20 }}>
                      <Check className="w-5 h-5" style={{ color: 'rgb(0 0 0 / .75)' }} />
                    </motion.span>}
                  </AnimatePresence>
                </span>
                <span className="text-[11px] font-medium">{p.name}</span>
              </motion.button>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl border border-accent/25 bg-ink/5 p-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold">Anteprima</p>
          <p className="text-xs text-muted">Così apparirà l'app.</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-full border border-accent/50 text-accent text-xs">Risposta</span>
          <span className="px-4 py-2 rounded-xl bg-accent text-onaccent text-xs font-semibold shadow-lg shadow-accent/30">Invia</span>
        </div>
      </div>
    </Section>
  );
}

function Condividi({ share }) {
  const [url, setUrl] = useState(share.url || '');
  const [copiato, setCopiato] = useState(false);
  const [salvato, setSalvato] = useState(false);
  const [errore, setErrore] = useState(null);
  useEffect(() => setUrl(share.url || ''), [share.url]);

  const copia = async () => {
    try { await navigator.clipboard.writeText(url); } catch (e) {
      const t = document.createElement('textarea'); t.value = url; document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); } catch (x) { /* ignora */ }
      t.remove();
    }
    setCopiato(true);
    setTimeout(() => setCopiato(false), 2200);
  };
  const condividi = async () => {
    if (navigator.share) { try { await navigator.share({ title: 'GHEP 420', text: share.message, url }); return; } catch (e) { return; } }
    copia();
  };
  const salva = async () => {
    setErrore(null);
    try { await share.onSave(url.trim()); setSalvato(true); setTimeout(() => setSalvato(false), 2000); } catch (e) { setErrore(e.message); }
  };

  const vuoto = !url.trim();
  return (
    <Section icon={Share2} title={share.title} hint={share.hint}>
      {share.editable ? (
        <div className="flex gap-2">
          <input className="field flex-1 text-sm" placeholder="https://il-tuo-link-clienti.vercel.app" value={url} onChange={(e) => setUrl(e.target.value)} inputMode="url" autoCapitalize="off" autoCorrect="off" />
          <motion.button whileTap={{ scale: 0.92 }} onClick={salva} disabled={url.trim() === (share.url || '')}
            className="px-4 rounded-xl border border-accent/50 text-accent text-xs font-semibold disabled:opacity-40">
            {salvato ? 'Salvato ✓' : 'Salva'}
          </motion.button>
        </div>
      ) : (
        <div className="rounded-2xl bg-ink/5 border border-accent/20 px-4 py-3 text-sm break-all">{url || '…'}</div>
      )}
      {errore && <p className="text-xs text-rose-400">{errore}</p>}
      {vuoto && share.editable && <p className="text-xs text-muted">Incolla una volta il link della piattaforma clienti: poi potrai condividerlo con un tocco.</p>}
      <div className="grid grid-cols-3 gap-2">
        <motion.button whileTap={{ scale: 0.94 }} onClick={condividi} disabled={vuoto} className="btn-primary py-3 text-xs gap-2 disabled:opacity-40">
          <Share2 className="w-4 h-4" /> Condividi
        </motion.button>
        <motion.button whileTap={{ scale: 0.94 }} onClick={copia} disabled={vuoto} className="btn-ghost py-3 text-xs gap-2 disabled:opacity-40">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={copiato ? 'ok' : 'cp'} initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }} className="flex items-center gap-2">
              {copiato ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}{copiato ? 'Copiato' : 'Copia'}
            </motion.span>
          </AnimatePresence>
        </motion.button>
        <a href={vuoto ? undefined : url} target="_blank" rel="noreferrer" className={`btn-ghost py-3 text-xs gap-2 ${vuoto ? 'opacity-40 pointer-events-none' : ''}`}>
          <ExternalLink className="w-4 h-4" /> Apri
        </a>
      </div>
    </Section>
  );
}

function IosSheet({ onClose }) {
  const passi = [
    { icon: Share, t: 'Tocca "Condividi"', d: 'È il quadrato con la freccia verso l\'alto, nella barra in basso di Safari.' },
    { icon: PlusSquare, t: 'Scegli "Aggiungi alla schermata Home"', d: 'Scorri il menu verso l\'alto se non lo vedi subito.' },
    { icon: Check, t: 'Tocca "Aggiungi"', d: 'L\'icona GHEP 420 comparirà sulla Home, come una vera app.' },
  ];
  const apriCondividi = async () => {
    if (navigator.share) { try { await navigator.share({ title: 'GHEP 420', url: window.location.href }); } catch (e) { /* annullato */ } }
  };
  return (
    <motion.div className="fixed inset-0 z-[80] flex items-end md:items-center md:justify-center bg-black/60 backdrop-blur-sm"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div onClick={(e) => e.stopPropagation()} className="glass-card w-full md:max-w-md !rounded-b-none md:!rounded-3xl rounded-t-3xl p-6 pb-8 space-y-5"
        initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', stiffness: 300, damping: 32 }}>
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Aggiungi alla Home</h3>
          <button onClick={onClose} className="p-2 rounded-xl bg-ink/5"><X className="w-4 h-4" /></button>
        </div>
        <ol className="space-y-3.5">
          {passi.map((p, i) => (
            <motion.li key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.12 }} className="flex gap-3.5">
              <span className="w-10 h-10 shrink-0 rounded-2xl bg-accent/15 text-accent flex items-center justify-center"><p.icon className="w-5 h-5" /></span>
              <div><p className="text-sm font-semibold">{i + 1}. {p.t}</p><p className="text-xs text-muted mt-0.5 leading-relaxed">{p.d}</p></div>
            </motion.li>
          ))}
        </ol>
        {typeof navigator !== 'undefined' && navigator.share && (
          <motion.button whileTap={{ scale: 0.95 }} onClick={apriCondividi} className="btn-primary w-full py-3.5 text-sm gap-2">
            <Share className="w-4 h-4" /> Apri il menu Condividi
          </motion.button>
        )}
        <motion.div className="flex justify-center text-accent" animate={{ y: [0, 8, 0] }} transition={{ duration: 1.4, repeat: Infinity }}><ArrowDown className="w-5 h-5" /></motion.div>
      </motion.div>
    </motion.div>
  );
}

function Installa({ install }) {
  const [sheet, setSheet] = useState(false);
  const [msg, setMsg] = useState(null);
  const { platform, standalone, canPrompt, isSafari } = install;

  const installaAndroid = async () => {
    if (canPrompt) {
      const esito = await install.prompt();
      setMsg(esito === 'accepted' ? 'Installazione avviata: trovi GHEP 420 nella schermata Home.' : null);
    } else {
      setMsg('Chrome non ha ancora offerto l\'installazione. Apri il menu ⋮ in alto a destra e tocca "Installa app" oppure "Aggiungi a schermata Home".');
    }
  };
  const apriChrome = () => {
    const u = window.location;
    window.location.href = `intent://${u.host}${u.pathname}${u.search}#Intent;scheme=${u.protocol.replace(':', '')};package=com.android.chrome;end`;
  };

  const android = (
    <div className="rounded-2xl border border-accent/25 bg-accent/5 p-4 space-y-3">
      <div className="flex items-center gap-2 text-sm font-semibold text-accent"><Chrome className="w-4 h-4" /> Android · Chrome</div>
      <motion.button whileTap={{ scale: 0.96 }} onClick={installaAndroid} className="btn-primary w-full py-3.5 text-sm gap-2">
        <Download className="w-4 h-4" /> Installa l'app sul telefono
      </motion.button>
      <button onClick={apriChrome} className="text-xs text-muted underline underline-offset-2 w-full text-center">Non usi Chrome? Aprilo in Chrome</button>
    </div>
  );
  const ios = (
    <div className="rounded-2xl border border-accent/25 bg-accent/5 p-4 space-y-3">
      <div className="flex items-center gap-2 text-sm font-semibold text-accent"><Compass className="w-4 h-4" /> iPhone · Safari</div>
      <motion.button whileTap={{ scale: 0.96 }} onClick={() => setSheet(true)} className="btn-primary w-full py-3.5 text-sm gap-2">
        <PlusSquare className="w-4 h-4" /> Aggiungi alla schermata Home
      </motion.button>
      {platform === 'ios' && !isSafari && <p className="text-xs text-muted leading-relaxed">Per un risultato migliore apri questa pagina con Safari.</p>}
    </div>
  );

  return (
    <Section icon={Smartphone} title="Installa l'app" hint="Metti GHEP 420 nella schermata Home, come una vera app.">
      {standalone ? (
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-4 flex items-center gap-3 text-sm">
          <PartyPopper className="w-5 h-5 text-emerald-400" /> App già installata su questo dispositivo.
        </motion.div>
      ) : platform === 'android' ? android : platform === 'ios' ? ios : (<div className="grid gap-3 md:grid-cols-2">{android}{ios}</div>)}
      <AnimatePresence>{msg && <motion.p initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-xs text-muted leading-relaxed">{msg}</motion.p>}</AnimatePresence>
      <AnimatePresence>{sheet && <IosSheet onClose={() => setSheet(false)} />}</AnimatePresence>
    </Section>
  );
}

export default function SettingsView({ theme, install, share, children, version }) {
  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-5">
      <motion.div variants={item}>
        <h1 className="text-3xl font-light tracking-wide">Impostazioni</h1>
        <p className="text-xs text-muted mt-1">Aspetto, condivisione e installazione.</p>
      </motion.div>
      <Aspetto theme={theme} />
      <Condividi share={share} />
      <Installa install={install} />
      {children}
      <motion.p variants={item} className="text-center text-[11px] text-muted pt-2">GHEP 420 · versione {version}</motion.p>
    </motion.div>
  );
}

export { Section, item as sectionItem };
