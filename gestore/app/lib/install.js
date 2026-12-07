import { useCallback, useEffect, useRef, useState } from 'react';

// Rileva il dispositivo e tiene l'evento di installazione di Chrome (Android)
export function useInstall() {
  const [st, setSt] = useState({ platform: 'desktop', standalone: false, canPrompt: false, isSafari: false });
  const ev = useRef(null);

  useEffect(() => {
    const ua = navigator.userAgent;
    const ios = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const android = /android/i.test(ua);
    const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
    const safari = ios && /safari/i.test(ua) && !/crios|fxios|edgios|opios/i.test(ua);
    setSt((s) => ({ ...s, platform: ios ? 'ios' : android ? 'android' : 'desktop', standalone, isSafari: safari }));

    const onPrompt = (e) => { e.preventDefault(); ev.current = e; setSt((s) => ({ ...s, canPrompt: true })); };
    const onInstalled = () => { ev.current = null; setSt((s) => ({ ...s, standalone: true, canPrompt: false })); };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);

    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const prompt = useCallback(async () => {
    if (!ev.current) return 'non-disponibile';
    ev.current.prompt();
    const c = await ev.current.userChoice;
    ev.current = null;
    setSt((s) => ({ ...s, canPrompt: false }));
    return c.outcome;
  }, []);

  return { ...st, prompt };
}
