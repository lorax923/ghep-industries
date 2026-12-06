'use client';
import { useState, useEffect } from 'react';
import { Settings, MessageSquare, ArrowLeft, Send, Sparkles, ShoppingBag, PlusCircle } from 'lucide-react';
import SplashScreen from '../components/SplashScreen';
import SettingsSection from '../components/SettingsSection';
import { applyPalette } from '../components/palettes';

export default function ClienteApp() {
  const [splash, setSplash] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [activePalette, setActivePalette] = useState('gold');
  const [activeTab, setActiveTab] = useState('orders'); // 'orders' | 'new' | 'settings'
  const [activeChatOrder, setActiveChatOrder] = useState(null);
  const [orders, setOrders] = useState([
    { id: 'GH-002', time: 'Inviato alle 12:24', items: '5 × Purple', total: '' },
    { id: 'GH-001', time: 'Inviato alle 12:14', items: '1 × Piatella € 20', total: '€ 20' }
  ]);
  const [messages, setMessages] = useState([
    { sender: 'distributore', text: 'Ciao! Ordine ricevuto, ti aggiorno appena parto.', time: '12:25' }
  ]);
  const [newMsg, setNewMsg] = useState('');
  const [newOrderItem, setNewOrderItem] = useState('');

  useEffect(() => {
    const t = setTimeout(() => setSplash(false), 2400);
    const savedTheme = localStorage.getItem('ghep_theme');
    if (savedTheme === 'light') {
      setDarkMode(false);
      document.documentElement.classList.add('light');
    }
    const savedPal = localStorage.getItem('ghep_palette') || 'gold';
    setActivePalette(savedPal);
    applyPalette(savedPal);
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

  const handleSelectPalette = (palId) => {
    setActivePalette(palId);
    applyPalette(palId);
    localStorage.setItem('ghep_palette', palId);
  };

  const createOrder = async (e) => {
    e.preventDefault();
    if (!newOrderItem.trim()) return;
    const ord = {
      id: `GH-00${orders.length + 1}`,
      time: `Inviato alle ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
      items: newOrderItem.trim(),
      total: ''
    };
    setOrders([ord, ...orders]);
    setNewOrderItem('');
    setActiveTab('orders');
    try {
      await fetch('/api/store', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'order', order: ord })
      });
    } catch (err) {}
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMsg.trim()) return;
    const msgObj = {
      sender: 'cliente',
      text: newMsg.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages([...messages, msgObj]);
    setNewMsg('');
    try {
      await fetch('/api/store', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'message', orderId: activeChatOrder.id, message: msgObj })
      });
    } catch (err) {}
  };

  if (splash) return <SplashScreen subtitle="AREA CLIENTI RISERVATA" />;

  return (
    <div className="min-h-screen transition-colors duration-500 pb-14">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 glass-panel border-b px-5 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5 cursor-pointer group" onClick={() => { setActiveTab('orders'); setActiveChatOrder(null); }}>
          <Sparkles className="w-5 h-5 transition-transform duration-500 group-hover:rotate-45" style={{ color: 'var(--accent)' }} />
          <span className="text-lg font-light tracking-[0.25em]">
            GHEP <span className="font-semibold" style={{ color: 'var(--accent)' }}>420</span>
          </span>
        </div>

        <nav className="flex items-center gap-2">
          <button
            onClick={() => { setActiveTab('orders'); setActiveChatOrder(null); }}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium tracking-wider transition-all flex items-center gap-2 ${activeTab === 'orders' ? 'btn-accent font-semibold' : 'text-[#999] hover:text-white'}`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">I miei ordini</span>
          </button>

          <button
            onClick={() => { setActiveTab('new'); setActiveChatOrder(null); }}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium tracking-wider transition-all flex items-center gap-2 ${activeTab === 'new' ? 'btn-accent font-semibold' : 'text-[#999] hover:text-white'}`}
          >
            <PlusCircle className="w-4 h-4" />
            <span className="hidden sm:inline">Nuovo Ordine</span>
          </button>

          <button
            onClick={() => { setActiveTab('settings'); setActiveChatOrder(null); }}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium tracking-wider transition-all flex items-center gap-2 ${activeTab === 'settings' ? 'btn-accent font-semibold' : 'text-[#999] hover:text-white'}`}
          >
            <Settings className="w-4 h-4" />
            <span className="hidden sm:inline">Impostazioni</span>
          </button>
        </nav>
      </header>

      <main className="max-w-3xl mx-auto p-5 md:p-8">
        
        {/* TAB ORDINI (Passaggi di stato completamente rimossi) */}
        {activeTab === 'orders' && !activeChatOrder && (
          <div className="space-y-6 animate-fade-slide">
            <div>
              <h1 className="text-3xl font-light tracking-wide">I miei ordini</h1>
              <p className="text-xs text-[#888] mt-1">Apri la chat per comunicare direttamente con il distributore.</p>
            </div>

            <div className="space-y-4">
              {orders.map((ord, idx) => (
                <div
                  key={ord.id}
                  style={{ animationDelay: `${idx * 80}ms` }}
                  className="glass-panel p-6 rounded-2xl animate-fade-slide hover:-translate-y-0.5 transition-all"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h2 className="text-xl font-normal tracking-wide">{ord.id}</h2>
                      <p className="text-xs text-[#888] mt-0.5">{ord.time}</p>
                    </div>
                  </div>

                  <div className="py-4 border-t border-b border-white/10 flex justify-between items-center text-sm">
                    <span>{ord.items}</span>
                    {ord.total && <span className="font-semibold" style={{ color: 'var(--accent)' }}>{ord.total}</span>}
                  </div>

                  <div className="mt-4 flex justify-end">
                    <button
                      onClick={() => setActiveChatOrder(ord)}
                      className="btn-accent px-5 py-2.5 rounded-xl font-semibold text-xs tracking-wider flex items-center gap-2"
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

        {/* TAB NUOVO ORDINE */}
        {activeTab === 'new' && (
          <div className="glass-panel p-6 md:p-8 rounded-2xl space-y-5 animate-fade-slide">
            <div>
              <h1 className="text-2xl font-light tracking-wide">Invia un nuovo ordine</h1>
              <p className="text-xs text-[#888] mt-1">Inserisci i dettagli e avvia subito la chat dedicata.</p>
            </div>
            <form onSubmit={createOrder} className="space-y-4">
              <input
                type="text"
                value={newOrderItem}
                onChange={(e) => setNewOrderItem(e.target.value)}
                placeholder="Es. 5 × Purple..."
                className="w-full px-4 py-3.5 rounded-xl bg-black/25 border border-white/15 text-sm outline-none focus:border-white/40 transition-all"
              />
              <button type="submit" className="btn-accent w-full py-3.5 rounded-xl font-semibold text-xs tracking-widest uppercase">
                Conferma Ordine
              </button>
            </form>
          </div>
        )}

        {/* TAB CHAT */}
        {activeTab === 'orders' && activeChatOrder && (
          <div className="glass-panel rounded-2xl overflow-hidden flex flex-col h-[75vh] animate-fade-slide">
            <div className="p-4 border-b border-white/10 flex items-center gap-3">
              <button onClick={() => setActiveChatOrder(null)} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 transition-all">
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div>
                <h3 className="text-sm font-medium">Chat Ordine {activeChatOrder.id}</h3>
                <p className="text-[11px] text-emerald-400">● Messaggi con auto-distruzione dopo 24h</p>
              </div>
            </div>

            <div className="flex-1 p-4 overflow-y-auto space-y-3">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.sender === 'cliente' ? 'justify-end' : 'justify-start'} animate-fade-slide`}>
                  <div
                    className={`max-w-[78%] p-3.5 rounded-2xl text-xs ${m.sender === 'cliente' ? 'text-black font-medium rounded-br-none' : 'bg-white/10 border border-white/15 rounded-bl-none'}`}
                    style={m.sender === 'cliente' ? { backgroundColor: 'var(--accent)' } : {}}
                  >
                    <p>{m.text}</p>
                    <span className="block text-[9px] opacity-60 mt-1 text-right">{m.time}</span>
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={sendMessage} className="p-4 border-t border-white/10 flex gap-2.5">
              <input
                type="text"
                value={newMsg}
                onChange={(e) => setNewMsg(e.target.value)}
                placeholder="Scrivi un messaggio..."
                className="flex-1 px-4 py-3 rounded-xl bg-black/25 border border-white/15 text-xs outline-none"
              />
              <button type="submit" className="btn-accent p-3 rounded-xl">
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {/* TAB IMPOSTAZIONI */}
        {activeTab === 'settings' && (
          <SettingsSection
            darkMode={darkMode}
            toggleTheme={toggleTheme}
            activePalette={activePalette}
            onSelectPalette={handleSelectPalette}
            isManager={false}
          />
        )}

      </main>
    </div>
  );
}
