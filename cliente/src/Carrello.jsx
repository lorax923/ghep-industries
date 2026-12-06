import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { api } from "./api";
import { eur } from "./fmt";

function Spunta() {
  return (
    <svg viewBox="0 0 52 52">
      <motion.circle cx="26" cy="26" r="23" fill="none" stroke="#a8843f" strokeWidth="2.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6 }} />
      <motion.path d="M14 27 l8 8 l16 -17" fill="none" stroke="#a8843f" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, delay: 0.5 }} />
    </svg>
  );
}

export default function Carrello({ aperto, onChiudi, carrello, onCambia, onSvuota, onOrdineInviato, onVaiOrdini, onSessioneScaduta }) {
  const [note, setNote] = useState("");
  const [invio, setInvio] = useState(false);
  const [errore, setErrore] = useState(null);
  const [confermato, setConfermato] = useState(null);

  const totale = carrello.reduce((s, r) => s + r.grammatura.prezzo * r.quantita, 0);

  const chiudi = () => {
    onChiudi();
    setTimeout(() => setConfermato(null), 400);
  };

  const invia = async () => {
    setInvio(true);
    setErrore(null);
    try {
      const o = await api("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          note,
          righe: carrello.map((r) => ({ productId: r.product.id, tipo: r.tipo, grammatura: r.grammatura.label, quantita: r.quantita })),
        }),
      });
      setConfermato(o);
      setNote("");
      onSvuota();
      onOrdineInviato(o);
    } catch (e) {
      if (e.status === 401) onSessioneScaduta();
      else setErrore(e.message);
    } finally {
      setInvio(false);
    }
  };

  return (
    <AnimatePresence>
      {aperto && (
        <>
          <motion.div className="overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={chiudi} />
          <motion.aside className="drawer" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", stiffness: 300, damping: 34 }}>
            <div className="drawer-head">
              <h2>Il tuo ordine</h2>
              <button className="close" onClick={chiudi} aria-label="Chiudi">×</button>
            </div>

            {confermato ? (
              <div className="drawer-body">
                <motion.div className="ok" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <Spunta />
                  <h2>Ordine inviato</h2>
                  <p>Numero ordine <strong>{confermato.id}</strong>. Ti risponderemo a breve nella chat dell'ordine.</p>
                  <button className="btn gold" onClick={onVaiOrdini}>Vai ai miei ordini</button>
                </motion.div>
              </div>
            ) : carrello.length === 0 ? (
              <div className="drawer-body"><p className="vuoto">Il carrello è vuoto.</p></div>
            ) : (
              <>
                <div className="drawer-body">
                  <AnimatePresence initial={false}>
                    {carrello.map((r) => (
                      <motion.div key={r.key} className="riga" layout initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
                        <div>
                          <strong>{r.product.nome}</strong>
                          <small>{[r.tipo, r.grammatura.label].filter(Boolean).join(" · ") || "—"}</small>
                          {r.grammatura.prezzo > 0 && <small>{eur(r.grammatura.prezzo * r.quantita)}</small>}
                        </div>
                        <div className="qty">
                          <button onClick={() => onCambia(r.key, -1)}>−</button>
                          <span>{r.quantita}</span>
                          <button onClick={() => onCambia(r.key, 1)}>+</button>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                  <div style={{ marginTop: 18 }}>
                    <div className="lbl">Note per il gestore (facoltative)</div>
                    <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} />
                  </div>
                </div>
                <div className="drawer-foot">
                  {totale > 0 && <div className="totale"><span>Totale</span><span>{eur(totale)}</span></div>}
                  {errore && <p className="err">{errore}</p>}
                  <motion.button className="btn gold" disabled={invio} onClick={invia} whileTap={{ scale: 0.97 }}>
                    {invio ? "Invio in corso…" : "Invia ordine"}
                  </motion.button>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
