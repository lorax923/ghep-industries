'use client';
import { useState, useEffect } from 'react';
import { Settings, MessageSquare, ArrowLeft, Send, Sparkles, ShoppingBag, Sun, Moon, Share2, Check, Smartphone, Compass, Chrome, Download, PlusSquare } from 'lucide-react';
import SplashScreen from '../components/SplashScreen';

export default function ClienteApp() {
  const [splash, setSplash] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [activeTab, setActiveTab] = useState('orders'); // 'orders' o 'settings'
  const [activeChatOrder, setActiveChatOrder] = useState(null);
  const [messages, setMessages] = useState([
    { sender: 'distributore', text: 'Ciao! Ordine ricevuto, ti aggiorno appena parto.', time: '12:25' }
  ]);
  const [newMsg, setNewMsg] = useState('');
  const [copied, setCopied] = useState(false);
  const [platform, setPlatform] = useState('other');
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [shareUrl, setShareUrl] = useState('');

  useEffect(() => {
    const t = setTimeout(() => setSplash(false), 2400);
    const saved = localStorage.getItem('ghep_theme');
    if (saved === 'light') {
      setDarkMode(false);
      document.documentElement.classList.add('light');
    }
    if (typeof window !== 'undefined') {
      setShareUrl(window.location.origin);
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
    return () => clearTimeout(t);
  }, []);

  const toggleTheme = () => {
    const next = !darkMode;
    setDarkMode(next);
    if (next) {
      document.documentElement.classList.remove('light');
      localStorage.setItem('ghep_theme', 'dark');
    } else {
      document.documentElement.classList.add('light');
      localStorage.setItem('ghep_theme', 'light');
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: 'GHEP 420', text: 'Accedi a GHEP 420', url: shareUrl });
        return;
      } catch (err) {}
    }
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleAndroidInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      setDeferredPrompt(null);
    } else {
      alert("Su Chrome per Android: tocca i tre puntini in alto a destra e seleziona 'Aggiungi a schermata Home' o 'Installa app'.");
    }
  };

  const sendMessage = (e) => {
    e.preventDefault();
    if (!newMsg.trim()) return;
    setMessages([...messages, { sender: 'cliente', text: newMsg, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
    setNewMsg('');
  };

  const orders = [
    { id: 'GH-002', time: 'Inviato alle 12:24', items: '5 × Purple', total: '' },
    { id: 'GH-001', time: 'Inviato alle 12:14', items: '1 × Piatella € 20', total: '€ 20' }
  ];

  if (splash) return <SplashScreen subtitle="AREA CLIENTI RISERVATA" />;

  return (
    <div className="min-h-screen transition-colors duration-500 pb-12">
      {/* Navbar */}
      <header className="sticky top-0 z-40 glass-card border-b border-[#C5A059]/20 px-5 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => { setActiveTab('orders'); setActiveChatOrder(null); }}>
          <Sparkles className="w-5 h-5 text-[#C5A059]" />
          <span className="text-lg font-light tracking-[0.25em]">GHEP <span className="text-[#C5A059]">420</span></span>
        </div>

        <nav className="flex items-center gap-2">
          <button
            onClick={() => { setActiveTab('orders'); setActiveChatOrder(null); }}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium tracking-wider transition-all flex items-center gap-2 ${activeTab === 'orders' ? 'bg-[#C5A059] text-black font-semibold shadow-md shadow-[#C5A059]/20' : 'text-[#aaa] hover:text-white'}`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden md:inline">I miei ordini</span>
          </button>

          <button
            onClick={() => { setActiveTab('settings'); setActiveChatOrder(null); }}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium tracking-wider transition-all flex items-center gap-2 ${activeTab === 'settings' ? 'bg-[#C5A059] text-black font-semibold shadow-md shadow-[#C5A059]/20' : 'text-[#aaa] hover:text-white'}`}
          >
            <Settings className="w-4 h-4" />
            <span className="hidden md:inline">Impostazioni</span>
          </button>
        </nav>
      </header>

      <main className="max-w-3xl mx-auto p-5 md:p-8 animate-fade-up">
        
        {/* TAB ORDINI */}
        {activeTab === 'orders' && !activeChatOrder && (
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-light tracking-wide">I miei ordini</h1>
              <p className="text-xs text-[#888] mt-1">Segui lo stato del tuo ordine in tempo reale o scrivi nella chat.</p>
            </div>

            <div className="space-y-4">
              {orders.map((ord) => (
                <div key={ord.id} className="glass-card p-6 rounded-2xl shadow-lg hover:border-[#C5A059]/50 transition-all">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h2 className="text-xl font-normal tracking-wide">{ord.id}</h2>
                      <p className="text-xs text-[#888] mt-0.5">{ord.time}</p>
                    </div>
                  </div>

                  {/* NOTA: Barra In Attesa / Confermato rimossa completamente come richiesto */}
                  <div className="py-4 border-t border-b border-[#C5A059]/15 flex justify-between items-center text-sm">
                    <span>{ord.items}</span>
                    {ord.total && <span className="font-semibold text-[#C5A059]">{ord.total}</span>}
                  </div>

                  <div className="mt-4 flex justify-end">
                    <button
                      onClick={() => setActiveChatOrder(ord)}
                      className="px-5 py-2.5 rounded-xl bg-[#C5A059] text-black font-semibold text-xs tracking-wider hover:opacity-90 active:scale-95 transition-all flex items-center gap-2 shadow-lg shadow-[#C5A059]/20"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>APRI CHAT</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB CHAT */}
        {activeTab === 'orders' && activeChatOrder && (
          <div className="glass-card rounded-2xl overflow-hidden flex flex-col h-[75vh] animate-fade-up">
            <div className="p-4 border-b border-[#C5A059]/20 flex items-center gap-3">
              <button onClick={() => setActiveChatOrder(null)} className="p-2 rounded-xl bg-white/5 hover:bg-white/10">
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div>
                <h3 className="text-sm font-medium">Chat Ordine {activeChatOrder.id}</h3>
                <p className="text-[11px] text-emerald-400">● Distributore online</p>
              </div>
            </div>

            <div className="flex-1 p-4 overflow-y-auto space-y-3">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.sender === 'cliente' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[78%] p-3.5 rounded-2xl text-xs ${m.sender === 'cliente' ? 'bg-[#C5A059] text-black font-medium rounded-br-none' : 'bg-white/10 border border-[#C5A059]/20 rounded-bl-none'}`}>
                    <p>{m.text}</p>
                    <span className="block text-[9px] opacity-60 mt-1 text-right">{m.time}</span>
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={sendMessage} className="p-4 border-t border-[#C5A059]/20 flex gap-2.5">
              <input
                type="text"
                value={newMsg}
                onChange={(e) => setNewMsg(e.target.value)}
                placeholder="Scrivi un messaggio..."
                className="flex-1 px-4 py-3 rounded-xl bg-black/20 border border-[#C5A059]/30 text-xs outline-none focus:border-[#C5A059]"
              />
              <button type="submit" className="p-3 rounded-xl bg-[#C5A059] text-black hover:opacity-90">
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {/* TAB IMPOSTAZIONI (VERA E PROPRIA SEZIONE) */}
        {activeTab === 'settings' && (
          <div className="space-y-6 animate-fade-up">
            <div>
              <h1 className="text-3xl font-light tracking-wide">Impostazioni Generali</h1>
              <p className="text-xs text-[#888] mt-1">Personalizza l&apos;aspetto e gestisci l&apos;installazione dell&apos;app sul tuo dispositivo.</p>
            </div>

            <div className="space-y-4">
              {/* 1. Modalità Scura / Chiara */}
              <div className="glass-card p-6 rounded-2xl flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[#C5A059]/15 flex items-center justify-center text-[#C5A059]">
                    {darkMode ? <Moon className="w-6 h-6" /> : <Sun className="w-6 h-6" />}
                  </div>
                  <div>
                    <h3 className="font-medium text-sm">Modalità Schermo</h3>
                    <p className="text-xs text-[#888]">{darkMode ? 'Attualmente in modalità scura' : 'Attualmente in modalità chiara'}</p>
                  </div>
                </div>
                <button
                  onClick={toggleTheme}
                  className="px-5 py-2.5 rounded-xl bg-[#C5A059] text-black font-semibold text-xs tracking-wider hover:opacity-90 active:scale-95 transition-all shadow-md shadow-[#C5A059]/20"
                >
                  {darkMode ? 'MODALITÀ CHIARA' : 'MODALITÀ SCURA'}
                </button>
              </div>

              {/* 2. Link di Condivisione (SOLO nella piattaforma clienti) */}
              <div className="glass-card p-6 rounded-2xl flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[#C5A059]/15 flex items-center justify-center text-[#C5A059]">
                    <Share2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-medium text-sm">Condividi Piattaforma</h3>
                    <p className="text-xs text-[#888] truncate max-w-[180px]">{shareUrl}</p>
                  </div>
                </div>
                <button
                  onClick={handleShare}
                  className="px-5 py-2.5 rounded-xl border border-[#C5A059]/50 text-[#C5A059] hover:bg-[#C5A059] hover:text-black font-semibold text-xs tracking-wider transition-all flex items-center gap-2 shadow"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
                  <span>{copied ? 'LINK COPIATO!' : 'CONDIVIDI'}</span>
                </button>
              </div>

              {/* 3. Installazione e Creazione Scorciatoia (Android / Chrome o iPhone / Safari) */}
              <div className="glass-card p-6 rounded-2xl space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[#C5A059]/15 flex items-center justify-center text-[#C5A059]">
                    <Smartphone className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-medium text-sm">Installa App & Crea Scorciatoia</h3>
                    <p className="text-xs text-[#888]">
                      {platform === 'android' ? 'Rilevato Android (Chrome)' : platform === 'ios' ? 'Rilevato iPhone (Safari)' : 'Aggiungi alla schermata Home'}
                    </p>
                  </div>
                </div>

                {platform === 'android' ? (
                  <div className="p-4 rounded-xl bg-[#C5A059]/10 border border-[#C5A059]/30 space-y-3 text-xs">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-[#C5A059] font-semibold">
                        <Chrome className="w-4 h-4" />
                        <span>Android Chrome</span>
                      </div>
                      <button
                        onClick={handleAndroidInstall}
                        className="px-4 py-2 rounded-xl bg-[#C5A059] text-black font-semibold text-xs flex items-center gap-1.5 shadow"
                      >
                        <Download className="w-4 h-4" />
                        <span>INSTALLA E CREA SCORCIATOIA</span>
                      </button>
                    </div>
                    <p className="text-[#ccc] leading-relaxed">
                      Cliccando sul pulsante si avvierà l&apos;installazione diretta di Chrome per aggiungere l&apos;applicazione sullo sfondo / schermata Home del telefono.
                    </p>
                  </div>
                ) : platform === 'ios' ? (
                  <div className="p-4 rounded-xl bg-[#C5A059]/10 border border-[#C5A059]/30 space-y-2 text-xs">
                    <div className="flex items-center gap-2 text-[#C5A059] font-semibold">
                      <Compass className="w-4 h-4" />
                      <span>iPhone (Safari)</span>
                    </div>
                    <p className="text-[#ccc] leading-relaxed">
                      1. Assicurati di essere su <b>Safari</b>.<br/>
                      2. Tocca l&apos;icona <b>Condividi</b> <PlusSquare className="w-3.5 h-3.5 inline text-[#C5A059]" /> in basso.<br/>
                      3. Seleziona <b>&ldquo;Aggiungi alla schermata Home&rdquo;</b> per installare l&apos;app sul telefono.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 text-xs">
                    <div className="p-4 rounded-xl bg-black/30 border border-white/10 space-y-2">
                      <p className="text-[#C5A059] font-semibold flex items-center gap-2"><Chrome className="w-4 h-4"/> Android (Chrome)</p>
                      <p className="text-[#aaa] leading-relaxed">Apri in Chrome, tocca i tre puntini <b>⋮</b> e seleziona <b>Installa app</b> o <b>Aggiungi a schermata Home</b> per creare la scorciatoia nello sfondo.</p>
                    </div>
                    <div className="p-4 rounded-xl bg-black/30 border border-white/10 space-y-2">
                      <p className="text-[#C5A059] font-semibold flex items-center gap-2"><Compass className="w-4 h-4"/> iPhone (Safari)</p>
                      <p className="text-[#aaa] leading-relaxed">Apri in Safari, tocca il tasto Condividi e seleziona <b>Aggiungi alla schermata Home</b>.</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
