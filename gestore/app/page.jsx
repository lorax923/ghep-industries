'use client';
import React, { useState, useEffect, useRef } from 'react';
import {
  Plus,
  Trash2,
  Edit2,
  MessageSquare,
  Package,
  ShoppingBag,
  Send,
  Lock,
  ImagePlus,
  Check,
  X,
  Eye,
  EyeOff,
} from 'lucide-react';
import { compressImage } from './lib/compress';

export default function GestorePage() {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);

  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [messages, setMessages] = useState([]);
  const [activeTab, setActiveTab] = useState('products'); // 'products' | 'orders' | 'chat'

  // Form prodotto (Aggiunta / Modifica)
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [pricesStr, setPricesStr] = useState('5, 10, 15, 20, 30, 50');
  const [available, setAvailable] = useState(true);
  const [saving, setSaving] = useState(false);

  // Chat gestore
  const [selectedClientId, setSelectedClientId] = useState('all');
  const [inputMsg, setInputMsg] = useState('');
  const chatEndRef = useRef(null);

  useEffect(() => {
    if (sessionStorage.getItem('ghep_admin_unlocked') === '1') {
      setUnlocked(true);
    }
  }, []);

  useEffect(() => {
    if (!unlocked) return;
    fetchData();
    const interval = setInterval(fetchData, 3000);
    return () => clearInterval(interval);
  }, [unlocked]);

  useEffect(() => {
    if (activeTab === 'chat') {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, activeTab, selectedClientId]);

  const handleUnlock = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/store', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'verify_pin', pin: pinInput }),
      });
      const json = await res.json();
      if (json.valid) {
        setUnlocked(true);
        setPinError(false);
        sessionStorage.setItem('ghep_admin_unlocked', '1');
      } else {
        setPinError(true);
      }
    } catch {
      if (pinInput === '1010') {
        setUnlocked(true);
        sessionStorage.setItem('ghep_admin_unlocked', '1');
      } else {
        setPinError(true);
      }
    }
  };

  const fetchData = async () => {
    try {
      const res = await fetch('/api/store', { cache: 'no-store' });
      const json = await res.json();
      if (json.products) setProducts(json.products);
      if (json.orders) setOrders(json.orders);
      if (json.messages) setMessages(json.messages);
    } catch (e) {
      console.error(e);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImage(file, 640, 0.75);
      setImage(compressed);
    } catch {
      const reader = new FileReader();
      reader.onloadend = () => setImage(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const saveProduct = async (e) => {
    e.preventDefault();
    if (!name.trim() || saving) return;
    setSaving(true);
    try {
      const parsedPrices = pricesStr
        .split(',')
        .map((p) => Number(p.trim()))
        .filter((n) => !isNaN(n) && n > 0);
      const finalPrices = parsedPrices.length > 0 ? parsedPrices : [5, 10, 15, 20];

      let updatedProducts = [...products];
      if (editingId) {
        updatedProducts = updatedProducts.map((p) =>
          p.id === editingId
            ? { ...p, name: name.trim(), description: description.trim(), image, prices: finalPrices, available }
            : p
        );
      } else {
        updatedProducts.push({
          id: 'prod-' + Date.now(),
          name: name.trim(),
          description: description.trim(),
          image,
          prices: finalPrices,
          available,
        });
      }

      await fetch('/api/store', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'update_products', products: updatedProducts }),
      });

      resetForm();
      await fetchData();
    } finally {
      setSaving(false);
    }
  };

  const startNewProduct = () => {
    resetForm();
    setShowForm(true);
  };

  const startEdit = (p) => {
    setEditingId(p.id);
    setName(p.name);
    setDescription(p.description || '');
    setImage(p.image || '');
    setPricesStr(p.prices && p.prices.length > 0 ? p.prices.join(', ') : '5, 10, 15, 20');
    setAvailable(p.available !== false);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleAvailability = async (product) => {
    const updatedProducts = products.map((p) =>
      p.id === product.id ? { ...p, available: !p.available } : p
    );
    setProducts(updatedProducts);
    await fetch('/api/store', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'update_products', products: updatedProducts }),
    });
  };

  const deleteProduct = async (id) => {
    if (!confirm('Sei sicuro di voler eliminare questo prodotto?')) return;
    const updatedProducts = products.filter((p) => p.id !== id);
    setProducts(updatedProducts);
    await fetch('/api/store', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'update_products', products: updatedProducts }),
    });
  };

  const resetForm = () => {
    setShowForm(false);
    setEditingId(null);
    setName('');
    setDescription('');
    setImage('');
    setPricesStr('5, 10, 15, 20, 30, 50');
    setAvailable(true);
  };

  const updateOrderStatus = async (orderId, status) => {
    await fetch('/api/store', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'update_order_status', orderId, status }),
    });
    fetchData();
  };

  const deleteOrder = async (orderId) => {
    if (!confirm('Eliminare questo ordine?')) return;
    await fetch('/api/store', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'delete_order', orderId }),
    });
    fetchData();
  };

  // Elenco clienti unici dalle chat
  const uniqueClients = Array.from(
    new Map(
      messages
        .filter((m) => m.clientId)
        .map((m) => [m.clientId, { id: m.clientId, name: m.clientName || m.clientId }])
    ).values()
  );

  const filteredMessages =
    selectedClientId === 'all'
      ? messages
      : messages.filter((m) => m.clientId === selectedClientId || !m.clientId);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!inputMsg.trim()) return;
    const targetClient =
      selectedClientId !== 'all'
        ? selectedClientId
        : uniqueClients[uniqueClients.length - 1]?.id || null;

    const msg = {
      id: Date.now().toString(),
      clientId: targetClient,
      sender: 'gestore',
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

  if (!unlocked) {
    return (
      <main className="min-h-screen bg-canvas text-ink flex items-center justify-center p-4">
        <form
          onSubmit={handleUnlock}
          className="bg-panel border border-muted/20 p-6 rounded-2xl w-full max-w-xs flex flex-col gap-4 text-center"
        >
          <div className="w-12 h-12 rounded-full bg-accent/15 text-accent flex items-center justify-center mx-auto">
            <Lock size={22} />
          </div>
          <div>
            <h1 className="font-bold text-lg">Accesso Gestore</h1>
            <p className="text-xs text-muted mt-0.5">Inserisci il PIN (default: 1010)</p>
          </div>
          <input
            type="password"
            inputMode="numeric"
            maxLength={6}
            value={pinInput}
            onChange={(e) => {
              setPinInput(e.target.value);
              setPinError(false);
            }}
            placeholder="••••"
            className="bg-canvas border border-muted/30 rounded-xl py-2.5 px-4 text-center text-xl tracking-widest font-bold outline-none focus:border-accent"
          />
          {pinError && <p className="text-xs text-red-400">PIN errato. Riprova.</p>}
          <button
            type="submit"
            className="bg-accent text-onaccent py-2.5 rounded-xl font-bold text-sm"
          >
            Sblocca Pannello
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-canvas text-ink pb-24">
      {/* Header */}
      <header className="sticky top-0 bg-panel/95 backdrop-blur border-b border-muted/20 px-4 py-3 z-20">
        <div className="max-w-2xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="font-extrabold text-lg text-accent">GHEP 420 · Gestore</h1>
            <p className="text-[11px] text-muted">Catalogo, Ordini &amp; Chat</p>
          </div>
          {activeTab === 'products' && !showForm && (
            <button
              onClick={startNewProduct}
              className="bg-accent text-onaccent px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5"
            >
              <Plus size={15} /> Nuovo Prodotto
            </button>
          )}
        </div>
      </header>

      <div className="p-4 max-w-2xl mx-auto">
        {/* TAB: PRODOTTI */}
        {activeTab === 'products' && (
          <div className="flex flex-col gap-5">
            {showForm && (
              <form
                onSubmit={saveProduct}
                className="bg-panel p-4 rounded-2xl border border-accent/40 flex flex-col gap-3"
              >
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-base">
                    {editingId ? 'Modifica Prodotto' : 'Aggiungi Prodotto'}
                  </h3>
                  <button type="button" onClick={resetForm} className="text-muted hover:text-ink">
                    <X size={18} />
                  </button>
                </div>

                <div>
                  <label className="text-xs text-muted block mb-1">Nome prodotto *</label>
                  <input
                    type="text"
                    placeholder="Es. Amnesia Haze / Cioccolato..."
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full bg-canvas border border-muted/30 rounded-xl p-2.5 text-sm text-ink outline-none focus:border-accent"
                  />
                </div>

                <div>
                  <label className="text-xs text-muted block mb-1">Descrizione</label>
                  <textarea
                    rows={2}
                    placeholder="Dettagli, aroma, provenienza..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-canvas border border-muted/30 rounded-xl p-2.5 text-sm text-ink outline-none focus:border-accent"
                  />
                </div>

                <div>
                  <label className="text-xs text-muted block mb-1">Foto prodotto</label>
                  <div className="flex items-center gap-3">
                    <label className="cursor-pointer bg-canvas border border-muted/30 hover:border-accent px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2">
                      <ImagePlus size={16} className="text-accent" />
                      <span>{image ? 'Cambia foto' : 'Carica foto'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                    {image && (
                      <div className="relative">
                        <img
                          src={image}
                          alt="Anteprima"
                          className="w-16 h-16 object-cover rounded-xl border border-muted/20"
                        />
                        <button
                          type="button"
                          onClick={() => setImage('')}
                          className="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full p-0.5"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="text-xs text-muted block mb-1">
                    Importi selezionabili in € (separati da virgola)
                  </label>
                  <input
                    type="text"
                    placeholder="5, 10, 15, 20, 30, 50"
                    value={pricesStr}
                    onChange={(e) => setPricesStr(e.target.value)}
                    required
                    className="w-full bg-canvas border border-muted/30 rounded-xl p-2.5 text-sm text-ink outline-none focus:border-accent"
                  />
                </div>

                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={available}
                    onChange={(e) => setAvailable(e.target.checked)}
                    className="accent-emerald-500 w-4 h-4"
                  />
                  <span>Visibile e disponibile nel menu clienti</span>
                </label>

                <div className="flex gap-2 pt-1">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 bg-accent text-onaccent py-2.5 rounded-xl font-bold text-sm"
                  >
                    {saving ? 'Salvataggio...' : editingId ? 'Salva Modifiche' : 'Pubblica Prodotto'}
                  </button>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="bg-muted/20 px-4 rounded-xl text-sm font-semibold"
                  >
                    Annulla
                  </button>
                </div>
              </form>
            )}

            {/* Lista Prodotti */}
            <div className="flex flex-col gap-3">
              <div className="flex justify-between items-center">
                <h2 className="font-bold text-sm text-muted">
                  Catalogo ({products.length} prodotti)
                </h2>
              </div>

              {products.length === 0 ? (
                <div className="bg-panel p-8 rounded-2xl text-center border border-muted/20">
                  <p className="text-muted text-sm mb-3">Nessun prodotto in catalogo.</p>
                  <button
                    onClick={startNewProduct}
                    className="bg-accent text-onaccent px-4 py-2 rounded-xl text-xs font-bold"
                  >
                    + Aggiungi il primo prodotto
                  </button>
                </div>
              ) : (
                products.map((p) => (
                  <div
                    key={p.id}
                    className={`bg-panel p-3.5 rounded-2xl border transition flex justify-between items-center gap-3 ${
                      p.available ? 'border-muted/20' : 'border-muted/10 opacity-60'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {p.image ? (
                        <img
                          src={p.image}
                          alt={p.name}
                          className="w-16 h-16 object-cover rounded-xl shrink-0 bg-canvas"
                        />
                      ) : (
                        <div className="w-16 h-16 bg-canvas rounded-xl flex items-center justify-center text-muted text-xs shrink-0">
                          No foto
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-base truncate">{p.name}</h4>
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                              p.available
                                ? 'bg-accent/15 text-accent'
                                : 'bg-red-500/15 text-red-400'
                            }`}
                          >
                            {p.available ? 'Attivo' : 'Nascosto'}
                          </span>
                        </div>
                        {p.description && (
                          <p className="text-xs text-muted truncate mt-0.5">{p.description}</p>
                        )}
                        <p className="text-xs text-ink/80 mt-1 font-medium">
                          Tagli: {(p.prices || [5, 10, 15, 20]).map((pr) => `${pr}€`).join(' · ')}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => toggleAvailability(p)}
                        title={p.available ? 'Nascondi dal menu' : 'Rendi disponibile'}
                        className="p-2 bg-canvas hover:bg-muted/20 rounded-xl text-muted hover:text-ink"
                      >
                        {p.available ? <Eye size={16} /> : <EyeOff size={16} />}
                      </button>
                      <button
                        onClick={() => startEdit(p)}
                        title="Modifica"
                        className="p-2 bg-canvas hover:bg-muted/20 rounded-xl text-ink"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => deleteProduct(p.id)}
                        title="Elimina"
                        className="p-2 bg-red-500/15 hover:bg-red-500/25 text-red-400 rounded-xl"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB: ORDINI */}
        {activeTab === 'orders' && (
          <div className="flex flex-col gap-3">
            <h2 className="font-bold text-lg">Ordini Ricevuti ({orders.length})</h2>
            {orders.length === 0 ? (
              <div className="bg-panel p-8 rounded-2xl text-center border border-muted/20">
                <p className="text-muted text-sm">Nessun ordine ricevuto al momento.</p>
              </div>
            ) : (
              orders.map((o) => (
                <div
                  key={o.id}
                  className="bg-panel border border-muted/20 p-4 rounded-2xl flex flex-col gap-2.5"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="font-bold text-sm">{o.clientName || 'Cliente'}</span>
                      <span className="text-xs text-muted ml-2">ore {o.time}</span>
                    </div>
                    <span className="text-xs px-2.5 py-1 rounded-full bg-accent/15 text-accent font-bold">
                      {o.status}
                    </span>
                  </div>

                  <ul className="bg-canvas p-3 rounded-xl border border-muted/15 flex flex-col gap-1">
                    {o.items.map((it, idx) => (
                      <li key={idx} className="text-sm flex justify-between">
                        <span>
                          {it.name} <span className="text-muted">({it.price}€)</span> × {it.qty}
                        </span>
                        <span className="font-semibold">{it.price * it.qty}€</span>
                      </li>
                    ))}
                  </ul>

                  {o.note && (
                    <p className="text-xs text-amber-300 bg-amber-500/10 px-3 py-1.5 rounded-lg">
                      Note: {o.note}
                    </p>
                  )}

                  <div className="flex justify-between items-center pt-1">
                    <span className="font-extrabold text-base">
                      Totale: <span className="text-accent">{o.total}€</span>
                    </span>
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => updateOrderStatus(o.id, 'Confermato')}
                        className="px-2.5 py-1.5 rounded-lg bg-accent/20 text-accent text-xs font-bold flex items-center gap-1"
                      >
                        <Check size={13} /> Conferma
                      </button>
                      <button
                        onClick={() => updateOrderStatus(o.id, 'Completato')}
                        className="px-2.5 py-1.5 rounded-lg bg-muted/20 text-ink text-xs font-semibold"
                      >
                        Completato
                      </button>
                      <button
                        onClick={() => deleteOrder(o.id)}
                        className="p-1.5 rounded-lg bg-red-500/15 text-red-400"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB: CHAT */}
        {activeTab === 'chat' && (
          <div className="bg-panel p-4 rounded-2xl border border-muted/20 flex flex-col h-[72vh]">
            <div className="flex flex-wrap justify-between items-center gap-2 pb-2.5 mb-2.5 border-b border-muted/15">
              <h2 className="font-bold text-base">Chat Clienti</h2>
              {uniqueClients.length > 0 && (
                <select
                  value={selectedClientId}
                  onChange={(e) => setSelectedClientId(e.target.value)}
                  className="bg-canvas border border-muted/25 rounded-lg px-2.5 py-1 text-xs text-ink outline-none"
                >
                  <option value="all">Tutte le chat ({uniqueClients.length})</option>
                  {uniqueClients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="flex-1 overflow-y-auto flex flex-col gap-2.5 pr-1">
              {filteredMessages.length === 0 ? (
                <p className="text-muted text-xs text-center my-auto">
                  Nessun messaggio presente.
                </p>
              ) : (
                filteredMessages.map((m, idx) => (
                  <div
                    key={m.id || idx}
                    className={`px-3 py-2 rounded-2xl max-w-[82%] text-sm ${
                      m.sender === 'gestore'
                        ? 'bg-accent text-onaccent self-end rounded-br-sm'
                        : 'bg-canvas border border-muted/20 text-ink self-start rounded-bl-sm'
                    }`}
                  >
                    {m.sender !== 'gestore' && m.clientName && (
                      <span className="text-[10px] font-bold text-accent block mb-0.5">
                        {m.clientName}
                      </span>
                    )}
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
                placeholder="Rispondi al cliente..."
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
            onClick={() => setActiveTab('products')}
            className={`flex flex-col items-center gap-1 py-1 text-xs font-semibold ${
              activeTab === 'products' ? 'text-accent' : 'text-muted'
            }`}
          >
            <Package size={20} />
            <span>Prodotti</span>
          </button>

          <button
            onClick={() => setActiveTab('orders')}
            className={`flex flex-col items-center gap-1 py-1 text-xs font-semibold relative ${
              activeTab === 'orders' ? 'text-accent' : 'text-muted'
            }`}
          >
            <div className="relative">
              <ShoppingBag size={20} />
              {orders.length > 0 && (
                <span className="absolute -top-1.5 -right-2.5 bg-accent text-onaccent text-[10px] font-extrabold px-1.5 rounded-full">
                  {orders.length}
                </span>
              )}
            </div>
            <span>Ordini</span>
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
