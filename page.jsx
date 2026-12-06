'use client';

import React, { useState, useEffect } from 'react';
import {
  Sparkles, ShieldCheck, Moon, Sun, Palette, Share2, Link2,
  Smartphone, Chrome, Compass, Download, PlusSquare, ShoppingBag,
  PlusCircle, MessageSquare, ArrowLeft, Send, PackageCheck,
  Edit3, Trash2, Plus, Check
} from 'lucide-react';

const PALETTES = [
  { id: 'gold', name: 'Oro Imperiale', hex: '#C5A059', soft: 'rgba(197, 160, 89, 0.15)', border: 'rgba(197, 160, 89, 0.35)', glow: 'rgba(197, 160, 89, 0.3)' },
  { id: 'emerald', name: 'Smeraldo Reale', hex: '#10B981', soft: 'rgba(16, 185, 129, 0.15)', border: 'rgba(16, 185, 129, 0.35)', glow: 'rgba(16, 185, 129, 0.3)' },
  { id: 'sapphire', name: 'Blu Zaffiro', hex: '#3B82F6', soft: 'rgba(59, 130, 246, 0.15)', border: 'rgba(59, 130, 246, 0.35)', glow: 'rgba(59, 130, 246, 0.3)' },
  { id: 'amethyst', name: 'Viola Ametista', hex: '#A855F7', soft: 'rgba(168, 85, 247, 0.15)', border: 'rgba(168, 85, 247, 0.35)', glow: 'rgba(168, 85, 247, 0.3)' },
  { id: 'ruby', name: 'Rosso Rubino', hex: '#F43F5E', soft: 'rgba(244, 63, 94, 0.15)', border: 'rgba(244, 63, 94, 0.35)', glow: 'rgba(244, 63, 94, 0.3)' },
];

function applyPalette(paletteId) {
  const p = PALETTES.find((item) => item.id === paletteId) || PALETTES[0];
  if (typeof document !== 'undefined') {
    document.documentElement.style.setProperty('--accent', p.hex);
    document.documentElement.style.setProperty('--accent-soft', p.soft);
    document.documentElement.style.setProperty('--accent-border', p.border);
    document.documentElement.style.setProperty('--accent-glow', p.glow);
  }
  return p;
}

function SplashScreen({ subtitle = "LUXURY PLATFORM" }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => (prev >= 100 ? 100 : prev + 4));
    }, 80);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-[#060608] flex flex-col items-center justify-center overflow-hidden select-none">
      <div className="absolute w-[520px] h-[520px] rounded-full blur-[110px] opacity-25 animate-pulse" style={{ backgroundColor: 'var(--accent)' }} />
      <div className="absolute inset-0 pointer-events-none">
        <span className="absolute top-1/4 left-1/4 w-1.5 h-1.5 rounded-full bg-white/40 animate-[particleFloat_4s_infinite]" />
        <span className="absolute top-1/3 right-1/4 w-2 h-2 rounded-full animate-[particleFloat_5s_infinite]" style={{ backgroundColor: 'var(--accent)' }} />
        <span className="absolute bottom-1/3 left-1/3 w-1.5 h-1.5 rounded-full animate-[particleFloat_3.5s_infinite]" style={{ backgroundColor: 'var(--accent)' }} />
        <span className="absolute bottom-1/4 right-1/3 w-1 h-1 rounded-full bg-white/50 animate-[particleFloat_4.5s_infinite]" />
      </div>

      <div className="relative flex items-center justify-center w-48 h-48">
        <div className="absolute inset-0 rounded-full border animate-ring-expand" style={{ borderColor: 'var(--accent-border)' }} />
        <div className="absolute inset-2 rounded-full border border-dashed animate-orbit" style={{ borderColor: 'var(--accent)' }} />
        <div className="absolute inset-6 rounded-full border border-dotted animate-orbit-rev opacity-75" style={{ borderColor: 'var(--accent)' }} />
        <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-white/10 to-black/90 border flex items-center justify-center shadow-2xl animate-float-slow relative overflow-hidden" style={{ borderColor: 'var(--accent)', boxShadow: '0 0 40px var(--accent-glow)' }}>
          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent animate-[shimmerBeam_2s_infinite]" />
          <Sparkles className="w-10 h-10" style={{ color: 'var(--accent)' }} />
        </div>
      </div>

      <div className="mt-9 text-center z-10 animate-fade-slide">
        <h1 className="text-4xl font-extralight tracking-[0.45em] text-white">
          GHEP <span className="font-semibold" style={{ color: 'var(--accent)' }}>420</span>
        </h1>
        <p className="text-[10px] tracking-[0.38em] text-[#999] uppercase mt-3 flex items-center justify-center gap-2">
          <ShieldCheck className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
          <span>{subtitle}</span>
        </p>
      </div>

      <div className="mt-8 w-56 flex flex-col items-center gap-2 z-10">
        <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden relative">
          <div className="h-full rounded-full transition-all duration-150 ease-out" style={{ width: `${progress}%`, backgroundColor: 'var(--accent)' }} />
        </div>
        <span className="text-[10px] font-mono tracking-widest text-[#777]">{progress}%</span>
      </div>
    </div>
  );
}

