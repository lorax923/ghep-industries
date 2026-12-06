'use client';

import React, { useState } from 'react';

export default function ClienteApp() {
  const [order, setOrder] = useState('');
  const [orders, setOrders] = useState(['5 × Purple (€ 20)']);

  const handleSend = (e) => {
    e.preventDefault();
    if (!order.trim()) return;
    setOrders([order, ...orders]);
    setOrder('');
  };

  return (
    <main className="max-w-md mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-light text-amber-500">GHEP 420 — Area Clienti</h1>
      
      <form onSubmit={handleSend} className="space-y-3 bg-neutral-900 p-4 rounded-xl border border-neutral-800">
        <label className="text-xs uppercase text-neutral-400">Nuovo Ordine</label>
        <input 
          type="text" 
          value={order} 
          onChange={(e) => setOrder(e.target.value)} 
          placeholder="Es. 3 × Purple (€ 20)..." 
          className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-3 text-sm text-white outline-none"
        />
        <button type="submit" className="w-full bg-amber-500 text-black font-semibold py-3 rounded-lg text-sm">
          Invia Ordine
        </button>
      </form>

      <div className="space-y-3">
        <h2 className="text-sm uppercase text-neutral-400 font-semibold">I tuoi ordini</h2>
        {orders.map((item, idx) => (
          <div key={idx} className="bg-neutral-900 p-4 rounded-xl border border-neutral-800 text-sm">
            {item}
          </div>
        ))}
      </div>
    </main>
  );
}
