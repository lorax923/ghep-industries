'use client';
import { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

// Particelle fisse (niente numeri casuali: evita differenze tra server e browser)
const PARTICLES = Array.from({ length: 26 }, (_, i) => ({
  x: (i * 37 + 11) % 100,
  size: 2 + ((i * 7) % 4),
  dur: 5 + ((i * 13) % 7),
  delay: ((i * 29) % 40) / 10,
}));

export default function Splash({ subtitle = 'AREA RISERVATA', onDone }) {
  const reduce = useReducedMotion();
  const cb = useRef(onDone);
  cb.current = onDone;
  const total = reduce ? 900 : 4300;

  useEffect(() => {
    const t = setTimeout(() => cb.current(), total);
    return () => clearTimeout(t);
  }, [total, reduce]);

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
        {/* logo: entra sfocato, si illumina e resta sospeso */}
        <div className="relative w-64 h-64 sm:w-72 sm:h-72">
          <motion.div
            className="absolute inset-[12%] rounded-full blur-3xl"
            style={{ background: 'rgb(var(--accent) / 0.35)' }}
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: [0, 0.9, 0.55], scale: [0.4, 1.2, 1] }}
            transition={{ delay: 0.3, duration: 2.2 }}
          />
          <motion.div className="absolute inset-0"
            initial={{ opacity: 0, scale: 0.55, rotate: -8, filter: 'blur(18px)' }}
            animate={{ opacity: 1, scale: 1, rotate: 0, filter: 'blur(0px)' }}
            transition={{ delay: 0.5, duration: 1.3, ease: [0.16, 1, 0.3, 1] }}>
            <motion.div className="relative w-full h-full"
              animate={reduce ? {} : { y: [0, -8, 0] }} transition={{ delay: 1.8, duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}>
              <img src="/logo.png" alt="GHEP 420" className="w-full h-full object-contain drop-shadow-2xl" draggable={false} />
              {/* riflesso di luce che attraversa il logo (solo sulla sagoma del logo) */}
              <div className="absolute inset-0 overflow-hidden pointer-events-none"
                style={{ WebkitMaskImage: 'url(/logo.png)', maskImage: 'url(/logo.png)', WebkitMaskSize: 'contain', maskSize: 'contain', WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat', WebkitMaskPosition: 'center', maskPosition: 'center' }}>
                <motion.div className="absolute inset-y-0 w-1/3"
                  style={{ background: 'linear-gradient(105deg, transparent, rgba(255,255,255,0.65), transparent)' }}
                  initial={{ x: '-150%' }} animate={{ x: '400%' }} transition={{ delay: 2.1, duration: 1.2, ease: 'easeInOut' }} />
              </div>
            </motion.div>
          </motion.div>
          <motion.div className="absolute inset-[8%] rounded-full border"
            style={{ borderColor: 'rgb(var(--accent) / 0.6)' }}
            initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: [0.8, 1.6], opacity: [0.8, 0] }}
            transition={{ delay: 3.0, duration: 1.1, ease: 'easeOut' }} />
        </div>

        <motion.div className="mt-4 h-px w-56 origin-center"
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
