'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ShoppingBag, MessageSquare, Settings, Sun, Moon, Share2, Smartphone, Send, ArrowLeft, Check, Sparkles, LogOut, ExternalLink, RefreshCw } from 'lucide-react';

export default function Dashboard() {
  const router = useRouter();
  const [darkMode, setDarkMode] = useState(true);
  const [activeTab, setActiveTab] = useState('orders'); // orders, settings, chat
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [chatMessages, setChatMessages] = useState([
    { sender: 'system', text: 'Ordine GH-002 ricevuto con successo. In attesa di conferma.', time: '12:24' }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const auth = localStorage.getItem('ghep_auth');
    if (!auth) router.push('/');
    const savedTheme = localStorage.getItem('ghep_theme');
    if (savedTheme === 'light') {
      setDarkMode(false);
      document.documentElement.classList.add('light');
    }
  }, [router]);

  const toggleTheme = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    if (newMode) {
      document.documentElement.classList.remove('light');
      localStorage.setItem('ghep_theme', 'dark');
    } else {
      document.documentElement.classList.add('light');
      localStorage.setItem('ghep_theme', 'light');
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'GHEP 420',
        text: 'Accedi alla piattaforma GHEP 420',
        url: window.location.origin,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.origin);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const sendPreset = (text) => {
    setChatMessages((prev) => [...prev, { sender: 'user', text, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
  };

  const orders = [
    { id: 'GH-002', time: 'Inviato alle 12:24', items: '5x Purple', status: 'Consegnato' },
    { id: 'GH-001', time: 'Inviato alle 12:14', items: '1x Piatella € 20', total: '€ 20', status: 'Consegnato' }
  ];

  return (
    <div className="min-h-screen pb-20 transition-colors duration-500">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 glass-panel border-b border-[#C5A059]/20 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('orders')}>
          <div className="w-10 h-10 rounded-xl bg-[#C5A059]/10 border border-[#C5A059]/30 flex items-center justify-center text-[#C5A059]">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-light tracking-[0.2em] text-white light:text-black">GHEP <span className="text-[#C5A059]">420</span></h1>
            <p className="text-[10px] text-[#888] font-mono tracking-widest">SECURE PORTAL</p>
          </div>
        </div>

        <nav className="flex items-center gap-2 md:gap-4">
          <button 
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-2 rounded-xl text-xs tracking-wider transition-all duration-300 flex items-center gap-2 ${activeTab === 'orders' ? 'bg-[#C5A059] text-black font-semibold shadow-lg shadow-[#C5A059]/20' : 'text-[#aaa] hover:text-white light:hover:text-black'}`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden md:inline">I miei ordini</span>
          </button>

          <button 
            onClick={() => setActiveTab('settings')}
            className={`px-4 py-2 rounded-xl text-xs tracking-wider transition-all duration-300 flex items-center gap-2 ${activeTab === 'settings' ? 'bg-[#C5A059] text-black font-semibold shadow-lg shadow-[#C5A059]/20' : 'text-[#aaa] hover:text-white light:hover:text-black'}`}
          >
            <Settings className="w-4 h-4" />
            <span className="hidden md:inline">Impostazioni</span>
          </button>

          <button 
            onClick={() => { localStorage.removeItem('ghep_auth'); router.push('/'); }}
            className="p-2.5 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-all"
            title="Esci"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </nav>
      </header>

      {/* Main Content Area */}
      <main className="max-w-4xl mx-auto p-4 md:p-8 mt-4 animate-fade-in">
        
        {/* ORDERS TAB */}
        {activeTab === 'orders' && !selectedOrder && (
          <div className="space-y-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-2xl font-light tracking-wide text-white light:text-black">I miei ordini</h2>
                <p className="text-xs text-[#888] mt-1">Segui lo stato del tuo ordine in tempo reale o scrivi nella chat.</p>
              </div>
            </div>

            <div className="space-y-4">
              {orders.map((ord, idx) => (
                <div key={idx} className="glass-panel p-6 rounded-2xl shadow-xl transition-all duration-300 hover:border-[#C5A059]/40">
                  <div className="flex justify-between items-center mb-4">
                    <div>
                      <h3 className="text-lg font-medium text-white light:text-black">{ord.id}</h3>
                      <p className="text-xs text-[#888]">{ord.time}</p>
                    </div>
                    <span className="px-3 py-1 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      {ord.status}
                    </span>
                  </div>

                  <div className="py-4 border-t border-b border-[#222] light:border-[#eaeaea] text-sm text-[#ccc] light:text-[#444] flex justify-between items-center">
                    <span>{ord.items}</span>
                    {ord.total && <span className="font-semibold text-[#C5A059]">{ord.total}</span>}
                  </div>

                  <div className="mt-4 flex justify-end">
                    <button
                      onClick={() => setSelectedOrder(ord)}
                      className="px-5 py-2.5 rounded-xl bg-[#C5A059]/20 hover:bg-[#C5A059] text-[#C5A059] hover:text-black border border-[#C5A059]/40 font-medium text-xs transition-all duration-300 flex items-center gap-2 shadow-md shadow-[#C5A059]/10"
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

        {/* CHAT TAB */}
        {activeTab === 'orders' && selectedOrder && (
          <div className="glass-panel rounded-2xl overflow-hidden shadow-2xl flex flex-col h-[75vh] animate-slide-up">
            <div className="p-4 border-b border-[#222] light:border-[#eaeaea] flex items-center justify-between bg-[#141414] light:bg-[#f2f2f5]">
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setSelectedOrder(null)}
                  className="p-2 rounded-xl bg-[#222] light:bg-[#e0e0e4] text-white light:text-black hover:bg-[#333] transition-all"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div>
                  <h3 className="font-medium text-sm text-white light:text-black">Chat Ordine {selectedOrder.id}</h3>
                  <p className="text-[10px] text-emerald-400">● Connessione sicura attiva</p>
                </div>
              </div>
            </div>

            <div className="flex-1 p-4 overflow-y-auto space-y-3">
              {chatMessages.map((m, i) => (
                <div key={i} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] p-3.5 rounded-2xl text-xs leading-relaxed ${m.sender === 'user' ? 'bg-[#C5A059] text-black font-medium rounded-br-none shadow-md' : 'bg-[#222] light:bg-[#e8e8ec] text-white light:text-black rounded-bl-none border border-[#333] light:border-[#dcdce0]'}`}>
                    <p>{m.text}</p>
                    <span className={`block text-[9px] mt-1 text-right ${m.sender === 'user' ? 'text-black/60' : 'text-[#888]'}`}>{m.time}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Preset Buttons */}
            <div className="p-3 bg-[#111] light:bg-[#ebebec] border-t border-[#222] light:border-[#ddd] flex gap-2 overflow-x-auto">
              {["vieni a melas", "sto arrivando a melas", "vieni sotto casa", "sto uscendo di casa", "sono occupato"].map((preset, idx) => (
                <button
                  key={idx}
                  onClick={() => sendPreset(preset)}
                  className="whitespace-nowrap px-3 py-1.5 rounded-xl bg-[#1c1c1c] light:bg-white border border-[#C5A059]/30 text-[#C5A059] hover:bg-[#C5A059] hover:text-black text-[11px] font-medium transition-all shadow-sm"
                >
                  {preset}
                </button>
              ))}
            </div>

            <div className="p-4 border-t border-[#222] light:border-[#eaeaea] bg-[#141414] light:bg-[#f2f2f5] flex items-center gap-3">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && inputMessage.trim()) {
                    sendPreset(inputMessage.trim());
                    setInputMessage('');
                  }
                }}
                placeholder="Scrivi un messaggio..."
                className="flex-1 px-4 py-3 rounded-xl bg-[#1a1a1a] light:bg-white border border-[#333] light:border-[#dcdce0] text-xs text-white light:text-black placeholder:text-[#666] outline-none focus:border-[#C5A059] transition-all"
              />
              <button
                onClick={() => {
                  if (inputMessage.trim()) {
                    sendPreset(inputMessage.trim());
                    setInputMessage('');
                  }
                }}
                className="p-3 rounded-xl bg-[#C5A059] text-black hover:opacity-90 transition-all shadow-md shadow-[#C5A059]/20"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* SETTINGS TAB */}
        {activeTab === 'settings' && (
          <div className="space-y-6 animate-slide-up">
            <div>
              <h2 className="text-2xl font-light tracking-wide text-white light:text-black">Impostazioni & Installazione</h2>
              <p className="text-xs text-[#888] mt-1">Gestisci l'aspetto della piattaforma e installala sul tuo dispositivo.</p>
            </div>

            {/* Theme Toggle Card */}
            <div className="glass-panel p-6 rounded-2xl shadow-xl flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#C5A059]/10 border border-[#C5A059]/30 flex items-center justify-center text-[#C5A059]">
                  {darkMode ? <Moon className="w-6 h-6" /> : <Sun className="w-6 h-6" />}
                </div>
                <div>
                  <h3 className="font-medium text-sm text-white light:text-black">Modalità Schermo</h3>
                  <p className="text-xs text-[#888]">Passa tra modalità Giorno e Notte</p>
                </div>
              </div>

              <button
                onClick={toggleTheme}
                className="px-5 py-2.5 rounded-xl bg-[#C5A059] text-black font-semibold text-xs tracking-wider hover:opacity-90 transition-all shadow-md shadow-[#C5A059]/20"
              >
                {darkMode ? 'MODALITÀ GIORNO' : 'MODALITÀ NOTTE'}
              </button>
            </div>

            {/* Share Link Card */}
            <div className="glass-panel p-6 rounded-2xl shadow-xl flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#C5A059]/10 border border-[#C5A059]/30 flex items-center justify-center text-[#C5A059]">
                  <Share2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-medium text-sm text-white light:text-black">Condividi Piattaforma</h3>
                  <p className="text-xs text-[#888]">Copia il link o condividi l'accesso</p>
                </div>
              </div>

              <button
                onClick={handleShare}
                className="px-5 py-2.5 rounded-xl bg-[#222] light:bg-[#e0e0e4] border border-[#C5A059]/40 text-[#C5A059] font-medium text-xs tracking-wider hover:bg-[#333] transition-all flex items-center gap-2 shadow-md"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
                <span>{copied ? 'LINK COPIATO!' : 'CONDIVIDI'}</span>
              </button>
            </div>

            {/* Install Guide Card (Chrome / Safari) */}
            <div className="glass-panel p-6 rounded-2xl shadow-xl space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#C5A059]/10 border border-[#C5A059]/30 flex items-center justify-center text-[#C5A059]">
                  <Smartphone className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-medium text-sm text-white light:text-black">Installa sulla Schermata Home</h3>
                  <p className="text-xs text-[#888]">Aggiungi come app nativa sul tuo dispositivo</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-xl bg-[#141414] light:bg-[#f0f0f4] border border-[#222] light:border-[#dcdce0]">
                  <div className="flex items-center gap-2 mb-2 text-[#C5A059]">
                    <ExternalLink className="w-4 h-4" />
                    <span className="font-semibold text-xs uppercase tracking-wider">iPhone (Safari)</span>
                  </div>
                  <p className="text-xs text-[#aaa] light:text-[#555] leading-relaxed">
                    1. Tocca il pulsante <b>Condividi</b> in Safari.<br />
                    2. Scorri e seleziona <b>"Aggiungi alla schermata Home"</b>.<br />
                    3. Conferma per avviare GHEP 420 a schermo intero.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#141414] light:bg-[#f0f0f4] border border-[#222] light:border-[#dcdce0]">
                  <div className="flex items-center gap-2 mb-2 text-[#C5A059]">
                    <ExternalLink className="w-4 h-4" />
                    <span className="font-semibold text-xs uppercase tracking-wider">Android (Chrome)</span>
                  </div>
                  <p className="text-xs text-[#aaa] light:text-[#555] leading-relaxed">
                    1. Tocca i tre puntini in alto a destra in <b>Chrome</b>.<br />
                    2. Seleziona <b>"Installa app"</b> o <b>"Aggiungi a schermata Home"</b>.<br />
                    3. Conferma l'installazione rapida.
                  </p>
                </div>
              </div>
            </div>

          </div>
        )}

      </main>
    </div>
  );
}