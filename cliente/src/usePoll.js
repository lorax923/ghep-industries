import { useEffect, useRef } from "react";

// Esegue fn ogni `ms` millisecondi (più lento quando la scheda è in background)
// e subito quando si torna sulla scheda. Mai due richieste sovrapposte.
export default function usePoll(fn, ms, hiddenMs = 20000) {
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => {
    let timer;
    let stop = false;
    let running = false;
    const tick = async () => {
      if (running) return;
      running = true;
      try { await ref.current(); } catch (e) { /* ignora */ }
      running = false;
      if (!stop) timer = setTimeout(tick, document.hidden ? hiddenMs : ms);
    };
    const onVis = () => { if (!document.hidden) { clearTimeout(timer); tick(); } };
    tick();
    document.addEventListener("visibilitychange", onVis);
    return () => { stop = true; clearTimeout(timer); document.removeEventListener("visibilitychange", onVis); };
  }, [ms, hiddenMs]);
}
