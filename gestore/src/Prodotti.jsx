import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import ProdottoEditor from "./ProdottoEditor";
import { api } from "./api";
import { eur, load, pulisci, save } from "./fmt";

const CACHE = "ghep-g-catalogo";

export default function Prodotti({ onLogout }) {
  const [lista, setLista] = useState(() => load(CACHE, []));
  const [editor, setEditor] = useState(null); // null = chiuso, {} = nuovo, prodotto = modifica
  const [errore, setErrore] = useState(null);
  const [delId, setDelId] = useState(null);
  const delTimer = useRef(null);

  const aggiorna = (fn) => setLista((p) => { const n = fn(p); save(CACHE, n); return n; });

  const carica = useCallback(async () => {
    try {
      const d = await api("/api/gestore/products");
      setLista(d);
      save(CACHE, d);
      setErrore(null);
    } catch (e) {
      if (e.status === 401) onLogout();
      else setErrore(e.message);
    }
  }, [onLogout]);

  useEffect(() => { carica(); }, [carica]);

  const toggle = async (p) => {
    aggiorna((l) => l.map((x) => (x.id === p.id ? { ...x, disponibile: !x.disponibile } : x)));
    try {
      await api(`/api/gestore/products/${p.id}`, { method: "PUT", body: JSON.stringify({ disponibile: !p.disponibile }) });
    } catch (e) { setErrore(e.message); carica(); }
  };

  // Eliminazione in due tocchi, senza finestre di conferma
  const elimina = async (p) => {
    if (delId !== p.id) {
      setDelId(p.id);
      clearTimeout(delTimer.current);
      delTimer.current = setTimeout(() => setDelId(null), 3000);
      return;
    }
    setDelId(null);
    aggiorna((l) => l.filter((x) => x.id !== p.id));
    try { await api(`/api/gestore/products/${p.id}`, { method: "DELETE" }); } catch (e) { setErrore(e.message); carica(); }
  };

  const salvato = (p) => {
    aggiorna((l) => (l.some((x) => x.id === p.id) ? l.map((x) => (x.id === p.id ? p : x)) : [...l, p]));
    setEditor(null);
  };

  return (
    <div className="wrap">
      <div className="sezione-head">
        <h2>Catalogo</h2>
        <button className="btn" onClick={() => setEditor({})}>+ Nuovo prodotto</button>
      </div>
      {errore && <p className="err">{errore}</p>}
      {lista.length === 0 && <p className="vuoto">Nessun prodotto. Aggiungine uno.</p>}

      <AnimatePresence initial={false}>
        {lista.map((p) => (
          <motion.div key={p.id} layout className={`prod ${p.disponibile ? "" : "off"}`} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 40 }} transition={{ type: "spring", stiffness: 320, damping: 30 }}>
            <button className="th" onClick={() => setEditor(p)} aria-label="Modifica">
              {p.immagine ? <img src={p.immagine} alt="" /> : "G"}
            </button>
            <div className="info" onClick={() => setEditor(p)}>
              <h3>{pulisci(p.nome)}</h3>
              <div className="mini">
                {p.grammature.length === 0 && <small>Nessun prezzo</small>}
                {p.grammature.map((g) => <span key={g.label} className="mini-chip">{g.prezzo > 0 ? eur(g.prezzo) : g.label}</span>)}
              </div>
              {p.tipi.length > 0 && <small>Tipi: {p.tipi.join(", ")}</small>}
            </div>
            <div className="az">
              <button className={`switch ${p.disponibile ? "on" : ""}`} role="switch" aria-checked={p.disponibile} onClick={() => toggle(p)} title={p.disponibile ? "Visibile ai clienti" : "Nascosto"}>
                <span />
              </button>
              <button className="btn sec sm" onClick={() => setEditor(p)}>Modifica</button>
              <button className={`btn danger sm ${delId === p.id ? "conferma" : ""}`} onClick={() => elimina(p)}>{delId === p.id ? "Conferma?" : "Elimina"}</button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {editor && <ProdottoEditor key={editor.id || "nuovo"} prodotto={editor.id ? editor : null} onChiudi={() => setEditor(null)} onSalvato={salvato} />}
      </AnimatePresence>
    </div>
  );
}
