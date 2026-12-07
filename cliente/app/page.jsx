'use client';
import React, { useState, useEffect, useRef } from 'react';
import {
  ShoppingBag,
  MessageSquare,
  Plus,
  Minus,
  Send,
  CheckCircle2,
  Package,
  Trash2,
  User,
} from 'lucide-react';

export default function ClientePage() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState({});
  const [customAmounts, setCustomAmounts] = useState({});
  const [messages, setMessages] = useState([]);
  const [orders, setOrders] = useState([]);
  const [inputMsg, setInputMsg] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientId, setClientId] = useState('');
  const [note, setNote] = useState('');
  const [activeTab, setActiveTab] = useState('menu'); // 'menu' | 'cart' | 'chat'
  const [sendingOrder, setSendingOrder] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    let cid = localStorage.getItem('ghep_client_id');
    if (!cid) {
      cid = 'cli-' + Math.random().toString(36).substring(2, 8).toUpperCase();
      localStorage.setItem('ghep_client_id', cid);
    }
    setClientId(cid);
    const savedName = localStorage.getItem('ghep_client_name') || '';
    setClientName(savedName);
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 3000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (activeTab === 'chat') {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, activeTab]);

  const fetchData = async () => {
    try {
      const res = await fetch('/api/store', { cache: 'no-store' });
      const json = await res.json();
      if (json.products) setProducts(json.products.filter((p) => p.available));
      if (json.messages) setMessages(json.messages);
      if (json.orders) setOrders(json.orders);
    } catch (e) {
      console.error(e);
    }
  };

  const handleNameChange = (val) => {
    setClientName(val);
    localStorage.setItem('ghep_client_name', val);
  };

  const updateCart = (product, price, delta) => {
    const numPrice = Number(price);
    if (!numPrice || numPrice <= 0) return;
    setCart((prev) => {
      const key = `${product.id}_${numPrice}`;
      const currentQty = prev[key]?.qty || 0;
      const nextQty = Math.max(0, currentQty + delta);
      const copy = { ...prev };
      if (nextQty === 0) {
        delete copy[key];
      } else {
        copy[key] = {
          key,
          productId: product.id,
          name: product.name,
          image: product.image,
          price: numPrice,
          qty: nextQty,
        };
      }
      return copy;
    });
  };

  const addCustomAmount = (product) => {
    const val = Number(customAmounts[product.id]);
    if (!val || val <= 0) return;
    updateCart(product, val, 1);
    setCustomAmounts((prev) => ({ ...prev, [product.id]: '' }));
  };

  const cartItems = Object.values(cart);
  const totalAmount = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const totalCount = cartItems.reduce((sum, item) => sum + item.qty, 0);

  const sendOrder = async () => {
    if (cartItems.length === 0 || sendingOrder) return;
    setSendingOrder(true);
    try {
      const displayName = clientName.trim() || `Cliente ${clientId.replace('cli-', '#')}`;
      const order = {
        id: Date.now().toString(),
        clientId,
        clientName: displayName,
        items: cartItems,
        total: totalAmount,
        note: note.trim(),
        time: new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }),
        status: 'In attesa',
      };

      await fetch('/api/store', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'add_order', order }),
      });

      // Invia anche notifica automatica in chat
      const summary = cartItems.map((i) => `${i.name} (${i.price}€ x${i.qty})`).join(', ');
      await fetch('/api/store', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'add_message',
          message: {
            id: Date.now().toString() + '_ord',
            clientId,
            clientName: displayName,
            sender: 'cliente',
            text: `🛒 Nuovo ordine (${totalAmount}€): ${summary}${note.trim() ? ` — Note: ${note.trim()}` : ''}`,
            time: new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }),
          },
        }),
      });

      setCart({});
      setNote('');
      setOrderSuccess(true);
      setTimeout(() => setOrderSuccess(false), 4000);
      fetchData();
    } finally {
      setSendingOrder(false);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!inputMsg.trim()) return;
    const displayName = clientName.trim() || `Cliente ${clientId.replace('cli-', '#')}`;
    const msg = {
      id: Date.now().toString(),
      clientId,
      clientName: displayName,
      sender: 'cliente',
      text: inputMsg.trim(),
      time: new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }),
    };
    setInputMsg('');
    setMessages((prev) => [...prev, msg]);
    await fetch('/api/store', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'add_message', message: msg }),
    });
    fetchData();
  };

  const myMessages = messages.filter((m) => !m.clientId || m.clientId === clientId);
  const myOrders = orders.filter((o) => o.clientId === clientId);

  return (
    <main className="min-h-screen bg-canvas text-ink pb-24">
      {/* Header */}
      <header className="sticky top-0 bg-panel/95 backdrop-blur border-b border-muted/20 px-4 py-3 z-20">
        <div className="max-w-2xl mx-auto flex justify-between items-center gap-2">
          <div>
            <h1 className="font-extrabold text-lg tracking-tight text-accent">GHEP 420</h1>
            <p className="text-[11px] text-muted">Menu &amp; Chat Diretta</p>
          </div>
          <div className="flex items-center gap-1.5 bg-canvas px-2.5 py-1 rounded-lg border border-muted/20">
            <User size={14} className="text-muted" />
            <input
              type="text"
              value={clientName}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="Il tuo nome..."
              className="bg-transparent text-xs text-ink outline-none w-24 sm:w-32"
            />
          </div>
        </div>
      </header>

      <div className="p-4 max-w-2xl mx-auto">
        {orderSuccess && (
          <div className="mb-4 bg-accent/20 border border-accent text-ink p-3 rounded-xl flex items-center gap-2 text-sm">
            <CheckCircle2 className="text-accent shrink-0" size={18} />
            <span>Ordine inviato! Puoi seguire gli aggiornamenti nella Chat.</span>
          </div>
        )}

        {/* TAB: MENU */}
        {activeTab === 'menu' && (
          <div className="flex flex-col gap-4">
            {products.length === 0 ? (
              <div className="bg-panel p-8 rounded-2xl text-center border border-muted/20">
                <Package className="mx-auto text-muted mb-2" size={32} />
                <p className="text-muted text-sm">Nessun prodotto disponibile al momento.</p>
              </div>
            ) : (
              products.map((p) => {
                const prices = p.prices && p.prices.length > 0 ? p.prices : [5, 10, 15, 20];
                return (
                  <div
                    key={p.id}
                    className="bg-panel rounded-2xl border border-muted/20 overflow-hidden shadow-sm"
                  >
                    {p.image ? (
                      <img
                        src={p.image}
                        alt={p.name}
                        className="w-full h-48 object-cover bg-canvas"
                      />
                    ) : (
                      <div className="w-full h-32 bg-canvas/60 flex items-center justify-center text-muted text-xs">
                        Nessuna foto
                      </div>
                    )}

                    <div className="p-4">
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <h3 className="font-bold text-lg leading-snug">{p.name}</h3>
                          {p.description && (
                            <p className="text-muted text-sm mt-0.5">{p.description}</p>
                          )}
                        </div>
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-accent/15 text-accent font-medium shrink-0">
                          Disponibile
                        </span>
                      </div>

                      {/* Selezione importi (5, 10, 15, 20... €) */}
                      <div className="mt-4">
                        <p className="text-xs text-muted mb-2 font-medium">
                          Scegli importo (€):
                        </p>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {prices.map((price) => {
                            const key = `${p.id}_${price}`;
                            const qty = cart[key]?.qty || 0;
                            return (
                              <div
                                key={price}
                                className={`flex items-center justify-between rounded-xl px-2.5 py-2 border transition ${
                                  qty > 0
                                    ? 'bg-accent/15 border-accent'
                                    : 'bg-canvas border-muted/25'
                                }`}
                              >
                                <span className="font-bold text-sm">{price}€</span>
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => updateCart(p, price, -1)}
                                    disabled={qty === 0}
                                    className="w-6 h-6 rounded-lg bg-panel flex items-center justify-center text-muted hover:text-ink disabled:opacity-30"
                                  >
                                    <Minus size={13} />
                                  </button>
                                  <span className="text-xs font-bold w-4 text-center">{qty}</span>
                                  <button
                                    type="button"
                                    onClick={() => updateCart(p, price, 1)}
                                    className="w-6 h-6 rounded-lg bg-accent text-onaccent flex items-center justify-center font-bold"
                                  >
                                    <Plus size={13} />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {/* Importo personalizzato */}
                        <div className="mt-2.5 flex gap-2">
                          <input
                            type="number"
                            min="1"
                            step="1"
                            placeholder="Altro importo (€)..."
                            value={customAmounts[p.id] || ''}
                            onChange={(e) =>
                              setCustomAmounts((prev) => ({ ...prev, [p.id]: e.target.value }))
                            }
                            className="flex-1 bg-canvas border border-muted/25 rounded-xl px-3 py-1.5 text-xs text-ink outline-none focus:border-accent"
                          />
                          <button
                            type="button"
                            onClick={() => addCustomAmount(p)}
                            className="px-3 py-1.5 rounded-xl bg-muted/20 hover:bg-muted/30 text-xs font-semibold"
                          >
                            + Aggiungi
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* TAB: CARRELLO */}
        {activeTab === 'cart' && (
          <div className="flex flex-col gap-4">
            <div className="bg-panel p-4 rounded-2xl border border-muted/20">
              <h2 className="font-bold text-lg mb-3">Riepilogo Ordine</h2>
              {cartItems.length === 0 ? (
                <p className="text-muted text-sm py-6 text-center">
                  Il carrello è vuoto. Seleziona gli importi dal Menu.
                </p>
              ) : (
                <div className="flex flex-col gap-3">
                  {cartItems.map((item) => (
                    <div
                      key={item.key}
                      className="flex justify-between items-center border-b border-muted/15 pb-3"
                    >
                      <div>
                        <h4 className="font-semibold text-sm">{item.name}</h4>
                        <p className="text-xs text-muted">
                          Taglio da {item.price}€ × {item.qty}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-sm">{item.price * item.qty}€</span>
                        <button
                          onClick={() =>
                            updateCart({ id: item.productId, name: item.name }, item.price, -item.qty)
                          }
                          className="text-red-400 hover:text-red-300 p-1"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))}

                  <div className="pt-1">
                    <label className="text-xs text-muted block mb-1">
                      Note per il gestore (es. zona, orario):
                    </label>
                    <input
                      type="text"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Scrivi eventuali dettagli..."
                      className="w-full bg-canvas border border-muted/25 rounded-xl px-3 py-2 text-sm text-ink outline-none focus:border-accent"
                    />
                  </div>

                  <div className="flex justify-between items-center pt-2 text-base font-extrabold">
                    <span>Totale</span>
                    <span className="text-accent text-xl">{totalAmount}€</span>
                  </div>

                  <button
                    onClick={sendOrder}
                    disabled={sendingOrder}
                    className="w-full mt-2 bg-accent text-onaccent py-3 rounded-xl font-bold text-sm hover:opacity-95 transition disabled:opacity-50"
                  >
                    {sendingOrder ? 'Invio in corso...' : 'Conferma e Invia Ordine'}
                  </button>
                </div>
              )}
            </div>

            {myOrders.length > 0 && (
              <div className="bg-panel p-4 rounded-2xl border border-muted/20">
                <h3 className="font-bold text-sm mb-3 text-muted">I tuoi ordini recenti</h3>
                <div className="flex flex-col gap-2">
                  {myOrders.map((o) => (
                    <div
                      key={o.id}
                      className="bg-canvas p-3 rounded-xl border border-muted/15 flex justify-between items-center text-xs"
                    >
                      <div>
                        <span className="font-bold">{o.total}€</span> ·{' '}
                        <span className="text-muted">{o.time}</span>
                        <p className="text-muted mt-0.5">
                          {o.items.map((i) => `${i.name} (${i.price}€ x${i.qty})`).join(', ')}
                        </p>
                      </div>
                      <span className="px-2 py-1 rounded-lg bg-accent/15 text-accent font-semibold">
                        {o.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB: CHAT */}
        {activeTab === 'chat' && (
          <div className="bg-panel p-4 rounded-2xl border border-muted/20 flex flex-col h-[72vh]">
            <div className="flex justify-between items-center pb-2 mb-2 border-b border-muted/15">
              <h2 className="font-bold text-base">Chat con il Gestore</h2>
              <span className="text-[11px] text-accent">● Online</span>
            </div>

            <div className="flex-1 overflow-y-auto flex flex-col gap-2.5 pr-1">
              {myMessages.length === 0 ? (
                <p className="text-muted text-xs text-center my-auto">
                  Scrivi qui per parlare direttamente con il gestore.
                </p>
              ) : (
                myMessages.map((m, idx) => (
                  <div
                    key={m.id || idx}
                    className={`px-3 py-2 rounded-2xl max-w-[82%] text-sm ${
                      m.sender === 'cliente'
                        ? 'bg-accent text-onaccent self-end rounded-br-sm'
                        : 'bg-canvas border border-muted/20 text-ink self-start rounded-bl-sm'
                    }`}
                  >
                    <p className="whitespace-pre-wrap break-words">{m.text}</p>
                    <span className="text-[10px] opacity-70 block text-right mt-0.5">{m.time}</span>
                  </div>
                ))
              )}
              <div ref={chatEndRef} />
            </div>

            <form onSubmit={sendMessage} className="flex gap-2 mt-3 pt-2 border-t border-muted/15">
              <input
                type="text"
                value={inputMsg}
                onChange={(e) => setInputMsg(e.target.value)}
                placeholder="Scrivi un messaggio..."
                className="flex-1 bg-canvas border border-muted/25 rounded-xl px-3 py-2 text-sm text-ink outline-none focus:border-accent"
              />
              <button
                type="submit"
                className="bg-accent text-onaccent px-4 rounded-xl font-bold flex items-center justify-center"
              >
                <Send size={16} />
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Bottom Navigation Bar */}
      <nav className="fixed bottom-0 inset-x-0 bg-panel/95 backdrop-blur border-t border-muted/20 z-20">
        <div className="max-w-2xl mx-auto grid grid-cols-3 py-2">
          <button
            onClick={() => setActiveTab('menu')}
            className={`flex flex-col items-center gap-1 py-1 text-xs font-semibold ${
              activeTab === 'menu' ? 'text-accent' : 'text-muted'
            }`}
          >
            <Package size={20} />
            <span>Menu</span>
          </button>

          <button
            onClick={() => setActiveTab('cart')}
            className={`flex flex-col items-center gap-1 py-1 text-xs font-semibold relative ${
              activeTab === 'cart' ? 'text-accent' : 'text-muted'
            }`}
          >
            <div className="relative">
              <ShoppingBag size={20} />
              {totalCount > 0 && (
                <span className="absolute -top-1.5 -right-2.5 bg-accent text-onaccent text-[10px] font-extrabold px-1.5 rounded-full">
                  {totalCount}
                </span>
              )}
            </div>
            <span>Carrello {totalAmount > 0 ? `(${totalAmount}€)` : ''}</span>
          </button>

          <button
            onClick={() => setActiveTab('chat')}
            className={`flex flex-col items-center gap-1 py-1 text-xs font-semibold ${
              activeTab === 'chat' ? 'text-accent' : 'text-muted'
            }`}
          >
            <MessageSquare size={20} />
            <span>Chat</span>
          </button>
        </div>
      </nav>
    </main>
  );
}
