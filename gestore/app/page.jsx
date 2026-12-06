'use client';
import { useState, useEffect } from 'react';
import { Settings, MessageSquare, ArrowLeft, Send, Sparkles, PackageCheck, Sun, Moon, Smartphone, Compass, Chrome, Download, PlusSquare } from 'lucide-react';
import SplashScreen from '../components/SplashScreen';

export default function GestoreApp() {
  const [splash, setSplash] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [activeTab, setActiveTab] = useState('orders');
  const [activeOrder, setActiveOrder] = useState(null);
  const [messages, setMessages] = useState([
    { sender: 'cliente', text: 'Ciao, ho appena inviato l\'ordine GH-002!', time: '12:24' }
  ]);
  const [newMsg, setNewMsg] = useState('');
  const [platform, setPlatform] = useState('other');
  const [deferredPrompt, setDeferredPrompt] = useState(null);

  const presetReplies = [
    "vieni a melas",
    "sto arrivando a melas",
    "vieni sotto casa",
    "sto uscendo di casa",
    "sono occupato"
  ];

  useEffect(() => {
    const t = setTimeout(() => setSplash(false), 2300);
    const saved = localStorage.getItem('ghep_dist_theme');
    if (saved === 'light') {
      setDarkMode(false);
      document.documentElement.classList.add('light');
    }
    if (typeof window !== 'undefined') {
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
      localStorage.setItem('ghep_dist_theme', 'dark');
    } else {
      document.documentElement.classList.add('light');
      localStorage.setItem('ghep_dist_theme', 'light');
    }
  };

  const handleAndroidInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      setDeferredPrompt(null);
    } else {
      alert("Su Chrome per Android: tocca i tre puntini (⋮) in alto a destra e seleziona 'Installa app' o 'Aggiungi a schermata Home' per creare la scorciatoia nello sfondo.");
    }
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
    { id: 'GH-002', client: 'lollo', time: '12:24', items: '5 × Purple' },
    { id: 'GH-001', client: 'lollo', time: '12:14', items: '1 × Piatella € 20' }
  ];

  if (splash) return <SplashScreen subtitle="PANNELLO DISTRIBUTORE" />;

  return (
    <div className="min-h-screen transition-colors duration-500 pb-12">
      {/* Navbar */}
      <header className="sticky top-0 z-40 glass-card border-b border-[#C5A059]/20 px-5 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => { setActiveTab('orders'); setActiveOrder(null); }}>
          <Sparkles className="w-5 h-5 text-[#C5A059]" />
          <span className="text-lg font-light tracking-[0.25em]">GHEP <span className="text-[#C5A059]">GESTORE</span></span>
        </div>

        <nav className="flex items-center gap-2">
          <button
            onClick={() => { setActiveTab('orders'); setActiveOrder(null); }}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium tracking-wider transition-all flex items-center gap-2 ${activeTab === 'orders' ? 'bg-[#C5A059] text-black font-semibold shadow-md shadow-[#C5A059]/20' : 'text-[#aaa] hover:text-white'}`}
          >
            <PackageCheck className="w-4 h-4" />
            <span className="hidden md:inline">Ordini</span>
          </button>

          <button
            onClick={() => { setActiveTab('settings'); setActiveOrder(null); }}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium tracking-wider transition-all flex items-center gap-2 ${activeTab === 'settings' ? 'bg-[#C5A059] text-black font-semibold shadow-md shadow-[#C5A059]/20' : 'text-[#aaa] hover:text-white'}`}
          >
            <Settings className="w-4 h-4" />
            <span className="hidden md:inline">Impostazioni</span>
          </button>
        </nav>
      </header>

      <main className="max-w-3xl mx-auto p-5 md:p-8 animate-fade-up">
        
        {/* TAB ORDINI */}
        {activeTab === 'orders' && !activeOrder && (
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-light tracking-wide">Ordini Ricevuti</h1>
              <p className="text-xs text-[#888] mt-1">Rispondi rapidamente ai clienti tramite la chat dedicata.</p>
            </div>

            <div className="space-y-4">
              {incomingOrders.map((ord) => (
                <div key={ord.id} className="glass-card p-6 rounded-2xl shadow-lg hover:border-[#C5A059]/50 transition-all">
                  <div className="flex justify-between items-center mb-3">
                    <div>
                      <h2 className="text-xl font-normal">{ord.id} — <span className="text-[#C5A059]">{ord.client}</span></h2>
                      <p className="text-xs text-[#888]">Ricevuto alle {ord.time}</p>
                    </div>
                    <PackageCheck className="w-5 h-5 text-[#C5A059]" />
                  </div>

                  <div className="py-3.5 border-t border-b border-[#C5A059]/15 text-sm">
                    {ord.items}
                  </div>

                  <div className="mt-4 flex justify-end">
                    <button
                      onClick={() => setActiveOrder(ord)}
                      className="px-5 py-2.5 rounded-xl bg-[#C5A059] text-black font-semibold text-xs tracking-wider hover:opacity-90 active:scale-95 transition-all flex items-center gap-2 shadow-lg shadow-[#C5A059]/20"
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

        {/* TAB CHAT */}
        {activeTab === 'orders' && activeOrder && (
          <div className="glass-card rounded-2xl overflow-hidden flex flex-col h-[78vh] animate-fade-up">
            <div className="p-4 border-b border-[#C5A059]/20 flex items-center gap-3">
              <button onClick={() => setActiveOrder(null)} className="p-2 rounded-xl bg-white/5 hover:bg-white/10">
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div>
                <h3 className="text-sm font-medium">Chat con {activeOrder.client} ({activeOrder.id})</h3>
                <p className="text-[11px] text-[#C5A059]">Risposta rapida all&apos;ordine (auto-eliminazione 24h)</p>
              </div>
            </div>

            <div className="flex-1 p-4 overflow-y-auto space-y-3">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.sender === 'distributore' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[78%] p-3.5 rounded-2xl text-xs ${m.sender === 'distributore' ? 'bg-[#C5A059] text-black font-medium rounded-br-none' : 'bg-white/10 border border-[#C5A059]/20 rounded-bl-none'}`}>
                    <p>{m.text}</p>
                    <span className="block text-[9px] opacity-60 mt-1 text-right">{m.time}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Messaggi preimpostati */}
            <div className="p-3 bg-black/30 border-t border-[#C5A059]/20">
              <p className="text-[10px] uppercase tracking-wider text-[#888] mb-2 px-1">Risposte rapide ordine:</p>
              <div className="flex flex-wrap gap-2">
                {presetReplies.map((reply, idx) => (
                  <button
                    key={idx}
                    onClick={() => sendReply(reply)}
                    className="px-3.5 py-2 rounded-xl bg-[#C5A059]/15 border border-[#C5A059]/40 text-[#C5A059] hover:bg-[#C5A059] hover:text-black text-xs font-medium transition-all active:scale-95"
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
              className="p-4 border-t border-[#C5A059]/20 flex gap-2.5"
            >
              <input
                type="text"
                value={newMsg}
                onChange={(e) => setNewMsg(e.target.value)}
                placeholder="Scrivi risposta..."
                className="flex-1 px-4 py-3 rounded-xl bg-black/20 border border-[#C5A059]/30 text-xs outline-none focus:border-[#C5A059]"
              />
              <button type="submit" className="p-3 rounded-xl bg-[#C5A059] text-black hover:opacity-90">
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {/* TAB IMPOSTAZIONI GENERALI */}
        {activeTab === 'settings' && (
          <div className="space-y-6 animate-fade-up">
            <div>
              <h1 className="text-3xl font-light tracking-wide">Impostazioni Generali</h1>
              <p className="text-xs text-[#888] mt-1">Modalità schermo e installazione rapida su telefono.</p>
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
                    <p className="text-xs text-[#888]">{darkMode ? 'Modalità scura attiva' : 'Modalità chiara attiva'}</p>
                  </div>
                </div>
                <button
                  onClick={toggleTheme}
                  className="px-5 py-2.5 rounded-xl bg-[#C5A059] text-black font-semibold text-xs tracking-wider hover:opacity-90 active:scale-95 transition-all shadow-md shadow-[#C5A059]/20"
                >
                  {darkMode ? 'MODALITÀ CHIARA' : 'MODALITÀ SCURA'}
                </button>
              </div>

              {/* 2. Installazione e Scorciatoia */}
              <div className="glass-card p-6 rounded-2xl space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[#C5A059]/15 flex items-center justify-center text-[#C5A059]">
                    <Smartphone className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-medium text-sm">Installa App & Crea Scorciatoia</h3>
                    <p className="text-xs text-[#888]">
                      {platform === 'android' ? 'Dispositivo Android rilevato (Chrome)' : platform === 'ios' ? 'iPhone rilevato (Safari)' : 'Aggiungi alla schermata Home'}
                    </p>
                  </div>
                </div>

                {platform === 'android' ? (
                  <div className="p-4 rounded-xl bg-[#C5A059]/10 border border-[#C5A059]/30 space-y-3 text-xs">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-[#C5A059] font-semibold">
                        <Chrome className="w-4 h-4" />
                        <span>Chrome (Android)</span>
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
                      Collega direttamente a Chrome per installare l&apos;applicazione e creare la scorciatoia nello sfondo / schermata Home.
                    </p>
                  </div>
                ) : platform === 'ios' ? (
                  <div className="p-4 rounded-xl bg-[#C5A059]/10 border border-[#C5A059]/30 space-y-2 text-xs">
                    <div className="flex items-center gap-2 text-[#C5A059] font-semibold">
                      <Compass className="w-4 h-4" />
                      <span>Safari (iPhone)</span>
                    </div>
                    <p className="text-[#ccc] leading-relaxed">
                      1. Apri questa pagina su <b>Safari</b>.<br/>
                      2. Tocca il tasto <b>Condividi</b> <PlusSquare className="w-3.5 h-3.5 inline text-[#C5A059]" /> in basso.<br/>
                      3. Seleziona <b>&ldquo;Aggiungi alla schermata Home&rdquo;</b> per installare l&apos;app.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 text-xs">
                    <div className="p-4 rounded-xl bg-black/30 border border-white/10 space-y-2">
                      <p className="text-[#C5A059] font-semibold flex items-center gap-2"><Chrome className="w-4 h-4"/> Android (Chrome)</p>
                      <p className="text-[#aaa] leading-relaxed">Apri in Chrome, tocca i tre puntini <b>⋮</b> e seleziona <b>Installa app / Aggiungi a schermata Home</b> per creare la scorciatoia nello sfondo.</p>
                    </div>
                    <div className="p-4 rounded-xl bg-black/30 border border-white/10 space-y-2">
                      <p className="text-[#C5A059] font-semibold flex items-center gap-2"><Compass className="w-4 h-4"/> iPhone (Safari)</p>
                      <p className="text-[#aaa] leading-relaxed">Apri in Safari, tocca <b>Condividi</b> e poi <b>Aggiungi alla schermata Home</b>.</p>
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
