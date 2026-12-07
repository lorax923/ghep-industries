'use client';
import { useEffect, useRef, useState } from 'react';
import { motion, animate, useReducedMotion } from 'framer-motion';

// Particelle fisse (niente numeri casuali: evita differenze tra server e browser)
const PARTICLES = Array.from({ length: 26 }, (_, i) => ({
  x: (i * 37 + 11) % 100,
  size: 2 + ((i * 7) % 4),
  dur: 5 + ((i * 13) % 7),
  delay: ((i * 29) % 40) / 10,
}));

const HEX = 'M80 14 L136 46 L136 114 L80 146 L24 114 L24 46 Z';

export default function Splash({ subtitle = 'AREA RISERVATA', onDone }) {
  const reduce = useReducedMotion();
  const cb = useRef(onDone);
  cb.current = onDone;
  const [n, setN] = useState(0);
  const total = reduce ? 900 : 4300;

  useEffect(() => {
    const t = setTimeout(() => cb.current(), total);
    const c = animate(0, 420, {
      duration: reduce ? 0.3 : 1.7,
      delay: reduce ? 0 : 1.55,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setN(Math.round(v)),
    });
    return () => { clearTimeout(t); c.stop(); };
  }, [total, reduce]);

  const draw = (delay, dur = 1.4) => ({
    initial: { pathLength: 0, opacity: 0 },
    animate: { pathLength: 1, opacity: 1 },
    transition: { delay, duration: dur, ease: 'easeInOut' },
  });

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden cursor-pointer select-none"
      style={{ background: 'rgb(var(--bg))' }}
      onClick={() => cb.current()}
      initial={{ clipPath: 'circle(150% at 50% 50%)' }}
      animate={{ clipPath: 'circle(150% at 50% 50%)' }}
      exit={{ clipPath: 'circle(0% at 50% 50%)', transition: { duration: 0.95, ease: [0.76, 0, 0.24, 1] } }}
    >
      {/* aurora */}
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="absolute rounded-full blur-3xl"
          style={{ width: '60vmax', height: '60vmax', background: 'rgb(var(--accent) / 0.16)', left: ['-10%', '45%', '20%'][i], top: ['-15%', '20%', '55%'][i] }}
          animate={{ x: [0, 60 - i * 40, -30, 0], y: [0, -40, 50 - i * 30, 0], scale: [1, 1.15, 0.95, 1] }}
          transition={{ duration: 9 + i * 2, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}

      {/* particelle che salgono */}
      {PARTICLES.map((p, i) => (
        <motion.span
          key={i}
          className="absolute bottom-[-12px] rounded-full"
          style={{ left: `${p.x}%`, width: p.size, height: p.size, background: 'rgb(var(--accent))' }}
          initial={{ y: 0, opacity: 0 }}
          animate={{ y: '-110vh', opacity: [0, 0.8, 0] }}
          transition={{ duration: p.dur, delay: p.delay, repeat: Infinity, ease: 'easeOut' }}
        />
      ))}

      <div className="relative flex flex-col items-center">
        {/* emblema che si disegna da solo */}
        <div className="relative w-40 h-40">
          <motion.div
            className="absolute inset-0 rounded-full blur-2xl"
            style={{ background: 'rgb(var(--accent) / 0.35)' }}
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: [0, 0.9, 0.5], scale: [0.4, 1.15, 1] }}
            transition={{ delay: 0.4, duration: 2.2 }}
          />
          <motion.svg viewBox="0 0 160 160" className="absolute inset-0" fill="none" strokeLinecap="round" strokeLinejoin="round"
            animate={{ rotate: 360 }} transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}>
            <motion.circle cx="80" cy="80" r="74" stroke="rgb(var(--accent))" strokeWidth="1" strokeDasharray="2 7" {...draw(0.1, 1.8)} />
          </motion.svg>
          <svg viewBox="0 0 160 160" className="absolute inset-0" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <motion.circle cx="80" cy="80" r="62" stroke="rgb(var(--accent))" strokeWidth="1.5" {...draw(0.3)} />
            <motion.path d={HEX} stroke="rgb(var(--accent))" strokeWidth="2.5" {...draw(0.7, 1.6)} />
            <motion.path d="M80 44 L112 80 L80 116 L48 80 Z" stroke="rgb(var(--ink))" strokeOpacity="0.85" strokeWidth="1.5" {...draw(1.2, 1.3)} />
            <motion.circle cx="80" cy="80" r="5" fill="rgb(var(--accent))"
              initial={{ scale: 0, opacity: 0 }} animate={{ scale: [0, 1.6, 1], opacity: 1 }} transition={{ delay: 1.9, duration: 0.7 }} />
          </svg>
          <motion.div className="absolute inset-0 rounded-full border"
            style={{ borderColor: 'rgb(var(--accent) / 0.6)' }}
            initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: [0.8, 1.9], opacity: [0.8, 0] }}
            transition={{ delay: 3.1, duration: 1.1, ease: 'easeOut' }} />
        </div>

        {/* GHEP: lettere che salgono con la sfocatura che svanisce */}
        <div className="relative mt-7 overflow-hidden px-2">
          <div className="flex justify-center gap-[0.12em] text-5xl sm:text-6xl font-extralight tracking-[0.3em] pl-[0.3em]">
            {'GHEP'.split('').map((c, i) => (
              <motion.span key={i} className="inline-block text-ink"
                initial={{ opacity: 0, y: 46, filter: 'blur(16px)', rotateX: -70 }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)', rotateX: 0 }}
                transition={{ delay: 0.9 + i * 0.14, duration: 0.95, ease: [0.16, 1, 0.3, 1] }}>
                {c}
              </motion.span>
            ))}
          </div>
          {/* riflesso di luce che attraversa la scritta */}
          <motion.div className="absolute inset-y-0 w-1/3 pointer-events-none"
            style={{ background: 'linear-gradient(105deg, transparent, rgb(var(--accent) / 0.55), transparent)', mixBlendMode: 'overlay' }}
            initial={{ x: '-150%' }} animate={{ x: '450%' }} transition={{ delay: 2.4, duration: 1.1, ease: 'easeInOut' }} />
        </div>

        {/* 420 che sale come un contatore */}
        <motion.div className="mt-2 text-4xl sm:text-5xl font-semibold tabular-nums text-accent tracking-[0.35em] pl-[0.35em]"
          initial={{ opacity: 0, scale: 0.6, filter: 'blur(10px)' }} animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
          transition={{ delay: 1.45, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}>
          {String(n).padStart(3, '0')}
        </motion.div>

        <motion.div className="mt-6 h-px w-56 origin-center"
          style={{ background: 'linear-gradient(90deg, transparent, rgb(var(--accent)), transparent)' }}
          initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 2.9, duration: 0.9, ease: 'easeInOut' }} />

        <motion.p className="mt-4 text-[10px] uppercase text-muted"
          initial={{ opacity: 0, letterSpacing: '0.9em' }} animate={{ opacity: 1, letterSpacing: '0.38em' }}
          transition={{ delay: 3.1, duration: 1 }}>
          {subtitle}
        </motion.p>
      </div>

      {/* barra di avanzamento */}
      <div className="absolute bottom-10 w-44 h-[3px] rounded-full overflow-hidden bg-ink/10">
        <motion.div className="h-full rounded-full" style={{ background: 'linear-gradient(90deg, rgb(var(--accent) / 0.4), rgb(var(--accent)))' }}
          initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: total / 1000 - 0.3, ease: 'easeInOut' }} />
      </div>
    </motion.div>
  );
}
