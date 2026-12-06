'use client';
import { useState, useEffect } from 'react';
import { Sun, Moon, Palette, Share2, Check, Smartphone, Chrome, Compass, Download, PlusSquare, Link2 } from 'lucide-react';
import { PALETTES } from './palettes';

export default function SettingsSection({
  darkMode,
  toggleTheme,
  activePalette,
  onSelectPalette,
  isManager = false,
  defaultClientUrl = 'https://cliente-xi-three.vercel.app'
}) {
  const [copied, setCopied] = useState(false);
  const [platform, setPlatform] = useState('other');
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [shareLink, setShareLink] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      // Se siamo nel gestore, imposta il link della piattaforma clienti!
      if (isManager) {
        const savedClientUrl = localStorage.getItem('ghep_client_share_url') || defaultClientUrl;
        setShareLink(savedClientUrl);
      } else {
        setShareLink(window.location.origin);
      }

      const ua = navigator.userAgent.toLowerCase();
      if (/iphone|ipad|ipod/.test(ua)) setPlatform('ios');
      else if (/android/.test(ua)) setPlatform('android');

      const handler = (e) => {
        e.preventDefault();
        setDeferredPrompt(e);
      };
      window.addEventListener('beforeinstallprompt', handler);
      return () => window.removeEventListener('beforeinstallprompt', handler);
    }
  }, [isManager, defaultClientUrl]);

  const handleClientUrlChange = (val) => {
    setShareLink(val);
    if (isManager && typeof window !== 'undefined') {
      localStorage.setItem('ghep_client_share_url', val);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'GHEP 420',
          text: 'Accedi alla piattaforma clienti GHEP 420',
          url: shareLink,
        });
        return;
      } catch (err) {}
    }
    navigator.clipboard.writeText(shareLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleAndroidInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      setDeferredPrompt(null);
    } else if (typeof window !== 'undefined') {
      // Collegamento diretto al menu/intent di Chrome su Android per installazione
      const currentUrl = window.location.href;
      window.open(`intent://${currentUrl.replace(/^https?:\/\//, '')}#Intent;scheme=https;package=com.android.chrome;end`, '_blank');
      setTimeout(() => {
        alert("In Chrome tocca i 3 puntini (⋮) in alto a destra e scegli 'Installa app' o 'Aggiungi a schermata Home' per metterla sullo sfondo.");
      }, 400);
    }
  };

  const handleSafariAddToHome = () => {
    alert("Su iPhone (Safari): tocca l'icona Condividi (il quadrato con la freccia verso l'alto nella barra in basso) e seleziona 'Aggiungi alla schermata Home'.");
  };

  return (
    <div className="space-y-6 animate-fade-slide">
      <div>
        <h1 className="text-3xl font-light tracking-wide">Impostazioni</h1>
        <p className="text-xs text-[#888] mt-1">Personalizza tema, colori, condivisione e installazione rapida.</p>
      </div>

      {/* 1. Modalità Chiara o Scura */}
      <div className="glass-panel p-6 rounded-2xl flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}>
            {darkMode ? <Moon className="w-6 h-6" /> : <Sun className="w-6 h-6" />}
          </div>
          <div>
            <h3 className="font-medium text-sm">Modalità Schermo</h3>
            <p className="text-xs text-[#888]">{darkMode ? 'Modalità Scura attiva' : 'Modalità Chiara attiva'}</p>
          </div>
        </div>
        <button
          onClick={toggleTheme}
          className="btn-accent px-5 py-2.5 rounded-xl font-semibold text-xs tracking-wider uppercase"
        >
          {darkMode ? 'Passa a Chiara' : 'Passa a Scura'}
        </button>
      </div>

      {/* 2. Scelta Palette di Colori */}
      <div className="glass-panel p-6 rounded-2xl space-y-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}>
            <Palette className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-medium text-sm">Palette Colori</h3>
            <p className="text-xs text-[#888]">Scegli il colore principale dell&apos;interfaccia</p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 pt-1">
          {PALETTES.map((pal) => {
            const isSelected = activePalette === pal.id;
            return (
              <button
                key={pal.id}
                onClick={() => onSelectPalette(pal.id)}
                className={`p-3 rounded-xl border text-left transition-all duration-300 flex flex-col gap-2 ${isSelected ? 'scale-[1.03] bg-white/10' : 'bg-black/20 border-white/10 hover:border-white/25'}`}
                style={isSelected ? { borderColor: pal.hex, boxShadow: `0 6px 20px -4px ${pal.glow}` } : {}}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="w-5 h-5 rounded-full shadow-inner" style={{ backgroundColor: pal.hex }} />
                  {isSelected && <Check className="w-4 h-4" style={{ color: pal.hex }} />}
                </div>
                <span className="text-[11px] font-medium leading-tight">{pal.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Link per Condividere la Piattaforma (nel Gestore è il link per la piattaforma Clienti) */}
      <div className="glass-panel p-6 rounded-2xl space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}>
              <Share2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-medium text-sm">
                {isManager ? 'Condividi Link Piattaforma Clienti' : 'Condividi Piattaforma'}
              </h3>
              <p className="text-xs text-[#888]">
                {isManager ? 'Invia questo link ai clienti per farli accedere e ordinare' : 'Invita o condividi il link di accesso rapido'}
              </p>
            </div>
          </div>

          <button
            onClick={handleShare}
            className="btn-accent px-5 py-2.5 rounded-xl font-semibold text-xs tracking-wider flex items-center gap-2 shrink-0"
          >
            {copied ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
            <span>{copied ? 'COPIATO!' : 'CONDIVIDI'}</span>
          </button>
        </div>

        <div className="flex items-center gap-2 bg-black/25 border border-white/10 rounded-xl px-3.5 py-2.5">
          <Link2 className="w-4 h-4 shrink-0" style={{ color: 'var(--accent)' }} />
          <input
            type="text"
            value={shareLink}
            readOnly={!isManager}
            onChange={(e) => handleClientUrlChange(e.target.value)}
            className="bg-transparent text-xs w-full outline-none text-[#ccc]"
          />
        </div>
      </div>

      {/* 4. Installazione App nella Home (Android Chrome / iPhone Safari) */}
      <div className="glass-panel p-6 rounded-2xl space-y-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}>
            <Smartphone className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-medium text-sm">Metti l&apos;App nella Home</h3>
            <p className="text-xs text-[#888]">Installa come applicazione sullo sfondo del telefono</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
          {/* Tasto Android / Chrome */}
          <div className={`p-4 rounded-xl border transition-all space-y-3 ${platform === 'android' ? 'bg-white/10' : 'bg-black/20 border-white/10'}`} style={platform === 'android' ? { borderColor: 'var(--accent)' } : {}}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold flex items-center gap-2" style={{ color: 'var(--accent)' }}>
                <Chrome className="w-4 h-4" /> Android (Chrome)
              </span>
              {platform === 'android' && <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400">Rilevato</span>}
            </div>
            <p className="text-[11px] text-[#aaa] leading-relaxed">
              Collegato a Chrome per installare l&apos;app e metterla direttamente nella schermata Home sullo sfondo.
            </p>
            <button
              onClick={handleAndroidInstall}
              className="btn-accent w-full py-2.5 rounded-xl font-semibold text-xs flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>INSTALLA CON CHROME</span>
            </button>
          </div>

          {/* Tasto Safari / iPhone */}
          <div className={`p-4 rounded-xl border transition-all space-y-3 ${platform === 'ios' ? 'bg-white/10' : 'bg-black/20 border-white/10'}`} style={platform === 'ios' ? { borderColor: 'var(--accent)' } : {}}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold flex items-center gap-2" style={{ color: 'var(--accent)' }}>
                <Compass className="w-4 h-4" /> iPhone (Safari)
              </span>
              {platform === 'ios' && <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400">Rilevato</span>}
            </div>
            <p className="text-[11px] text-[#aaa] leading-relaxed">
              Collegato a Safari per aggiungere l&apos;applicazione sulla schermata Home del tuo iPhone.
            </p>
            <button
              onClick={handleSafariAddToHome}
              className="btn-accent w-full py-2.5 rounded-xl font-semibold text-xs flex items-center justify-center gap-2"
            >
              <PlusSquare className="w-4 h-4" />
              <span>AGGIUNGI A HOME (SAFARI)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
