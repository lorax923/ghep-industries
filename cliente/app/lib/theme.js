import { useCallback, useEffect, useState } from 'react';
import { PALETTES } from './palettes';

const KM = 'ghep-mode';
const KP = 'ghep-palette';
const sysDark = () => window.matchMedia('(prefers-color-scheme: dark)').matches;
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function applyTheme(mode, palette) {
  const dark = mode === 'dark' || (mode === 'auto' && sysDark());
  const el = document.documentElement;
  el.dataset.theme = dark ? 'dark' : 'light';
  el.dataset.palette = palette;
  const p = PALETTES.find((x) => x.id === palette) || PALETTES[0];
  const m = document.querySelector('meta[name="theme-color"]');
  if (m) m.setAttribute('content', `rgb(${(dark ? p.dark : p.light).bg.replace(/ /g, ',')})`);
}

// Cambio di tema con effetto: il nuovo tema si apre a cerchio dal punto in cui tocchi
function conEffetto(fn, e, cerchio) {
  const vt = document.startViewTransition;
  if (!vt || reduced()) return fn();
  const html = document.documentElement;
  if (cerchio) html.classList.add('vt-circle');
  const x = e && e.clientX != null ? e.clientX : window.innerWidth / 2;
  const y = e && e.clientY != null ? e.clientY : window.innerHeight / 2;
  const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  const t = document.startViewTransition(fn);
  if (cerchio) {
    t.ready.then(() => html.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
      { duration: 700, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' }
    )).catch(() => {});
    t.finished.finally(() => html.classList.remove('vt-circle'));
  }
}

export function useTheme() {
  const [mode, setModeState] = useState('dark');
  const [palette, setPaletteState] = useState('oro');

  useEffect(() => {
    let m = 'dark';
    let p = 'oro';
    try { m = localStorage.getItem(KM) || 'dark'; p = localStorage.getItem(KP) || 'oro'; } catch (e) { /* ignora */ }
    if (!PALETTES.some((x) => x.id === p)) p = 'oro';
    setModeState(m);
    setPaletteState(p);
    applyTheme(m, p); // ri-applica sempre, anche se lo script iniziale non fosse partito
  }, []);

  useEffect(() => {
    if (mode !== 'auto') return undefined;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const f = () => applyTheme('auto', palette);
    mq.addEventListener('change', f);
    return () => mq.removeEventListener('change', f);
  }, [mode, palette]);

  const setMode = useCallback((next, e) => {
    conEffetto(() => applyTheme(next, palette), e, true);
    setModeState(next);
    try { localStorage.setItem(KM, next); } catch (err) { /* ignora */ }
  }, [palette]);

  const setPalette = useCallback((next) => {
    conEffetto(() => applyTheme(mode, next), null, false);
    setPaletteState(next);
    try { localStorage.setItem(KP, next); } catch (err) { /* ignora */ }
  }, [mode]);

  return { mode, palette, setMode, setPalette };
}
