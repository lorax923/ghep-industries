import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { api } from "./api";
import { comprimiImmagine } from "./compress";
import usePoll from "./usePoll";
import { ora } from "./fmt";

export default function Chat({ ordine, onClose }) {
  const path = `/api/orders/${ordine.id}/chat`;
  const [msgs, setMsgs] = useState([]);
  const [testo, setTesto] = useState("");
  const [img, setImg] = useState("");
  const [errore, setErrore] = useState(null);
  const [zoom, setZoom] = useState(null);
  const conta = useRef(0); // quanti messaggi del server ho già
  const fine = useRef(null);
  const file = useRef(null);

  const unisci = useCallback((nuovi) => {
    if (!nuovi.length) return;
    setMsgs((p) => {
      const ids = new Set(p.map((m) => m.id));
      const da = nuovi.filter((m) => !ids.has(m.id));
      return da.length ? [...p, ...da] : p;
    });
  }, []);

  const carica = useCallback(async () => {
    const d = await api(`${path}?since=${conta.current}`);
    conta.current = d.total;
    unisci(d.msgs);
  }, [path, unisci]);

  usePoll(carica, 1800, 15000);

  useEffect(() => { if (fine.current) fine.current.scrollIntoView({ behavior: "smooth", block: "end" }); }, [msgs.length]);

  const scegliFoto = async (e) => {
    const f = e.target.files[0];
    e.target.value = "";
    if (!f) return;
    try { setImg(await comprimiImmagine(f)); setErrore(null); } catch (err) { setErrore(err.message); }
  };

  // Invio "ottimistico": il messaggio compare subito, poi viene confermato dal server
  const invia = async (e) => {
    e.preventDefault();
    const t = testo.trim();
    if (!t && !img) return;
    const tmp = { id: "tmp-" + Date.now(), da: "cliente", testo: t, immagine: img, ts: new Date().toISOString(), pending: true };
    setMsgs((p) => [...p, tmp]);
    setTesto("");
    setImg("");
    setErrore(null);
    try {
      const r = await api(path, { method: "POST", body: JSON.stringify({ testo: t, immagine: tmp.immagine }) });
      if (r.total === conta.current + 1) conta.current = r.total;
      setMsgs((p) => (p.some((m) => m.id === r.msg.id) ? p.filter((m) => m.id !== tmp.id) : p.map((m) => (m.id === tmp.id ? r.msg : m))));
    } catch (err) {
      setMsgs((p) => p.filter((m) => m.id !== tmp.id));
      setTesto(t);
      setImg(tmp.immagine);
      setErrore("Messaggio non inviato: " + err.message);
    }
  };

  return (
    <>
      <motion.div className="overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      <motion.aside className="drawer" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", stiffness: 300, damping: 34 }}>
        <div className="drawer-head">
          <h2>Chat · {ordine.id}</h2>
          <button className="close" onClick={onClose} aria-label="Chiudi">×</button>
        </div>

        <div className="chat-msgs">
          {msgs.length === 0 && <p className="vuoto">Nessun messaggio. Scrivi al gestore.</p>}
          <AnimatePresence initial={false}>
            {msgs.map((m) => (
              <motion.div
                key={m.id}
                layout="position"
                className={`bolla ${m.da === "cliente" ? "io" : "altro"} ${m.pending ? "pending" : ""}`}
                initial={{ opacity: 0, y: 14, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
              >
                {m.immagine && <img src={m.immagine} alt="Allegato" onClick={() => setZoom(m.immagine)} />}
                {m.testo}
                <time>{m.pending ? "invio…" : ora(m.ts)}</time>
              </motion.div>
            ))}
          </AnimatePresence>
          <div ref={fine} />
        </div>

        <form className="chat-input" onSubmit={invia}>
          {img && (
            <div className="anteprima">
              <img src={img} alt="Anteprima" />
              <button type="button" onClick={() => setImg("")}>×</button>
            </div>
          )}
          {errore && <p className="err">{errore}</p>}
          <div className="riga-i">
            <input ref={file} type="file" accept="image/*" hidden onChange={scegliFoto} />
            <button type="button" className="icona" onClick={() => file.current.click()} aria-label="Allega foto">📷</button>
            <input type="text" placeholder="Scrivi un messaggio…" value={testo} onChange={(e) => setTesto(e.target.value)} maxLength={1000} />
            <button className="btn gold">Invia</button>
          </div>
        </form>
      </motion.aside>
      {zoom && <div className="zoom" onClick={() => setZoom(null)}><img src={zoom} alt="Ingrandimento" /></div>}
    </>
  );
}