function SettingsSection({ darkMode, toggleTheme, activePalette, onSelectPalette, isManager = false, defaultClientUrl = 'https://cliente-xi-three.vercel.app' }) {
  const [copied, setCopied] = useState(false);
  const [platform, setPlatform] = useState('other');
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [shareLink, setShareLink] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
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
        <button onClick={toggleTheme} className="btn-accent px-5 py-2.5 rounded-xl font-semibold text-xs tracking-wider uppercase">
          {darkMode ? 'Passa a Chiara' : 'Passa a Scura'}
        </button>
      </div>

      <div className="glass-panel p-6 rounded-2xl space-y-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}>
            <Palette className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-medium text-sm">Palette Colori</h3>
            <p className="text-xs text-[#888]">Scegli il colore principale dell'interfaccia</p>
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

      <div className="glass-panel p-6 rounded-2xl space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}>
              <Share2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-medium text-sm">{isManager ? 'Condividi Link Piattaforma Clienti' : 'Condividi Piattaforma'}</h3>
              <p className="text-xs text-[#888]">{isManager ? 'Invia questo link ai clienti per farli accedere e ordinare' : 'Invita o condividi il link di accesso rapido'}</p>
            </div>
          </div>

          <button onClick={handleShare} className="btn-accent px-5 py-2.5 rounded-xl font-semibold text-xs tracking-wider flex items-center gap-2 shrink-0">
            {copied ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
            <span>{copied ? 'COPIATO!' : 'CONDIVIDI'}</span>
          </button>
        </div>

        <div className="flex items-center gap-2 bg-black/25 border border-white/10 rounded-xl px-3.5 py-2.5">
          <Link2 className="w-4 h-4 shrink-0" style={{ color: 'var(--accent)' }} />
          <input type="text" value={shareLink} readOnly={!isManager} onChange={(e) => handleClientUrlChange(e.target.value)} className="bg-transparent text-xs w-full outline-none text-[#ccc]" />
        </div>
      </div>

      <div className="glass-panel p-6 rounded-2xl space-y-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}>
            <Smartphone className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-medium text-sm">Metti l'App nella Home</h3>
            <p className="text-xs text-[#888]">Installa come applicazione sullo sfondo del telefono</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
          <div className={`p-4 rounded-xl border transition-all space-y-3 ${platform === 'android' ? 'bg-white/10' : 'bg-black/20 border-white/10'}`} style={platform === 'android' ? { borderColor: 'var(--accent)' } : {}}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold flex items-center gap-2" style={{ color: 'var(--accent)' }}>
                <Chrome className="w-4 h-4" /> Android (Chrome)
              </span>
              {platform === 'android' && <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400">Rilevato</span>}
            </div>
            <p className="text-[11px] text-[#aaa] leading-relaxed">Collegato a Chrome per installare l'app e metterla direttamente nella schermata Home sullo sfondo.</p>
            <button onClick={handleAndroidInstall} className="btn-accent w-full py-2.5 rounded-xl font-semibold text-xs flex items-center justify-center gap-2">
              <Download className="w-4 h-4" />
              <span>INSTALLA CON CHROME</span>
            </button>
          </div>

          <div className={`p-4 rounded-xl border transition-all space-y-3 ${platform === 'ios' ? 'bg-white/10' : 'bg-black/20 border-white/10'}`} style={platform === 'ios' ? { borderColor: 'var(--accent)' } : {}}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold flex items-center gap-2" style={{ color: 'var(--accent)' }}>
                <Compass className="w-4 h-4" /> iPhone (Safari)
              </span>
              {platform === 'ios' && <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400">Rilevato</span>}
            </div>
            <p className="text-[11px] text-[#aaa] leading-relaxed">Collegato a Safari per aggiungere l'applicazione sulla schermata Home del tuo iPhone.</p>
            <button onClick={handleSafariAddToHome} className="btn-accent w-full py-2.5 rounded-xl font-semibold text-xs flex items-center justify-center gap-2">
              <PlusSquare className="w-4 h-4" />
              <span>AGGIUNGI A HOME (SAFARI)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function GestoreApp() {
  const [splash, setSplash] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [activePalette, setActivePalette] = useState('gold');
  const [activeTab, setActiveTab] = useState('orders'); // 'orders' | 'products' | 'settings'
  const [activeOrder, setActiveOrder] = useState(null);
  const [messages, setMessages] = useState([
    { sender: 'cliente', text: 'Ciao, ho appena inviato l\'ordine GH-002!', time: '12:24' }
  ]);
  const [newMsg, setNewMsg] = useState('');

  const [products, setProducts] = useState([
    { id: '1', name: 'Purple', price: '€ 20', image: 'https://images.unsplash.com/photo-1527661591475-527312dd65f5?auto=format&fit=crop&w=400&q=80' },
    { id: '2', name: 'Piatella', price: '€ 20', image: 'https://images.unsplash.com/photo-1603565816030-6b384e95d510?auto=format&fit=crop&w=400&q=80' }
  ]);
  const [newProdName, setNewProdName] = useState('');
  const [newProdPrice, setNewProdPrice] = useState('');
  const [newProdImage, setNewProdImage] = useState('');

  const presetReplies = [
    "sono occupato",
    "vieni a melas",
    "sto arrivando a melas",
    "vieni sotto casa",
    "sto uscendo di casa",
    "sono offline"
  ];

  useEffect(() => {
    const t = setTimeout(() => setSplash(false), 2400);
    const savedTheme = localStorage.getItem('ghep_dist_theme');
    if (savedTheme === 'light') {
      setDarkMode(false);
      document.documentElement.classList.add('light');
    }
    const savedPal = localStorage.getItem('ghep_dist_palette') || 'gold';
    setActivePalette(savedPal);
    applyPalette(savedPal);

    fetch('/api/store?type=products')
      .then(res => res.json())
      .then(data => {
        if (data.products) setProducts(data.products);
      })
      .catch(() => {});

    return () => clearTimeout(t);
  }, []);

  const toggleTheme = () => {
    const next = !darkMode;
    setDarkMode(next);
    if (next) {
      document.documentElement.classList.remove('light');
      localStorage.setItem('ghep_dist_theme', 'dark');
    } else {
      document.documentElement.classList.add('light');
      localStorage.setItem('ghep_dist_theme', 'light');
    }
  };

  const handleSelectPalette = (palId) => {
    setActivePalette(palId);
    applyPalette(palId);
    localStorage.setItem('ghep_dist_palette', palId);
  };

  const addProduct = async (e) => {
    e.preventDefault();
    if (!newProdName.trim() || !newProdPrice.trim()) return;
    const defaultImg = 'https://images.unsplash.com/photo-1527661591475-527312dd65f5?auto=format&fit=crop&w=400&q=80';
    const updated = [...products, {
      id: Date.now().toString(),
      name: newProdName.trim(),
      price: newProdPrice.trim(),
      image: newProdImage.trim() || defaultImg
    }];
    setProducts(updated);
    setNewProdName('');
    setNewProdPrice('');
    setNewProdImage('');
    try {
      await fetch('/api/store', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'products', products: updated })
      });
    } catch (err) {}
  };

  const removeProduct = async (id) => {
    const updated = products.filter(p => p.id !== id);
    setProducts(updated);
    try {
      await fetch('/api/store', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'products', products: updated })
      });
    } catch (err) {}
  };

  const sendReply = async (text) => {
    if (!text.trim()) return;
    const msgObj = {
      sender: 'distributore',
      text: text.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages([...messages, msgObj]);
    try {
      await fetch('/api/store', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'message', orderId: activeOrder.id, message: msgObj })
      });
    } catch (err) {}
  };

  const incomingOrders = [
    { id: 'GH-002', client: 'lollo', time: '12:24', items: '5 × Purple (€ 20)' },
    { id: 'GH-001', client: 'lollo', time: '12:14', items: '1 × Piatella (€ 20)' }
  ];

  if (splash) return <SplashScreen subtitle="PANNELLO DISTRIBUTORE" />;

  return (
    <div className="min-h-screen transition-colors duration-500 pb-14">
      <header className="sticky top-0 z-40 glass-panel border-b px-5 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5 cursor-pointer group" onClick={() => { setActiveTab('orders'); setActiveOrder(null); }}>
          <Sparkles className="w-5 h-5 transition-transform duration-500 group-hover:rotate-45" style={{ color: 'var(--accent)' }} />
          <span className="text-lg font-light tracking-[0.25em]">
            GHEP <span className="font-semibold" style={{ color: 'var(--accent)' }}>420</span>
          </span>
        </div>

        <nav className="flex items-center gap-2">
          <button
            onClick={() => { setActiveTab('orders'); setActiveOrder(null); }}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium tracking-wider transition-all flex items-center gap-2 ${activeTab === 'orders' ? 'btn-accent font-semibold' : 'text-[#999] hover:text-white'}`}
          >
            <PackageCheck className="w-4 h-4" />
            <span className="hidden sm:inline">Ordini</span>
          </button>

          <button
            onClick={() => { setActiveTab('products'); setActiveOrder(null); }}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium tracking-wider transition-all flex items-center gap-2 ${activeTab === 'products' ? 'btn-accent font-semibold' : 'text-[#999] hover:text-white'}`}
          >
            <Edit3 className="w-4 h-4" />
            <span className="hidden sm:inline">Modifica Prodotti</span>
          </button>

          <button
            onClick={() => { setActiveTab('settings'); setActiveOrder(null); }}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium tracking-wider transition-all flex items-center gap-2 ${activeTab === 'settings' ? 'btn-accent font-semibold' : 'text-[#999] hover:text-white'}`}
          >
            <Settings className="w-4 h-4" />
            <span className="hidden sm:inline">Impostazioni</span>
          </button>
        </nav>
      </header>

      <main className="max-w-3xl mx-auto p-5 md:p-8">
        {activeTab === 'orders' && !activeOrder && (
          <div className="space-y-6 animate-fade-slide">
            <div>
              <h1 className="text-3xl font-light tracking-wide">Ordini Ricevuti</h1>
              <p className="text-xs text-[#888] mt-1">Apri la chat per rispondere rapidamente al cliente.</p>
            </div>

            <div className="space-y-4">
              {incomingOrders.map((ord, idx) => (
                <div
                  key={ord.id}
                  style={{ animationDelay: `${idx * 80}ms` }}
                  className="glass-panel p-6 rounded-2xl animate-fade-slide hover:-translate-y-0.5 transition-all"
                >
                  <div className="flex justify-between items-center mb-3">
                    <div>
                      <h2 className="text-xl font-normal">
                        {ord.id} — <span style={{ color: 'var(--accent)' }}>{ord.client}</span>
                      </h2>
                      <p className="text-xs text-[#888]">Ricevuto alle {ord.time}</p>
                    </div>
                    <PackageCheck className="w-5 h-5" style={{ color: 'var(--accent)' }} />
                  </div>

                  <div className="py-3.5 border-t border-b border-white/10 text-sm">
                    {ord.items}
                  </div>

                  <div className="mt-4 flex justify-end">
                    <button
                      onClick={() => setActiveOrder(ord)}
                      className="btn-accent px-5 py-2.5 rounded-xl font-semibold text-xs tracking-wider flex items-center gap-2"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>RISPONDI IN CHAT</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'products' && (
          <div className="space-y-6 animate-fade-slide">
            <div>
              <h1 className="text-3xl font-light tracking-wide">Gestione Prodotti</h1>
              <p className="text-xs text-[#888] mt-1">Aggiungi o rimuovi i prodotti con foto e prezzo dal listino.</p>
            </div>

            <div className="glass-panel p-6 rounded-2xl space-y-4">
              <form onSubmit={addProduct} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <input
                  type="text"
                  value={newProdName}
                  onChange={(e) => setNewProdName(e.target.value)}
                  placeholder="Nome (es. Purple)..."
                  className="px-4 py-3 rounded-xl bg-black/25 border border-white/15 text-xs outline-none"
                />
                <input
                  type="text"
                  value={newProdPrice}
                  onChange={(e) => setNewProdPrice(e.target.value)}
                  placeholder="Prezzo (es. € 20)..."
                  className="px-4 py-3 rounded-xl bg-black/25 border border-white/15 text-xs outline-none"
                />
                <input
                  type="text"
                  value={newProdImage}
                  onChange={(e) => setNewProdImage(e.target.value)}
                  placeholder="URL Immagine (opzionale)..."
                  className="px-4 py-3 rounded-xl bg-black/25 border border-white/15 text-xs outline-none"
                />
                <button type="submit" className="btn-accent py-3 rounded-xl font-semibold text-xs flex items-center justify-center gap-2">
                  <Plus className="w-4 h-4" />
                  <span>AGGIUNGI</span>
                </button>
              </form>

              <div className="space-y-3 pt-2">
                {products.map((p) => (
                  <div key={p.id} className="flex items-center justify-between p-3.5 rounded-xl bg-black/20 border border-white/10 text-xs">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg overflow-hidden bg-black/40 border border-white/10 shrink-0">
                        <img src={p.image || 'https://images.unsplash.com/photo-1527661591475-527312dd65f5?auto=format&fit=crop&w=400&q=80'} alt={p.name} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <span className="font-medium">{p.name}</span>
                        <span className="block text-[#888]">{p.price}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => removeProduct(p.id)}
                      className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'orders' && activeOrder && (
          <div className="glass-panel rounded-2xl overflow-hidden flex flex-col h-[78vh] animate-fade-slide">
            <div className="p-4 border-b border-white/10 flex items-center gap-3">
              <button onClick={() => setActiveOrder(null)} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 transition-all">
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div>
                <h3 className="text-sm font-medium">Chat con {activeOrder.client} ({activeOrder.id})</h3>
                <p className="text-[11px]" style={{ color: 'var(--accent)' }}>Messaggi rapidi (auto-eliminazione 24h)</p>
              </div>
            </div>

            <div className="flex-1 p-4 overflow-y-auto space-y-3">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.sender === 'distributore' ? 'justify-end' : 'justify-start'} animate-fade-slide`}>
                  <div
                    className={`max-w-[78%] p-3.5 rounded-2xl text-xs ${m.sender === 'distributore' ? 'text-black font-medium rounded-br-none' : 'bg-white/10 border border-white/15 rounded-bl-none'}`}
                    style={m.sender === 'distributore' ? { backgroundColor: 'var(--accent)' } : {}}
                  >
                    <p>{m.text}</p>
                    <span className="block text-[9px] opacity-60 mt-1 text-right">{m.time}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-3 bg-black/30 border-t border-white/10">
              <p className="text-[10px] uppercase tracking-wider text-[#888] mb-2 px-1">Risposte rapide:</p>
              <div className="flex flex-wrap gap-2">
                {presetReplies.map((reply, idx) => (
                  <button
                    key={idx}
                    onClick={() => sendReply(reply)}
                    className="px-3.5 py-2 rounded-xl border text-xs font-medium transition-all active:scale-95 hover:brightness-110"
                    style={{
                      backgroundColor: 'var(--accent-soft)',
                      borderColor: 'var(--accent-border)',
                      color: 'var(--accent)'
                    }}
                  >
                    {reply}
                  </button>
                ))}
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendReply(newMsg);
                setNewMsg('');
              }}
              className="p-4 border-t border-white/10 flex gap-2.5"
            >
              <input
                type="text"
                value={newMsg}
                onChange={(e) => setNewMsg(e.target.value)}
                placeholder="Scrivi risposta personalizzata..."
                className="flex-1 px-4 py-3 rounded-xl bg-black/25 border border-white/15 text-xs outline-none"
              />
              <button type="submit" className="btn-accent p-3 rounded-xl">
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {activeTab === 'settings' && (
          <SettingsSection
            darkMode={darkMode}
            toggleTheme={toggleTheme}
            activePalette={activePalette}
            onSelectPalette={handleSelectPalette}
            isManager={true}
            defaultClientUrl="https://cliente-xi-three.vercel.app"
          />
        )}
      </main>
    </div>
  );
}
