import React, { useState } from "react";
import { motion } from "framer-motion";
import { eur, pulisci } from "./fmt";

const item = { hidden: { opacity: 0, y: 36 }, show: { opacity: 1, y: 0, transition: { duration: 0.5 } } };

export default function ProductCard({ product, onAggiungi }) {
  const senzaTipi = product.tipi.length === 0;
  const senzaOpz = product.grammature.length === 0;
  const [tipo, setTipo] = useState(product.tipi.length === 1 ? product.tipi[0] : "");
  const [opz, setOpz] = useState(product.grammature.length === 1 ? product.grammature[0] : null);
  const [q, setQ] = useState(1);
  const [fatto, setFatto] = useState(false);

  const pronto = (senzaTipi || tipo) && (senzaOpz || opz);

  const aggiungi = () => {
    onAggiungi({ id: product.id, nome: pulisci(product.nome) }, senzaTipi ? "" : tipo, senzaOpz ? { label: "", prezzo: 0 } : opz, q);
    setFatto(true);
    setQ(1);
    setTimeout(() => setFatto(false), 1200);
  };

  return (
    <motion.article className="card" variants={item}>
      <div className="foto">
        {product.immagine ? <img src={product.immagine} alt={pulisci(product.nome)} /> : <span className="ph">G</span>}
      </div>
      <div className="corpo">
        <h3>{pulisci(product.nome)}</h3>
        {product.descrizione && <p className="desc">{product.descrizione}</p>}

        {!senzaTipi && (
          <div>
            <div className="lbl">Tipo</div>
            <div className="chips">
              {product.tipi.map((t) => (
                <button key={t} className={`chip ${tipo === t ? "on" : ""}`} onClick={() => setTipo(t)}>{t}</button>
              ))}
            </div>
          </div>
        )}

        {!senzaOpz && (
          <div>
            <div className="lbl">Importo</div>
            <div className="chips">
              {product.grammature.map((g) => (
                <button key={g.label} className={`chip ${opz && opz.label === g.label ? "on" : ""}`} onClick={() => setOpz(g)}>
                  {g.label}
                  {g.prezzo > 0 && !g.label.startsWith("€") && <small>{eur(g.prezzo)}</small>}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="riga-add">
          <div className="qty">
            <button onClick={() => setQ(Math.max(1, q - 1))}>−</button>
            <span>{q}</span>
            <button onClick={() => setQ(Math.min(999, q + 1))}>+</button>
          </div>
          <motion.button className="btn" disabled={!pronto} onClick={aggiungi} whileTap={{ scale: 0.96 }}>
            {fatto ? "Aggiunto ✓" : pronto ? "Aggiungi" : "Scegli le opzioni"}
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}
