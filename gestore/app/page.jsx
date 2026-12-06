'use client';
import { useState, useEffect } from 'react';
import { Settings, MessageSquare, ArrowLeft, Send, Sparkles, PackageCheck } from 'lucide-react';
import SplashScreen from '../components/SplashScreen';
import SettingsSection from '../components/SettingsSection';
import { applyPalette } from '../components/palettes';

export default function GestoreApp() {
  const [splash, setSplash] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [activePalette, setActivePalette] = useState('gold');
  const [activeTab, setActiveTab] = useState('orders');
  const [activeOrder, setActiveOrder] = useState(null);
  const [messages, setMessages] = useState([
    { sender: 'cliente', text: 'Ciao, ho appena inviato l\'ordine GH-002!', time: '12:24' }
  ]);
  const [newMsg, setNewMsg] = useState('');

  // SOLO questi 6 messaggi preimpostati esatti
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
    <div className="min-h-screen transition-colors duration-500 pb-14">
      {/* Top Navbar */}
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
            onClick={() => { setActiveTab('settings'); setActiveOrder(null); }}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium tracking-wider transition-all flex items-center gap-2 ${activeTab === 'settings' ? 'btn-accent font-semibold' : 'text-[#999] hover:text-white'}`}
          >
            <Settings className="w-4 h-4" />
            <span className="hidden sm:inline">Impostazioni</span>
          </button>
        </nav>
      </header>

      <main className="max-w-3xl mx-auto p-5 md:p-8">
        
        {/* TAB ORDINI (Senza passaggi "Segna come pronto", "In attesa", ecc.) */}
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

        {/* TAB CHAT */}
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

            {/* SOLO i 6 messaggi preimpostati richiesti */}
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

        {/* TAB IMPOSTAZIONI (Con link di condivisione impostato sulla piattaforma CLIENTI) */}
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
