'use client';
import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Delete, Lock as LockIcon } from 'lucide-react';
import { req } from '../lib/client';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'];

// Schermata PIN del gestore
export default function Lock({ onUnlock }) {
  const [pin, setPin] = useState('');
  const [shake, setShake] = useState(0);
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);

  const press = useCallback(async (k) => {
    if (busy) return;
    if (k === '⌫') { setPin((p) => p.slice(0, -1)); setErr(null); return; }
    if (!/^\d$/.test(k)) return;
    const next = (pin + k).slice(0, 4);
    setPin(next);
    setErr(null);
    if (next.length === 4) {
      setBusy(true);
      try {
        await req('/api/store?action=auth', {}, { 'x-admin-pin': next });
        onUnlock(next);
      } catch (e) {
        setShake((s) => s + 1);
        setErr(e.status === 401 ? 'PIN errato' : e.message);
        setTimeout(() => setPin(''), 380);
      } finally { setBusy(false); }
    }
  }, [pin, busy, onUnlock]);

  useEffect(() => {
    const f = (e) => { if (e.key === 'Backspace') press('⌫'); else if (/^\d$/.test(e.key)) press(e.key); };
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  }, [press]);

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <motion.div className="w-full max-w-xs text-center space-y-7" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}>
        <div className="space-y-3">
          <motion.div className="w-16 h-16 mx-auto rounded-3xl bg-accent/15 text-accent flex items-center justify-center" animate={{ y: [0, -5, 0] }} transition={{ duration: 3, repeat: Infinity }}>
            <LockIcon className="w-7 h-7" />
          </motion.div>
          <h1 className="text-2xl font-light tracking-wide">Pannello gestore</h1>
          <p className="text-xs text-muted">Inserisci il PIN per entrare. Resterai connesso su questo dispositivo.</p>
        </div>

        <motion.div key={shake} className="flex justify-center gap-4 h-4" animate={shake ? { x: [-12, 12, -9, 9, -4, 4, 0] } : {}} transition={{ duration: 0.45 }}>
          {[0, 1, 2, 3].map((i) => (
            <motion.span key={i} className={`w-3.5 h-3.5 rounded-full border-2 border-accent transition-colors duration-150 ${i < pin.length ? 'bg-accent' : 'bg-transparent'}`}
              animate={{ scale: i < pin.length ? 1.25 : 1 }} transition={{ type: 'spring', stiffness: 500, damping: 22 }} />
          ))}
        </motion.div>
        <p className="h-4 text-xs text-rose-400">{err}</p>

        <div className="grid grid-cols-3 gap-3">
          {KEYS.map((k, i) => (
            k === '' ? <span key={i} /> : (
              <motion.button key={i} whileTap={{ scale: 0.88 }} onClick={() => press(k)}
                className="h-16 rounded-2xl glass-card text-xl font-light flex items-center justify-center active:bg-accent/25">
                {k === '⌫' ? <Delete className="w-5 h-5 text-muted" /> : k}
              </motion.button>
            )
          ))}
        </div>
      </motion.div>
    </div>
  );
}
