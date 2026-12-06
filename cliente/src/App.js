import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Splash from "./Splash";
import Login from "./Login";
import Menu from "./Menu";
import Carrello from "./Carrello";
import Ordini from "./Ordini";
import usePoll from "./usePoll";
import { api, clearSession, getSession } from "./api";
import { load, save } from "./fmt";

export default function App() {
  const [splash, setSplash] = useState(true);
  const [sessione, setSessione] = useState(getSession());
  const [vista, setVista] = useState("menu");
  const [carrello, setCarrello] = useState(() => load("ghep-carrello", []));
  const [aperto, setAperto] = useState(false);
  const [ordini, setOrdini] = useState(() => load("ghep-ordini-cache", []));
  const [erroreSync, setErroreSync] = useState(null);
  const [toast, setToast] = useState(null);
  const noti = useRef({});

  useEffect(() => { save("ghep-carrello", carrello); }, [carrello]);

  const esci = useCallback(() => {
    clearSession();
    setSessione(null);
    setCarrello([]);
    setOrdini([]);
    save("ghep-ordini-cache", []);
    noti.current = {};
  }, []);

  const caricaOrdini = useCallback(async () => {
    if (!sessione) return;
    try {
      const data = await api("/api/orders/mine");
      data.forEach((o) => {
        const prima = noti.current[o.id];
        if (prima !== undefined && o.nonLettiCliente > prima) setToast(`Nuovo messaggio sull'ordine ${o.id}`);
        noti.current[o.id] = o.nonLettiCliente;
      });
      setOrdini(data);
      save("ghep-ordini-cache", data);
      setErroreSync(null);
    } catch (e) {
      if (e.status === 401) esci();
      else if (e.status === 503) setErroreSync(e.message);
    }
  }, [sessione, esci]);

  usePoll(caricaOrdini, 3000, 15000);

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

  const splashEl = (
    <AnimatePresence>{splash && <Splash key="splash" sub="Ordini riservati" onDone={() => setSplash(false)} />}</AnimatePresence>
  );

  if (!sessione) return <>{splashEl}<Login onOk={setSessione} /></>;

  const nCarrello = carrello.reduce((s, r) => s + r.quantita, 0);
  const nonLetti = ordini.reduce((s, o) => s + (o.nonLettiCliente || 0), 0);

  return (
    <>
      {splashEl}
      <header className="top">
        <div className="brand">GHEP <span className="g">420</span></div>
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

      {erroreSync && <div className="banner-err">{erroreSync}</div>}

      <AnimatePresence mode="wait">
        <motion.main key={vista} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
          {vista === "menu" ? <Menu nome={sessione.nome} onAggiungi={aggiungi} /> : <Ordini ordini={ordini} />}
        </motion.main>
      </AnimatePresence>

      <Carrello
        aperto={aperto}
        onChiudi={() => setAperto(false)}
        carrello={carrello}
        onCambia={cambia}
        onSvuota={() => setCarrello([])}
        onOrdineInviato={(o) => { setOrdini((p) => [o, ...p.filter((x) => x.id !== o.id)]); }}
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
