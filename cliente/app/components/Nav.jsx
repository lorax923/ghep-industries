'use client';
import { motion } from 'framer-motion';

// Barra in alto su computer, "dock" fluttuante in basso su telefono
export default function Nav({ brand, tabs, active, onChange, hideDock }) {
  return (
    <>
      <header className="sticky top-0 z-40 glass-card !rounded-none !border-x-0 !border-t-0 px-5 py-3.5 flex items-center justify-between">
        <button onClick={() => onChange(tabs[0].id)} className="flex items-center gap-2.5 group">
          <motion.span whileHover={{ rotate: 90 }} transition={{ type: 'spring', stiffness: 200 }}
            className="w-8 h-8 rounded-xl bg-accent text-onaccent flex items-center justify-center text-[11px] font-bold">G</motion.span>
          <span className="text-lg font-light tracking-[0.25em]">{brand[0]} <span className="text-accent font-medium">{brand[1]}</span></span>
        </button>

        <nav className="hidden md:flex items-center gap-1 relative">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => onChange(t.id)}
              className={`relative px-4 py-2 rounded-xl text-xs font-medium tracking-wider flex items-center gap-2 transition-colors ${active === t.id ? 'text-onaccent' : 'text-muted hover:text-ink'}`}>
              {active === t.id && (
                <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-xl bg-accent shadow-lg shadow-accent/30"
                  transition={{ type: 'spring', stiffness: 400, damping: 32 }} />
              )}
              <t.icon className="relative w-4 h-4" />
              <span className="relative">{t.label}</span>
              {t.badge > 0 && <span className="relative min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] flex items-center justify-center">{t.badge}</span>}
            </button>
          ))}
        </nav>
      </header>

      <motion.nav
        className="md:hidden fixed bottom-4 inset-x-0 z-40 flex justify-center px-4 pointer-events-none"
        initial={false}
        animate={{ y: hideDock ? 120 : 0, opacity: hideDock ? 0 : 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      >
        <div className="glass-card pointer-events-auto rounded-full p-1.5 flex gap-1 shadow-2xl">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => onChange(t.id)}
              className={`relative px-5 py-2.5 rounded-full flex flex-col items-center gap-0.5 min-w-[78px] transition-colors ${active === t.id ? 'text-onaccent' : 'text-muted'}`}>
              {active === t.id && (
                <motion.span layoutId="dock-pill" className="absolute inset-0 rounded-full bg-accent shadow-lg shadow-accent/30"
                  transition={{ type: 'spring', stiffness: 400, damping: 32 }} />
              )}
              <span className="relative"><t.icon className="w-5 h-5" />
                {t.badge > 0 && <motion.span key={t.badge} initial={{ scale: 2 }} animate={{ scale: 1 }}
                  className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[9px] flex items-center justify-center">{t.badge}</motion.span>}
              </span>
              <span className="relative text-[10px] font-medium tracking-wide">{t.short || t.label}</span>
            </button>
          ))}
        </div>
      </motion.nav>
    </>
  );
}
