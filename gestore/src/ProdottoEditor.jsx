import React, { useRef, useState } from "react";
import { motion } from "framer-motion";
import { api } from "./api";
import { comprimiImmagine } from "./compress";

export default function ProdottoEditor({ prodotto, onChiudi, onSalvato }) {
  const nuovo = !prodotto;
  const [f, setF] = useState(() =>
    prodotto
      ? {
          ...prodotto,
          tipi: prodotto.tipi.length ? prodotto.tipi : [""],
          grammature: prodotto.grammature.length ? prodotto.grammature : [{ label: "", prezzo: 0 }],
        }
      : { nome: "", descrizione: "", immagine: "", disponibile: true, tipi: [""], grammature: [{ label: "", prezzo: 0 }] }
  );
  const [errore, setErrore] = useState(null);
  const [salvo, setSalvo] = useState(false);
  const file = useRef(null);

  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const setTipo = (i, v) => set("tipi", f.tipi.map((t, j) => (j === i ? v : t)));
  const setGram = (i, k, v) => set("grammature", f.grammature.map((g, j) => (j === i ? { ...g, [k]: v } : g)));

  const scegliFoto = async (e) => {
    const x = e.target.files[0];
    e.target.value = "";
    if (!x) return;
    try { set("immagine", await comprimiImmagine(x)); setErrore(null); } catch (err) { setErrore(err.message); }
  };

  const salva = async (e) => {
    e.preventDefault();
    setSalvo(true);
    setErrore(null);
    const body = {
      ...f,
      tipi: f.tipi.map((s) => s.trim()).filter(Boolean),
      grammature: f.grammature.filter((g) => g.label.trim()).map((g) => ({ label: g.label.trim(), prezzo: Number(g.prezzo) || 0 })),
    };
    try {
      await api(nuovo ? "/api/gestore/products" : `/api/gestore/products/${prodotto.id}`, {
        method: nuovo ? "POST" : "PUT",
        body: JSON.stringify(body),
      });
      onSalvato();
    } catch (err) {
      setErrore(err.message);
      setSalvo(false);
    }
  };

  return (
    <>
      <motion.div className="overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onChiudi} />
      <motion.form className="modal" onSubmit={salva} initial={{ opacity: 0, y: "-46%", x: "-50%" }} animate={{ opacity: 1, y: "-50%", x: "-50%" }} exit={{ opacity: 0 }}>
        <h2>{nuovo ? "Nuovo prodotto" : "Modifica prodotto"}</h2>

        <div>
          <div className="lbl">Nome prodotto</div>
          <input type="text" value={f.nome} onChange={(e) => set("nome", e.target.value)} required maxLength={80} />
        </div>

        <div>
          <div className="lbl">Descrizione (facoltativa)</div>
          <textarea rows={2} value={f.descrizione} onChange={(e) => set("descrizione", e.target.value)} maxLength={400} />
        </div>

        <div>
          <div className="lbl">Foto</div>
          <div className="foto-ed">
            <div className="th">{f.immagine ? <img src={f.immagine} alt="" /> : "Nessuna foto"}</div>
            <div style={{ display: "grid", gap: 8 }}>
              <input ref={file} type="file" accept="image/*" hidden onChange={scegliFoto} />
              <button type="button" className="btn sec sm" onClick={() => file.current.click()}>{f.immagine ? "Cambia foto" : "Carica foto"}</button>
              {f.immagine && <button type="button" className="btn danger sm" onClick={() => set("immagine", "")}>Rimuovi</button>}
            </div>
          </div>
        </div>

        <div>
          <div className="lbl">Tipi disponibili</div>
          {f.tipi.map((t, i) => (
            <div className="riga-ed" key={i}>
              <input type="text" placeholder="Nome tipo" value={t} onChange={(e) => setTipo(i, e.target.value)} maxLength={40} />
              <button type="button" className="x" onClick={() => set("tipi", f.tipi.filter((_, j) => j !== i))}>×</button>
            </div>
          ))}
          <button type="button" className="btn sec sm" onClick={() => set("tipi", [...f.tipi, ""])}>+ Aggiungi tipo</button>
        </div>

        <div>
          <div className="lbl">Grammature e prezzo (€, 0 = non mostrare)</div>
          {f.grammature.map((g, i) => (
            <div className="riga-ed" key={i}>
              <input type="text" placeholder="Es. grammatura" value={g.label} onChange={(e) => setGram(i, "label", e.target.value)} maxLength={30} />
              <input type="number" min="0" step="0.01" value={g.prezzo} onChange={(e) => setGram(i, "prezzo", e.target.value)} />
              <button type="button" className="x" onClick={() => set("grammature", f.grammature.filter((_, j) => j !== i))}>×</button>
            </div>
          ))}
          <button type="button" className="btn sec sm" onClick={() => set("grammature", [...f.grammature, { label: "", prezzo: 0 }])}>+ Aggiungi grammatura</button>
        </div>

        <label className="check">
          <input type="checkbox" checked={f.disponibile} onChange={(e) => set("disponibile", e.target.checked)} />
          Visibile ai clienti
        </label>

        {errore && <p className="err">{errore}</p>}
        <div className="modal-foot">
          <button type="button" className="btn sec" onClick={onChiudi}>Annulla</button>
          <button className="btn" disabled={salvo}>{salvo ? "Salvataggio…" : "Salva"}</button>
        </div>
      </motion.form>
    </>
  );
}
