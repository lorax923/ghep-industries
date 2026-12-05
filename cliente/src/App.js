import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Login from "./Login";
import Menu from "./Menu";
import Carrello from "./Carrello";
import Ordini from "./Ordini";
import { api, clearSession, getSession } from "./api";

export default function App() {
  const [sessione, setSessione] = useState(getSession());
  const [vista, setVista] = useState("menu");
  const [carrello, setCarrello] = useState([]);
  const [aperto, setAperto] = useState(false);
  const [ordini, setOrdini] = useState([]);
  const [toast, setToast] = useState(null);
  const noti = useRef({});

  const esci = useCallback(() => {
    clearSession();
    setSessione(null);
    setCarrello([]);
    setOrdini([]);
    noti.current = {};
  }, []);

  const caricaOrdini = useCallback(async () => {
    try {
      const data = await api("/api/orders/mine");
      data.forEach((o) => {
        const prima = noti.current[o.id];
        if (prima !== undefined && o.nonLettiCliente > prima) setToast(`Nuovo messaggio sull'ordine ${o.id}`);
        noti.current[o.id] = o.nonLettiCliente;
      });
      setOrdini(data);
    } catch (e) {
      if (e.status === 401) esci();
    }
  }, [esci]);

  useEffect(() => {
    if (!sessione) return;
    caricaOrdini();
    const t = setInterval(caricaOrdini, 5000);
    return () => clearInterval(t);
  }, [sessione, caricaOrdini]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  const aggiungi = (product, tipo, grammatura, quantita) =>
    setCarrello((prev) => {
      const key = `${product.id}|${tipo}|${grammatura.label}`;
      const e = prev.find((r) => r.key === key);
      return e
        ? prev.map((r) => (r.key === key ? { ...r, quantita: r.quantita + quantita } : r))
        : [...prev, { key, product: { id: product.id, nome: product.nome }, tipo, grammatura, quantita }];
    });

  const cambia = (key, d) =>
    setCarrello((prev) => prev.map((r) => (r.key === key ? { ...r, quantita: r.quantita + d } : r)).filter((r) => r.quantita > 0));

  if (!sessione) return <Login onOk={setSessione} />;

  const nCarrello = carrello.reduce((s, r) => s + r.quantita, 0);
  const nonLetti = ordini.reduce((s, o) => s + (o.nonLettiCliente || 0), 0);

  return (
    <>
      <header className="top">
        <div className="brand">GHEP<small>INDUSTRIES</small></div>
        <nav className="nav">
          {[["menu", "Menu"], ["ordini", "I miei ordini"]].map(([k, label]) => (
            <button key={k} className={vista === k ? "on" : ""} onClick={() => setVista(k)}>
              {label}
              {k === "ordini" && nonLetti > 0 && <span className="badge">{nonLetti}</span>}
              {vista === k && <motion.span layoutId="ul" className="ul" />}
            </button>
          ))}
          <button className="cart" onClick={() => setAperto(true)}>
            Carrello{nCarrello > 0 && <span className="badge">{nCarrello}</span>}
          </button>
          <button className="exit" onClick={esci}>Esci ({sessione.nome})</button>
        </nav>
      </header>

      <AnimatePresence mode="wait">
        <motion.main key={vista} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
          {vista === "menu" ? (
            <Menu nome={sessione.nome} onAggiungi={aggiungi} />
          ) : (
            <Ordini ordini={ordini} />
          )}
        </motion.main>
      </AnimatePresence>

      <Carrello
        aperto={aperto}
        onChiudi={() => setAperto(false)}
        carrello={carrello}
        onCambia={cambia}
        onSvuota={() => setCarrello([])}
        onVaiOrdini={() => { setAperto(false); setVista("ordini"); caricaOrdini(); }}
        onSessioneScaduta={esci}
      />

      <AnimatePresence>
        {toast && (
          <motion.div className="toast" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
