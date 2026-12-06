'use client';

import React, { useState, useEffect } from 'react';
import { Sparkles, PackageCheck, Edit3, MessageSquare, ArrowLeft, Send, Trash2, Plus } from 'lucide-react';

export default function GestoreApp() {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState('orders');
  const [activeOrder, setActiveOrder] = useState(null);
  const [messages, setMessages] = useState([
    { sender: 'cliente', text: 'Ciao, ho ordinato GH-002', time: '12:24' }
  ]);
  const [newMsg, setNewMsg] = useState('');

  const [products, setProducts] = useState([
    { id: '1', name: 'Purple', price: '€ 20', image: 'https://images.unsplash.com/photo-1527661591475-527312dd65f5?auto=format&fit=crop&w=400&q=80' },
    { id: '2', name: 'Piatella', price: '€ 20', image: 'https://images.unsplash.com/photo-1603565816030-6b384e95d510?auto=format&fit=crop&w=400&q=80' }
  ]);
  const [newProdName, setNewProdName] = useState('');
  const [newProdPrice, setNewProdPrice] = useState('');

  const presetReplies = ["sono occupato", "vieni a melas", "sto arrivando a melas", "vieni sotto casa"];

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return <div className="min-h-screen bg-[#080808] flex items-center justify-center text-white">Caricamento Gestore...</div>;

  const incomingOrders = [
    { id: 'GH-002', client: 'lollo', time: '12:24', items: '5 × Purple (€ 20)' }
  ];

  return (
    <div className="min-h-screen pb-16">
      <header className="sticky top-0 z-40 glass-panel border-b px-5 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => { setActiveTab('orders'); setActiveOrder(null); }}>
          <Sparkles className="w-5 h-5 text-[#C5A059]" />
          <span className="text-lg font-light tracking-wider">GHEP <strong className="text-[#C5A059]">Gestore</strong></span>
        </div>
        <nav className="flex items-center gap-2">
          <button onClick={() => { setActiveTab('orders'); setActiveOrder(null); }} className={`px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 ${activeTab === 'orders' ? 'btn-accent' : 'text-[#999]'}`}>
            <PackageCheck className="w-4 h-4" /> Ordini
          </button>
          <button onClick={() => { setActiveTab('products'); setActiveOrder(null); }} className={`px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 ${activeTab === 'products' ? 'btn-accent' : 'text-[#999]'}`}>
            <Edit3 className="w-4 h-4" /> Prodotti
          </button>
        </nav>
      </header>

      <main className="max-w-2xl mx-auto p-5 space-y-6">
        {activeTab === 'orders' && !activeOrder && (
          <div className="space-y-4">
            <h1 className="text-2xl font-light">Ordini Ricevuti</h1>
            {incomingOrders.map(ord => (
              <div key={ord.id} className="glass-panel p-5 rounded-2xl space-y-3">
                <div className="flex justify-between items-center">
                  <h2 className="font-medium">{ord.id} — <span className="text-[#C5A059]">{ord.client}</span></h2>
                  <span className="text-xs text-[#888]">{ord.time}</span>
                </div>
                <div className="py-2 border-t border-b border-white/10 text-sm">
                  {ord.items}
                </div>
                <button onClick={() => setActiveOrder(ord)} className="btn-accent w-full py-2.5 rounded-xl text-xs flex items-center justify-center gap-2">
                  <MessageSquare className="w-4 h-4" /> Rispondi in Chat
                </button>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'products' && (
          <div className="space-y-4">
            <h1 className="text-2xl font-light">Gestione Prodotti</h1>
            <form onSubmit={e => { e.preventDefault(); if(!newProdName)return; setProducts([...products, {id: Date.now().toString(), name: newProdName, price: newProdPrice || '€ 20', image: 'https://images.unsplash.com/photo-1527661591475-527312dd65f5?auto=format&fit=crop&w=400&q=80'}]); setNewProdName(''); }} className="glass-panel p-4 rounded-2xl flex gap-2">
              <input type="text" value={newProdName} onChange={e => setNewProdName(e.target.value)} placeholder="Nome prodotto..." className="flex-1 bg-black/30 border border-white/15 rounded-xl px-3 py-2 text-xs outline-none" />
              <input type="text" value={newProdPrice} onChange={e => setNewProdPrice(e.target.value)} placeholder="Prezzo..." className="w-24 bg-black/30 border border-white/15 rounded-xl px-3 py-2 text-xs outline-none" />
              <button type="submit" className="btn-accent px-4 py-2 rounded-xl text-xs"><Plus className="w-4 h-4" /></button>
            </form>
            <div className="space-y-2">
              {products.map(p => (
                <div key={p.id} className="glass-panel p-3 rounded-xl flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    <img src={p.image} alt={p.name} className="w-10 h-10 rounded-lg object-cover" />
                    <div><p className="font-medium">{p.name}</p><p className="text-[#888]">{p.price}</p></div>
                  </div>
                  <button onClick={() => setProducts(products.filter(x => x.id !== p.id))} className="p-2 bg-red-500/10 text-red-400 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'orders' && activeOrder && (
          <div className="glass-panel rounded-2xl flex flex-col h-[70vh] overflow-hidden">
            <div className="p-4 border-b border-white/10 flex items-center gap-3">
              <button onClick={() => setActiveOrder(null)} className="p-2 rounded-xl bg-white/5"><ArrowLeft className="w-4 h-4" /></button>
              <h3 className="text-sm font-medium">Chat con {activeOrder.client} ({activeOrder.id})</h3>
            </div>
            <div className="flex-1 p-4 overflow-y-auto space-y-3">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.sender === 'distributore' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`p-3 rounded-2xl text-xs max-w-[80%] ${m.sender === 'distributore' ? 'bg-[#C5A059] text-black font-medium' : 'bg-white/10'}`}>
                    {m.text}
                  </div>
                </div>
              ))}
            </div>
            <div className="p-2 bg-black/30 border-t border-white/10 flex flex-wrap gap-1.5">
              {presetReplies.map((rep, idx) => (
                <button key={idx} onClick={() => setMessages([...messages, {sender:'distributore', text:rep, time:'12:31'}])} className="px-3 py-1.5 rounded-lg bg-[#C5A059]/15 border border-[#C5A059]/35 text-[#C5A059] text-[11px]">
                  {rep}
                </button>
              ))}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); if(!newMsg.trim())return; setMessages([...messages, {sender:'distributore', text:newMsg, time:'12:32'}]); setNewMsg(''); }} className="p-3 border-t border-white/10 flex gap-2">
              <input type="text" value={newMsg} onChange={e => setNewMsg(e.target.value)} placeholder="Risposta personalizzata..." className="flex-1 bg-black/30 border border-white/15 rounded-xl px-4 py-2.5 text-xs outline-none" />
              <button type="submit" className="btn-accent p-2.5 rounded-xl"><Send className="w-4 h-4" /></button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
