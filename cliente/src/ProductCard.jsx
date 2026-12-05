import React, { useState } from "react";
import { motion } from "framer-motion";

const item = { hidden: { opacity: 0, y: 36 }, show: { opacity: 1, y: 0, transition: { duration: 0.5 } } };

export default function ProductCard({ product, onAggiungi }) {
  const senzaTipi = product.tipi.length === 0;
  const senzaGram = product.grammature.length === 0;
  const [tipo, setTipo] = useState(product.tipi.length === 1 ? product.tipi[0] : "");
  const [gram, setGram] = useState(product.grammature.length === 1 ? product.grammature[0] : null);
  const [q, setQ] = useState(1);
  const [fatto, setFatto] = useState(false);

  const pronto = (senzaTipi || tipo) && (senzaGram || gram);

  const aggiungi = () => {
    onAggiungi(product, senzaTipi ? "" : tipo, senzaGram ? { label: "", prezzo: 0 } : gram, q);
    setFatto(true);
    setQ(1);
    setTimeout(() => setFatto(false), 1200);
  };

  return (
    <motion.article className="card" variants={item}>
      <div className="foto">
        {product.immagine ? <img src={product.immagine} alt={product.nome} /> : <span className="ph">G</span>}
      </div>
      <div className="corpo">
        <h3>{product.nome}</h3>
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

        {!senzaGram && (
          <div>
            <div className="lbl">Grammatura</div>
            <div className="chips">
              {product.grammature.map((g) => (
                <button key={g.label} className={`chip ${gram && gram.label === g.label ? "on" : ""}`} onClick={() => setGram(g)}>
                  {g.label}{g.prezzo > 0 && <small>€ {g.prezzo.toFixed(2)}</small>}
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
            {fatto ? "Aggiunto ✓" : pronto ? "Aggiungi" : "Seleziona le opzioni"}
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}
