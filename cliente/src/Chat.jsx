import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { api } from "./api";
import { comprimiImmagine } from "./compress";

export default function Chat({ ordine, onClose }) {
  const path = `/api/orders/${ordine.id}/chat`;
  const [msgs, setMsgs] = useState([]);
  const [testo, setTesto] = useState("");
  const [img, setImg] = useState("");
  const [invio, setInvio] = useState(false);
  const [errore, setErrore] = useState(null);
  const [zoom, setZoom] = useState(null);
  const fine = useRef(null);
  const file = useRef(null);

  useEffect(() => {
    let vivo = true;
    const carica = () => api(path).then((d) => vivo && setMsgs(d)).catch(() => {});
    carica();
    const t = setInterval(carica, 3000);
    return () => { vivo = false; clearInterval(t); };
  }, [path]);

  useEffect(() => { if (fine.current) fine.current.scrollIntoView({ behavior: "smooth" }); }, [msgs.length]);

  const scegliFoto = async (e) => {
    const f = e.target.files[0];
    e.target.value = "";
    if (!f) return;
    try { setImg(await comprimiImmagine(f)); setErrore(null); } catch (err) { setErrore(err.message); }
  };

  const invia = async (e) => {
    e.preventDefault();
    if (!testo.trim() && !img) return;
    setInvio(true);
    try {
      const m = await api(path, { method: "POST", body: JSON.stringify({ testo, immagine: img }) });
      setMsgs((p) => [...p, m]);
      setTesto("");
      setImg("");
      setErrore(null);
    } catch (err) {
      setErrore(err.message);
    } finally {
      setInvio(false);
    }
  };

  return (
    <>
      <motion.div className="overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      <motion.aside className="drawer" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", stiffness: 280, damping: 32 }}>
        <div className="drawer-head">
          <h2>Chat · {ordine.id}</h2>
          <button className="close" onClick={onClose} aria-label="Chiudi">×</button>
        </div>

        <div className="chat-msgs">
          {msgs.length === 0 && <p className="vuoto">Nessun messaggio. Scrivi al gestore.</p>}
          {msgs.map((m) => (
            <motion.div key={m.id} className={`bolla ${m.da === "cliente" ? "io" : "altro"}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              {m.immagine && <img src={m.immagine} alt="Allegato" onClick={() => setZoom(m.immagine)} />}
              {m.testo}
              <time>{new Date(m.ts).toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" })}</time>
            </motion.div>
          ))}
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
            <button className="btn gold" disabled={invio}>Invia</button>
          </div>
        </form>
      </motion.aside>
      {zoom && <div className="zoom" onClick={() => setZoom(null)}><img src={zoom} alt="Ingrandimento" /></div>}
    </>
  );
}
