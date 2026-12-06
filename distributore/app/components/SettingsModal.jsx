'use client';
import { useState, useEffect } from 'react';
import { X, Sun, Moon, Share2, Check, Smartphone, Compass, Chrome, PlusSquare, Download, Sparkles } from 'lucide-react';

export default function SettingsModal({ isOpen, onClose, darkMode, toggleTheme, appTitle = "GHEP 420" }) {
  const [copied, setCopied] = useState(false);
  const [platform, setPlatform] = useState('other'); // 'ios', 'android', 'other'
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [shareUrl, setShareUrl] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setShareUrl(window.location.origin);
      const ua = navigator.userAgent.toLowerCase();
      if (/iphone|ipad|ipod/.test(ua)) {
        setPlatform('ios');
      } else if (/android/.test(ua)) {
        setPlatform('android');
      }

      const handler = (e) => {
        e.preventDefault();
        setDeferredPrompt(e);
      };
      window.addEventListener('beforeinstallprompt', handler);
      return () => window.removeEventListener('beforeinstallprompt', handler);
    }
  }, []);

  if (!isOpen) return null;

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: appTitle,
          text: `Accedi a ${appTitle}`,
          url: shareUrl,
        });
        return;
      } catch (err) {}
    }
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleDirectInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      setDeferredPrompt(null);
    } else if (platform === 'android') {
      window.open(`googlechrome://navigate?url=${encodeURIComponent(shareUrl)}`, '_blank');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-up">
      <div className="w-full max-w-md rounded-3xl glass-card p-6 md:p-7 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#C5A059] to-transparent"></div>

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-[#C5A059]" />
            <h2 className="text-lg font-light tracking-widest uppercase text-white html-light:text-black">Impostazioni</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-[#999] hover:text-white transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          {/* 1. Modalità Notte / Giorno */}
          <div className="p-4 rounded-2xl bg-black/30 border border-[#C5A059]/20 flex items-center justify-between">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#C5A059]/15 flex items-center justify-center text-[#C5A059]">
                {darkMode ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
              </div>
              <div>
                <p className="text-sm font-medium">Aspetto Schermo</p>
                <p className="text-[11px] text-[#888]">{darkMode ? 'Modalità Notte attiva' : 'Modalità Giorno attiva'}</p>
              </div>
            </div>
            <button
              onClick={toggleTheme}
              className="px-4 py-2 rounded-xl bg-[#C5A059] text-black font-semibold text-xs tracking-wider hover:opacity-90 active:scale-95 transition-all shadow-lg shadow-[#C5A059]/20"
            >
              {darkMode ? 'GIORNO' : 'NOTTE'}
            </button>
          </div>

          {/* 2. Link per Condividere */}
          <div className="p-4 rounded-2xl bg-black/30 border border-[#C5A059]/20 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#C5A059]/15 flex items-center justify-center text-[#C5A059]">
                  <Share2 className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-medium">Condividi Link</p>
                  <p className="text-[11px] text-[#888] truncate max-w-[160px]">{shareUrl}</p>
                </div>
              </div>
              <button
                onClick={handleShare}
                className="px-4 py-2 rounded-xl border border-[#C5A059]/50 text-[#C5A059] hover:bg-[#C5A059] hover:text-black font-semibold text-xs tracking-wider transition-all flex items-center gap-1.5"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
                <span>{copied ? 'COPIATO' : 'CONDIVIDI'}</span>
              </button>
            </div>
          </div>

          {/* 3. Installa su Home (Chrome per Android / Safari per iPhone) */}
          <div className="p-4 rounded-2xl bg-black/30 border border-[#C5A059]/20 space-y-3">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#C5A059]/15 flex items-center justify-center text-[#C5A059]">
                <Smartphone className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-medium">Metti sulla Schermata Home</p>
                <p className="text-[11px] text-[#888]">
                  {platform === 'ios' ? 'Rilevato iPhone (Safari)' : platform === 'android' ? 'Rilevato Android (Chrome)' : 'Installa come App su Smartphone'}
                </p>
              </div>
            </div>

            {platform === 'ios' && (
              <div className="p-3.5 rounded-xl bg-[#C5A059]/10 border border-[#C5A059]/30 space-y-2 text-xs">
                <div className="flex items-center gap-2 text-[#C5A059] font-semibold">
                  <Compass className="w-4 h-4" />
                  <span>Collegamento rapido Safari (iPhone)</span>
                </div>
                <p className="text-[#ccc] leading-relaxed">
                  1. Apri questa pagina su <b>Safari</b>.<br/>
                  2. Tocca l&apos;icona <b>Condividi</b> in basso.<br/>
                  3. Seleziona <b>&ldquo;Aggiungi alla schermata Home&rdquo;</b> <PlusSquare className="w-3.5 h-3.5 inline text-[#C5A059]" />.
                </p>
              </div>
            )}

            {platform === 'android' && (
              <div className="p-3.5 rounded-xl bg-[#C5A059]/10 border border-[#C5A059]/30 space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[#C5A059] font-semibold">
                    <Chrome className="w-4 h-4" />
                    <span>Collegamento Chrome (Android)</span>
                  </div>
                  <button
                    onClick={handleDirectInstall}
                    className="px-3 py-1.5 rounded-lg bg-[#C5A059] text-black font-semibold text-[11px] flex items-center gap-1 shadow"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>INSTALLA ORA</span>
                  </button>
                </div>
                <p className="text-[#ccc] leading-relaxed">
                  Tocca <b>Installa ora</b> oppure apri il menu <b>⋮</b> di Chrome e seleziona <b>&ldquo;Aggiungi a schermata Home&rdquo;</b>.
                </p>
              </div>
            )}

            {platform === 'other' && (
              <div className="grid grid-cols-2 gap-2.5 pt-1 text-[11px]">
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <p className="text-[#C5A059] font-semibold flex items-center gap-1.5 mb-1"><Compass className="w-3.5 h-3.5"/> iPhone (Safari)</p>
                  <p className="text-[#aaa]">Condividi → <b>Aggiungi alla schermata Home</b></p>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <p className="text-[#C5A059] font-semibold flex items-center gap-1.5 mb-1"><Chrome className="w-3.5 h-3.5"/> Android (Chrome)</p>
                  <p className="text-[#aaa]">Menu ⋮ → <b>Installa app / Aggiungi a Home</b></p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
