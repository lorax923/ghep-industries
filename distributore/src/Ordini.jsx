import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion } from "framer-motion";
import Chat from "./Chat";
import usePoll from "./usePoll";
import { api } from "./api";
import { beep, setBadge, showLocal } from "./notify";
import { eur, load, ora, save } from "./fmt";

const STATI = ["in attesa", "confermato", "in preparazione", "pronto", "consegnato", "annullato"];
const FILTRI = [...STATI, "tutti"];
const CACHE = "ghep-g-ordini";
const PROMEMORIA_MS = 3 * 60 * 1000;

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
  const cache = useRef(load(CACHE, null));
  const [ordini, setOrdini] = useState(cache.current || []);
  const [filtro, setFiltro] = useState("in attesa");
  const [chatId, setChatId] = useState(null);
  const [nuovi, setNuovi] = useState(() => new Set());
  const [toast, setToast] = useState(null);
  const [errore, setErrore] = useState(null);
  const noti = useRef(cache.current ? new Set(cache.current.map((o) => o.id)) : null);
  const unread = useRef({});
  const chatRef = useRef(null);
  const ultimoPromemoria = useRef(0);
  chatRef.current = chatId;

  const carica = useCallback(async () => {
    try {
      const data = await api("/api/gestore/orders");
      const prev = noti.current;
      if (prev) {
        const freschi = data.filter((o) => !prev.has(o.id));
        const messaggi = data.filter((o) => o.id !== chatRef.current && (o.nonLettiGestore || 0) > (unread.current[o.id] || 0));
        if (freschi.length) {
          setNuovi((p) => new Set([...p, ...freschi.map((o) => o.id)]));
          const t = freschi.length === 1 ? `Nuovo ordine ${freschi[0].id} da ${freschi[0].cliente}` : `${freschi.length} nuovi ordini`;
          setToast(t);
          if (document.hidden) showLocal("GHEP 420", t, `ordine-${freschi[0].id}`);
        } else if (messaggi.length) {
          const t = `Nuovo messaggio da ${messaggi[0].cliente}`;
          setToast(t);
          if (document.hidden) showLocal("GHEP 420", t, `chat-${messaggi[0].id}`);
        }
        if (freschi.length || messaggi.length) beep();
      }
      data.forEach((o) => { unread.current[o.id] = o.nonLettiGestore || 0; });
      noti.current = new Set(data.map((o) => o.id));
      setOrdini(data);
      save(CACHE, data);
      setErrore(null);

      // Promemoria: finché ci sono ordini in attesa, ti ricorda ogni 3 minuti
      const attesa = data.filter((o) => o.stato === "in attesa").length;
      if (attesa > 0 && Date.now() - ultimoPromemoria.current > PROMEMORIA_MS) {
        if (ultimoPromemoria.current) {
          beep();
          if (document.hidden) showLocal("GHEP 420", `Hai ${attesa} ${attesa === 1 ? "ordine" : "ordini"} in attesa`, "promemoria");
        }
        ultimoPromemoria.current = Date.now();
      }
      if (attesa === 0) ultimoPromemoria.current = 0;
    } catch (e) {
      if (e.status === 401) onLogout();
      else setErrore(e.message);
    }
  }, [onLogout]);

  usePoll(carica, 3500, 20000);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(t);
  }, [toast]);

  const inAttesa = ordini.filter((o) => o.stato === "in attesa").length;
  const nonLetti = ordini.reduce((s, o) => s + (o.nonLettiGestore || 0), 0);

  useEffect(() => {
    document.title = inAttesa + nonLetti > 0 ? `(${inAttesa + nonLetti}) GHEP 420 · Gestione` : "GHEP 420 · Gestione";
    setBadge(inAttesa + nonLetti);
  }, [inAttesa, nonLetti]);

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
  const ordineChat = ordini.find((o) => o.id === chatId);

  return (
    <div className="wrap">
      <div className="sezione-head"><h2>Ordini</h2></div>
      {errore && <p className="err">{errore}</p>}

      <div className="stats">
        {[["In attesa", inAttesa], ["Messaggi non letti", nonLetti], ["Ordini totali", ordini.length]].map(([l, v], i) => (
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
            {f === "in attesa" && inAttesa > 0 && <span className="badge">{inAttesa}</span>}
            {filtro === f && <motion.span layoutId="ul-filtri" className="ul" />}
          </button>
        ))}
      </div>

      <AnimatePresence mode="popLayout" initial={false}>
        {visibili.length === 0 ? (
          <motion.p key="vuoto" className="vuoto" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>Nessun ordine in questa vista.</motion.p>
        ) : (
          visibili.map((o) => (
            <motion.div key={o.id} layout className={`ordine ${nuovi.has(o.id) ? "nuovo" : ""}`}
              initial={{ opacity: 0, y: -16, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, x: 60 }} transition={{ type: "spring", stiffness: 320, damping: 30 }}>
              <div className="ordine-head">
                <strong>{o.id}</strong>
                <span className={`pill ${o.stato.replace(/\s+/g, "-")}`}>{o.stato}</span>
              </div>
              <div className="meta">
                Cliente: <strong style={{ color: "var(--ink)" }}>{o.cliente}</strong> · {ora(o.creatoIl)}
                {o.note && <><br />Note: {o.note}</>}
              </div>
              <ul className="righe">
                {o.righe.map((r, i) => (
                  <li key={i}>
                    <span>{r.quantita} × {r.nome} <small>{[r.tipo, r.grammatura].filter(Boolean).join(" · ")}</small></span>
                    {r.prezzo > 0 && <span>{eur(r.prezzo * r.quantita)}</span>}
                  </li>
                ))}
              </ul>
              <div className="stati">
                {STATI.map((s) => (
                  <button key={s} className={`stato ${o.stato === s ? "on" : ""}`} onClick={() => cambiaStato(o.id, s)}>{s}</button>
                ))}
              </div>
              <div className="ordine-foot">
                {o.totale > 0 ? <strong>{eur(o.totale)}</strong> : <span />}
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
        {toast && <motion.div className="toast" style={{ bottom: 76 }} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{toast}</motion.div>}
      </AnimatePresence>
    </div>
  );
}
