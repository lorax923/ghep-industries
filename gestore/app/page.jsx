'use client';

import React, { useState } from 'react';

export default function GestoreApp() {
  const [orders, setOrders] = useState([
    { id: 'GH-001', client: 'lollo', item: '5 × Purple (€ 20)', status: 'In attesa' }
  ]);

  const updateStatus = (id, newStatus) => {
    setOrders(orders.map(o => o.id === id ? {...o, status: newStatus} : o));
  };

  return (
    <main className="max-w-md mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-light text-amber-500">GHEP 420 — Gestore</h1>

      <div className="space-y-3">
        <h2 className="text-sm uppercase text-neutral-400 font-semibold">Ordini Ricevuti</h2>
        {orders.map((ord) => (
          <div key={ord.id} className="bg-neutral-900 p-4 rounded-xl border border-neutral-800 space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="font-medium">{ord.id} — {ord.client}</span>
              <span className="text-amber-500">{ord.status}</span>
            </div>
            <p className="text-neutral-300">{ord.item}</p>
            <div className="flex gap-2 pt-2">
              <button onClick={() => updateStatus(ord.id, 'Accettato')} className="flex-1 bg-amber-500 text-black py-2 rounded-lg font-medium text-xs">
                Accetta
              </button>
              <button onClick={() => updateStatus(ord.id, 'Completato')} className="flex-1 bg-neutral-800 text-white py-2 rounded-lg font-medium text-xs">
                Completato
              </button>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
