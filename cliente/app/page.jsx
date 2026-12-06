'use client';
import { useState, useEffect } from 'react';
import { Settings, MessageSquare, ArrowLeft, Send, Sparkles, ShoppingBag, LogOut } from 'lucide-react';
import SettingsModal from '../components/SettingsModal';
import SplashScreen from '../components/SplashScreen';

export default function ClienteApp() {
  const [splash, setSplash] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [activeChatOrder, setActiveChatOrder] = useState(null);
  const [messages, setMessages] = useState([
    { sender: 'distributore', text: 'Ciao! Ordine ricevuto, ti aggiorno appena parto.', time: '12:25' }
  ]);
  const [newMsg, setNewMsg] = useState('');

  useEffect(() => {
    const t = setTimeout(() => setSplash(false), 2400);
    const saved = localStorage.getItem('ghep_theme');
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
      localStorage.setItem('ghep_theme', 'dark');
    } else {
      document.documentElement.classList.add('light');
      localStorage.setItem('ghep_theme', 'light');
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
    <div className="min-h-screen transition-colors duration-500">
      {/* Navbar */}
      <header className="sticky top-0 z-40 glass-card border-b border-[#C5A059]/20 px-5 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Sparkles className="w-5 h-5 text-[#C5A059]" />
          <span className="text-lg font-light tracking-[0.25em]">GHEP <span className="text-[#C5A059]">420</span></span>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setSettingsOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-[#C5A059]/15 border border-[#C5A059]/40 text-[#C5A059] hover:bg-[#C5A059] hover:text-black text-xs font-medium tracking-wider transition-all flex items-center gap-2"
          >
            <Settings className="w-4 h-4" />
            <span>Impostazioni</span>
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto p-5 md:p-8 animate-fade-up">
        {!activeChatOrder ? (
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

                  {/* Nota: Barra In Attesa / Confermato / Consegnato rimossa come richiesto */}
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
        ) : (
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
      </main>

      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        darkMode={darkMode}
        toggleTheme={toggleTheme}
        appTitle="GHEP 420 Cliente"
      />
    </div>
  );
}
