'use client';

import React, { useState, useEffect } from 'react';
import { Sparkles, ShoppingBag, PlusCircle, Settings, MessageSquare, ArrowLeft, Send, Check } from 'lucide-react';

export default function ClienteApp() {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState('orders');
  const [activeChatOrder, setActiveChatOrder] = useState(null);
  
  const [orders, setOrders] = useState([
    { id: 'GH-002', time: 'Inviato alle 12:24', items: '5 × Purple (€ 20)', total: '€ 20' }
  ]);
  const [messages, setMessages] = useState([
    { sender: 'distributore', text: 'Ciao! Ordine ricevuto.', time: '12:25' }
  ]);
  const [newMsg, setNewMsg] = useState('');

  const [products, setProducts] = useState([
    { id: '1', name: 'Purple', price: '€ 20', image: 'https://images.unsplash.com/photo-1527661591475-527312dd65f5?auto=format&fit=crop&w=400&q=80' },
    { id: '2', name: 'Piatella', price: '€ 20', image: 'https://images.unsplash.com/photo-1603565816030-6b384e95d510?auto=format&fit=crop&w=400&q=80' }
  ]);

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedAmount, setSelectedAmount] = useState(20);
  const amounts = [5, 10, 15, 20, 30, 40, 50, 100];

  useEffect(() => {
    setMounted(true);
    fetch('/api/store?type=products')
      .then(res => res.json())
      .then(data => { if (data && data.products) setProducts(data.products); })
      .catch(() => {});
  }, []);

  if (!mounted) return <div className="min-h-screen bg-[#080808] flex items-center justify-center text-white">Caricamento GHEP 420...</div>;

  const submitOrder = (e) => {
    e.preventDefault();
    if (!selectedProduct) return alert('Seleziona un prodotto');
    const ord = {
      id: `GH-00${orders.length + 1}`,
      time: `Inviato alle ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
      items: `1 × ${selectedProduct.name} (€ ${selectedAmount})`,
      total: `€ ${selectedAmount}`
    };
    setOrders([ord, ...orders]);
    setSelectedProduct(null);
    setActiveTab('orders');
  };

  return (
    <div className="min-h-screen pb-16">
      <header className="sticky top-0 z-40 glass-panel border-b px-5 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => { setActiveTab('orders'); setActiveChatOrder(null); }}>
          <Sparkles className="w-5 h-5 text-[#C5A059]" />
          <span className="text-lg font-light tracking-wider">GHEP <strong className="text-[#C5A059]">420</strong></span>
        </div>
        <nav className="flex items-center gap-2">
          <button onClick={() => { setActiveTab('orders'); setActiveChatOrder(null); }} className={`px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 ${activeTab === 'orders' ? 'btn-accent' : 'text-[#999]'}`}>
            <ShoppingBag className="w-4 h-4" /> Ordini
          </button>
          <button onClick={() => { setActiveTab('new'); setActiveChatOrder(null); }} className={`px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 ${activeTab === 'new' ? 'btn-accent' : 'text-[#999]'}`}>
            <PlusCircle className="w-4 h-4" /> Nuovo
          </button>
        </nav>
      </header>

      <main className="max-w-2xl mx-auto p-5 space-y-6">
        {activeTab === 'orders' && !activeChatOrder && (
          <div className="space-y-4">
            <h1 className="text-2xl font-light">I miei ordini</h1>
            {orders.map(ord => (
              <div key={ord.id} className="glass-panel p-5 rounded-2xl space-y-3">
                <div className="flex justify-between items-center">
                  <h2 className="font-medium">{ord.id}</h2>
                  <span className="text-xs text-[#888]">{ord.time}</span>
                </div>
                <div className="py-2 border-t border-b border-white/10 text-sm flex justify-between">
                  <span>{ord.items}</span>
                  <span className="text-[#C5A059] font-bold">{ord.total}</span>
                </div>
                <button onClick={() => setActiveChatOrder(ord)} className="btn-accent w-full py-2.5 rounded-xl text-xs flex items-center justify-center gap-2">
                  <MessageSquare className="w-4 h-4" /> Apri Chat
                </button>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'new' && (
          <form onSubmit={submitOrder} className="space-y-6">
            <h1 className="text-2xl font-light">Nuovo Ordine</h1>
            <div className="space-y-3">
              <label className="text-xs uppercase text-[#aaa] font-semibold">1. Seleziona Prodotto</label>
              <div className="grid grid-cols-2 gap-3">
                {products.map(p => {
                  const sel = selectedProduct?.id === p.id;
                  return (
                    <div key={p.id} onClick={() => setSelectedProduct(p)} className={`glass-panel p-3.5 rounded-xl cursor-pointer flex items-center gap-3 border ${sel ? 'border-[#C5A059] bg-[#C5A059]/10' : 'border-white/10'}`}>
                      <img src={p.image} alt={p.name} className="w-12 h-12 rounded-lg object-cover" />
                      <div>
                        <p className="font-medium text-sm">{p.name}</p>
                        <p className="text-xs text-[#C5A059]">{p.price}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-xs uppercase text-[#aaa] font-semibold">2. Scegli Importo</label>
              <div className="grid grid-cols-4 gap-2">
                {amounts.map(amt => (
                  <button key={amt} type="button" onClick={() => setSelectedAmount(amt)} className={`py-2.5 rounded-xl text-xs font-mono font-bold border ${selectedAmount === amt ? 'btn-accent border-transparent' : 'glass-panel border-white/10 text-[#ccc]'}`}>
                    € {amt}
                  </button>
                ))}
              </div>
            </div>

            <button type="submit" className="btn-accent w-full py-3.5 rounded-xl text-xs uppercase tracking-wider">
              Invia Ordine (€ {selectedAmount})
            </button>
          </form>
        )}

        {activeTab === 'orders' && activeChatOrder && (
          <div className="glass-panel rounded-2xl flex flex-col h-[70vh] overflow-hidden">
            <div className="p-4 border-b border-white/10 flex items-center gap-3">
              <button onClick={() => setActiveChatOrder(null)} className="p-2 rounded-xl bg-white/5"><ArrowLeft className="w-4 h-4" /></button>
              <h3 className="text-sm font-medium">Chat Ordine {activeChatOrder.id}</h3>
            </div>
            <div className="flex-1 p-4 overflow-y-auto space-y-3">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.sender === 'cliente' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`p-3 rounded-2xl text-xs max-w-[80%] ${m.sender === 'cliente' ? 'bg-[#C5A059] text-black font-medium' : 'bg-white/10'}`}>
                    {m.text}
                  </div>
                </div>
              ))}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); if(!newMsg.trim())return; setMessages([...messages, {sender:'cliente', text:newMsg, time:'12:30'}]); setNewMsg(''); }} className="p-3 border-t border-white/10 flex gap-2">
              <input type="text" value={newMsg} onChange={e => setNewMsg(e.target.value)} placeholder="Scrivi messaggio..." className="flex-1 bg-black/30 border border-white/15 rounded-xl px-4 py-2.5 text-xs outline-none" />
              <button type="submit" className="btn-accent p-2.5 rounded-xl"><Send className="w-4 h-4" /></button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
