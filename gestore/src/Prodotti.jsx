import React, { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import ProdottoEditor from "./ProdottoEditor";
import { api } from "./api";

export default function Prodotti({ onLogout }) {
  const [lista, setLista] = useState([]);
  const [editor, setEditor] = useState(null); // null = chiuso, {} = nuovo, prodotto = modifica
  const [errore, setErrore] = useState(null);

  const carica = useCallback(async () => {
    try {
      setLista(await api("/api/gestore/products"));
      setErrore(null);
    } catch (e) {
      if (e.status === 401) onLogout();
      else setErrore(e.message);
    }
  }, [onLogout]);

  useEffect(() => { carica(); }, [carica]);

  const esegui = async (fn) => {
    try { await fn(); await carica(); } catch (e) { setErrore(e.message); }
  };

  const toggle = (p) =>
    esegui(() => api(`/api/gestore/products/${p.id}`, { method: "PUT", body: JSON.stringify({ ...p, disponibile: !p.disponibile }) }));
  const elimina = (p) => {
    if (window.confirm(`Eliminare "${p.nome}"?`)) esegui(() => api(`/api/gestore/products/${p.id}`, { method: "DELETE" }));
  };
  const ripristina = () => {
    if (window.confirm("Ripristinare il catalogo iniziale? Tutte le modifiche e le foto andranno perse.")) {
      esegui(() => api("/api/gestore/products/reset", { method: "POST" }));
    }
  };

  return (
    <div className="wrap">
      <div className="sezione-head">
        <h2>Catalogo</h2>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="btn sec sm" onClick={ripristina}>Ripristina iniziale</button>
          <button className="btn" onClick={() => setEditor({})}>+ Nuovo prodotto</button>
        </div>
      </div>
      {errore && <p className="err">⚠ {errore}</p>}
      {lista.length === 0 && <p className="vuoto">Nessun prodotto. Aggiungine uno.</p>}

      <AnimatePresence initial={false}>
        {lista.map((p) => (
          <motion.div key={p.id} layout className={`prod ${p.disponibile ? "" : "off"}`} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <div className="th">{p.immagine ? <img src={p.immagine} alt="" /> : "G"}</div>
            <div className="info">
              <h3>{p.nome}</h3>
              <small>Tipi: {p.tipi.join(", ") || "—"}</small>
              <small>Grammature: {p.grammature.map((g) => g.label + (g.prezzo > 0 ? ` (€${g.prezzo})` : "")).join(", ") || "—"}</small>
              {p.nome.startsWith("⚠️") && <small className="warn">Nome da compilare: premi Modifica</small>}
            </div>
            <div className="az">
              <button className="btn sec sm" onClick={() => toggle(p)}>{p.disponibile ? "Disattiva" : "Attiva"}</button>
              <button className="btn sm" onClick={() => setEditor(p)}>Modifica</button>
              <button className="btn danger sm" onClick={() => elimina(p)}>Elimina</button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {editor && (
          <ProdottoEditor
            key={editor.id || "nuovo"}
            prodotto={editor.id ? editor : null}
            onChiudi={() => setEditor(null)}
            onSalvato={() => { setEditor(null); carica(); }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
