import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import ProductCard from "./ProductCard";
import { api } from "./api";
import { load, save } from "./fmt";

const container = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };

export default function Menu({ nome, onAggiungi }) {
  const [prodotti, setProdotti] = useState(() => load("ghep-menu-cache", null));
  const [errore, setErrore] = useState(null);

  useEffect(() => {
    let vivo = true;
    api("/api/products")
      .then((d) => { if (vivo) { setProdotti(d); save("ghep-menu-cache", d); setErrore(null); } })
      .catch((e) => { if (vivo) setErrore(e.message); });
    return () => { vivo = false; };
  }, []);

  return (
    <section>
      <div className="titolo">
        <h2>Menu</h2>
        <p>Benvenuto, {nome}. Scegli il prodotto e l'importo.</p>
      </div>
      {errore && !prodotti && <p className="err">{errore}</p>}
      {!prodotti && !errore && <div className="grid">{[1, 2, 3].map((i) => <div key={i} className="skeleton" />)}</div>}
      {prodotti && prodotti.length === 0 && <p className="vuoto">Nessun prodotto disponibile al momento.</p>}
      {prodotti && prodotti.length > 0 && (
        <motion.div className="grid" variants={container} initial="hidden" animate="show">
          {prodotti.map((p) => <ProductCard key={p.id} product={p} onAggiungi={onAggiungi} />)}
        </motion.div>
      )}
    </section>
  );
}
