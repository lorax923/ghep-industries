import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Chat from "./Chat";

export default function Ordini({ ordini }) {
  const [chatId, setChatId] = useState(null);
  const ordineChat = ordini.find((o) => o.id === chatId);

  return (
    <section>
      <div className="titolo">
        <h2>I miei ordini</h2>
        <p>Gli ordini di oggi e la chat con il gestore. A mezzanotte tutto viene azzerato.</p>
      </div>

      {ordini.length === 0 && <p className="vuoto">Non hai ancora inviato ordini oggi.</p>}

      <AnimatePresence initial={false}>
        {ordini.map((o) => (
          <motion.div key={o.id} className="ordine" layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="ordine-head">
              <strong>{o.id}</strong>
              <span className={`pill ${o.stato.replace(/\s+/g, "-")}`}>{o.stato}</span>
            </div>
            <div className="meta">{new Date(o.creatoIl).toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" })}</div>
            <ul className="righe">
              {o.righe.map((r, i) => (
                <li key={i}>
                  <span>{r.quantita} × {r.nome} <small>{[r.tipo, r.grammatura].filter(Boolean).join(" · ")}</small></span>
                  {r.prezzo > 0 && <span>€ {(r.prezzo * r.quantita).toFixed(2)}</span>}
                </li>
              ))}
            </ul>
            {o.note && <div className="meta">Note: {o.note}</div>}
            <div className="ordine-foot">
              {o.totale > 0 ? <strong>€ {o.totale.toFixed(2)}</strong> : <span />}
              <button className="btn" onClick={() => setChatId(o.id)}>
                Chat{o.nonLettiCliente > 0 && <span className="badge">{o.nonLettiCliente}</span>}
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {ordineChat && <Chat key={ordineChat.id} ordine={ordineChat} onClose={() => setChatId(null)} />}
      </AnimatePresence>
    </section>
  );
}
