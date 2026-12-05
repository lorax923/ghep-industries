import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion } from "framer-motion";
import Chat from "./Chat";
import { api } from "./api";

const STATI = ["in attesa", "confermato", "in preparazione", "pronto", "consegnato", "annullato"];
const FILTRI = [...STATI, "tutti"];

function Counter({ value }) {
  const [v, setV] = useState(0);
  const prev = useRef(0);
  useEffect(() => {
    const c = animate(prev.current, value, { duration: 0.7, ease: "easeOut", onUpdate: (x) => setV(Math.round(x)) });
    prev.current = value;
    return () => c.stop();
  }, [value]);
  return <span>{v}</span>;
}

export default function Ordini({ onLogout }) {
  const [ordini, setOrdini] = useState([]);
  const [filtro, setFiltro] = useState("in attesa");
  const [chatId, setChatId] = useState(null);
  const [nuovi, setNuovi] = useState(() => new Set());
  const [toast, setToast] = useState(null);
  const [errore, setErrore] = useState(null);
  const noti = useRef(null);

  const carica = useCallback(async () => {
    try {
      const data = await api("/api/gestore/orders");
      if (noti.current) {
        const freschi = data.filter((o) => !noti.current.has(o.id));
        if (freschi.length) {
          setNuovi((p) => new Set([...p, ...freschi.map((o) => o.id)]));
          setToast(`Nuovo ordine ${freschi[0].id} da ${freschi[0].cliente}`);
        }
      }
      noti.current = new Set(data.map((o) => o.id));
      setOrdini(data);
      setErrore(null);
    } catch (e) {
      if (e.status === 401) onLogout();
      else setErrore(e.message);
    }
  }, [onLogout]);

  useEffect(() => {
    carica();
    const t = setInterval(carica, 5000);
    return () => clearInterval(t);
  }, [carica]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(t);
  }, [toast]);

  const cambiaStato = async (id, stato) => {
    setOrdini((p) => p.map((o) => (o.id === id ? { ...o, stato } : o)));
    try {
      await api(`/api/gestore/orders/${id}`, { method: "PATCH", body: JSON.stringify({ stato }) });
    } catch (e) {
      setErrore(e.message);
      carica();
    }
  };

  const visibili = filtro === "tutti" ? ordini : ordini.filter((o) => o.stato === filtro);
  const inAttesa = ordini.filter((o) => o.stato === "in attesa").length;
  const nonLetti = ordini.reduce((s, o) => s + (o.nonLettiGestore || 0), 0);
  const ordineChat = ordini.find((o) => o.id === chatId);

  return (
    <div className="wrap">
      <div className="sezione-head"><h2>Ordini di oggi</h2></div>
      {errore && <p className="err">⚠ {errore}</p>}

      <div className="stats">
        {[["In attesa", inAttesa], ["Messaggi non letti", nonLetti], ["Ordini totali oggi", ordini.length]].map(([l, v], i) => (
          <motion.div key={l} className="stat" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
            <small>{l}</small>
            <div><Counter value={v} /></div>
          </motion.div>
        ))}
      </div>

      <div className="filtri">
        {FILTRI.map((f) => (
          <button key={f} className={`tab ${filtro === f ? "on" : ""}`} onClick={() => setFiltro(f)}>
            {f}
            {filtro === f && <motion.span layoutId="ul-filtri" className="ul" />}
          </button>
        ))}
      </div>

      <AnimatePresence mode="popLayout">
        {visibili.length === 0 ? (
          <motion.p key="vuoto" className="vuoto" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>Nessun ordine in questa vista.</motion.p>
        ) : (
          visibili.map((o) => (
            <motion.div key={o.id} layout className={`ordine ${nuovi.has(o.id) ? "nuovo" : ""}`}
              initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 60 }} transition={{ type: "spring", stiffness: 260, damping: 28 }}>
              <div className="ordine-head">
                <strong>{o.id}</strong>
                <span className={`pill ${o.stato.replace(/\s+/g, "-")}`}>{o.stato}</span>
              </div>
              <div className="meta">
                Cliente: <strong style={{ color: "var(--ink)" }}>{o.cliente}</strong> · {new Date(o.creatoIl).toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" })}
                {o.note && <><br />Note: {o.note}</>}
              </div>
              <ul className="righe">
                {o.righe.map((r, i) => (
                  <li key={i}>
                    <span>{r.quantita} × {r.nome} <small>{[r.tipo, r.grammatura].filter(Boolean).join(" · ")}</small></span>
                    {r.prezzo > 0 && <span>€ {(r.prezzo * r.quantita).toFixed(2)}</span>}
                  </li>
                ))}
              </ul>
              <div className="stati">
                {STATI.map((s) => (
                  <button key={s} className={`stato ${o.stato === s ? "on" : ""}`} onClick={() => cambiaStato(o.id, s)}>{s}</button>
                ))}
              </div>
              <div className="ordine-foot">
                {o.totale > 0 ? <strong>€ {o.totale.toFixed(2)}</strong> : <span />}
                <button className="btn" onClick={() => setChatId(o.id)}>
                  Chat{o.nonLettiGestore > 0 && <span className="badge" style={{ background: "#17140a", color: "var(--gold)" }}>{o.nonLettiGestore}</span>}
                </button>
              </div>
            </motion.div>
          ))
        )}
      </AnimatePresence>

      <AnimatePresence>
        {ordineChat && <Chat key={ordineChat.id} ordine={ordineChat} onClose={() => setChatId(null)} />}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div className="toast" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{toast}</motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
