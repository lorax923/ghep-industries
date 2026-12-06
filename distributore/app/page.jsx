'use client';
import { useState, useEffect } from 'react';
import { Settings, MessageSquare, ArrowLeft, Send, Sparkles, PackageCheck } from 'lucide-react';
import SettingsModal from '../components/SettingsModal';
import SplashScreen from '../components/SplashScreen';

export default function DistributoreApp() {
  const [splash, setSplash] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [activeOrder, setActiveOrder] = useState(null);
  const [messages, setMessages] = useState([
    { sender: 'cliente', text: 'Ciao, ho appena inviato l\'ordine GH-002!', time: '12:24' }
  ]);
  const [newMsg, setNewMsg] = useState('');

  // Esatti messaggi preimpostati richiesti per il distributore
  const presetReplies = [
    "vieni a melas",
    "sto arrivando a melas",
    "vieni sotto casa",
    "sto uscendo di casa",
    "sono occupato"
  ];

  useEffect(() => {
    const t = setTimeout(() => setSplash(false), 2400);
    const saved = localStorage.getItem('ghep_dist_theme');
    if (saved === 'light') {
      setDarkMode(false);
      document.documentElement.classList.add('light');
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

  const sendReply = (text) => {
    if (!text.trim()) return;
    setMessages([...messages, {
      sender: 'distributore',
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }]);
  };

  const incomingOrders = [
    { id: 'GH-002', client: 'lollo', time: '12:24', items: '5 × Purple' },
    { id: 'GH-001', client: 'lollo', time: '12:14', items: '1 × Piatella € 20' }
  ];

  if (splash) return <SplashScreen subtitle="PANNELLO DISTRIBUTORE" />;

  return (
    <div className="min-h-screen transition-colors duration-500">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 glass-card border-b border-[#C5A059]/20 px-5 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Sparkles className="w-5 h-5 text-[#C5A059]" />
          <span className="text-lg font-light tracking-[0.25em]">GHEP <span className="text-[#C5A059]">GESTORE</span></span>
        </div>

        <button
          onClick={() => setSettingsOpen(true)}
          className="px-3.5 py-2 rounded-xl bg-[#C5A059]/15 border border-[#C5A059]/40 text-[#C5A059] hover:bg-[#C5A059] hover:text-black text-xs font-medium tracking-wider transition-all flex items-center gap-2"
        >
          <Settings className="w-4 h-4" />
          <span>Impostazioni</span>
        </button>
      </header>

      <main className="max-w-3xl mx-auto p-5 md:p-8 animate-fade-up">
        {!activeOrder ? (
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

                  {/* Barra In Attesa / Confermato rimossa anche lato distributore per pulizia grafica */}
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
        ) : (
          <div className="glass-card rounded-2xl overflow-hidden flex flex-col h-[78vh] animate-fade-up">
            <div className="p-4 border-b border-[#C5A059]/20 flex items-center gap-3">
              <button onClick={() => setActiveOrder(null)} className="p-2 rounded-xl bg-white/5 hover:bg-white/10">
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div>
                <h3 className="text-sm font-medium">Chat con {activeOrder.client} ({activeOrder.id})</h3>
                <p className="text-[11px] text-[#C5A059]">Risposta rapida all&apos;ordine appena arrivato</p>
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

            {/* Messaggi preimpostati del distributore */}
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
                placeholder="Scrivi risposta personalizzata..."
                className="flex-1 px-4 py-3 rounded-xl bg-black/20 border border-[#C5A059]/30 text-xs outline-none focus:border-[#C5A059]"
              />
              <button type="submit" className="p-3 rounded-xl bg-[#C5A059] text-black hover:opacity-90">
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}
      </main>

      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        darkMode={darkMode}
        toggleTheme={toggleTheme}
        appTitle="GHEP 420 Distributore"
      />
    </div>
  );
}
