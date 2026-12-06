import React, { useRef, useState } from "react";
import { motion } from "framer-motion";
import { api } from "./api";
import { comprimiImmagine } from "./compress";
import { eur, pulisci } from "./fmt";

const RAPIDI = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50];
const ALTRI = [1, 2, 3, 4, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100, 110, 120, 130, 140, 150, 175, 200, 250, 300, 400, 500];
const auto = (p) => `€ ${p}`;

export default function ProdottoEditor({ prodotto, onChiudi, onSalvato }) {
  const nuovo = !prodotto;
  const [nome, setNome] = useState(prodotto ? pulisci(prodotto.nome) : "");
  const [immagine, setImmagine] = useState(prodotto ? prodotto.immagine : "");
  const [disponibile, setDisp] = useState(prodotto ? prodotto.disponibile : true);
  const [tipi, setTipi] = useState(prodotto ? prodotto.tipi : []);
  const [nuovoTipo, setNuovoTipo] = useState("");
  const [prezzi, setPrezzi] = useState(() =>
    prodotto ? prodotto.grammature.map((g) => ({ prezzo: g.prezzo, label: g.label === auto(g.prezzo) ? "" : g.label })) : []
  );
  const [errore, setErrore] = useState(null);
  const [salvo, setSalvo] = useState(false);
  const file = useRef(null);

  const ha = (p) => prezzi.some((x) => x.prezzo === p);
  const toggle = (p) =>
    setPrezzi((cur) => (cur.some((x) => x.prezzo === p) ? cur.filter((x) => x.prezzo !== p) : [...cur, { prezzo: p, label: "" }].sort((a, b) => a.prezzo - b.prezzo)));
  const setLabel = (p, v) => setPrezzi((cur) => cur.map((x) => (x.prezzo === p ? { ...x, label: v } : x)));

  const aggiungiTipo = () => {
    const t = nuovoTipo.trim();
    if (t && !tipi.includes(t)) setTipi([...tipi, t]);
    setNuovoTipo("");
  };

  const scegliFoto = async (e) => {
    const x = e.target.files[0];
    e.target.value = "";
    if (!x) return;
    try { setImmagine(await comprimiImmagine(x)); setErrore(null); } catch (err) { setErrore(err.message); }
  };

  const salva = async (e) => {
    e.preventDefault();
    if (!nome.trim()) return setErrore("Scrivi il nome del prodotto.");
    setSalvo(true);
    setErrore(null);
    const body = {
      nome: nome.trim(),
      immagine,
      disponibile,
      tipi: nuovoTipo.trim() ? [...tipi, nuovoTipo.trim()] : tipi,
      grammature: prezzi.map((x) => ({ prezzo: x.prezzo, label: x.label.trim() })),
    };
    try {
      const r = await api(nuovo ? "/api/gestore/products" : `/api/gestore/products/${prodotto.id}`, {
        method: nuovo ? "POST" : "PUT",
        body: JSON.stringify(body),
      });
      onSalvato(r);
    } catch (err) {
      setErrore(err.message);
      setSalvo(false);
    }
  };

  const altri = ALTRI.filter((p) => !ha(p));

  return (
    <>
      <motion.div className="overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onChiudi} />
      <div className="modal-wrap" onClick={onChiudi}>
        <motion.form
          className="modal"
          onSubmit={salva}
          onClick={(e) => e.stopPropagation()}
          initial={{ opacity: 0, y: 50, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 30 }}
          transition={{ type: "spring", stiffness: 320, damping: 32 }}
        >
          <h2>{nuovo ? "Nuovo prodotto" : "Modifica prodotto"}</h2>

          <div>
            <div className="lbl">Nome</div>
            <input type="text" value={nome} onChange={(e) => setNome(e.target.value)} maxLength={80} autoFocus placeholder="Nome del prodotto" />
          </div>

          <div>
            <div className="lbl">Foto (facoltativa)</div>
            <div className="foto-ed">
              <button type="button" className="th" onClick={() => file.current.click()}>
                {immagine ? <img src={immagine} alt="" /> : <span>+ Foto</span>}
              </button>
              <input ref={file} type="file" accept="image/*" hidden onChange={scegliFoto} />
              {immagine && (
                <div className="foto-az">
                  <button type="button" className="btn sec sm" onClick={() => file.current.click()}>Cambia</button>
                  <button type="button" className="btn danger sm" onClick={() => setImmagine("")}>Rimuovi</button>
                </div>
              )}
            </div>
          </div>

          <div>
            <div className="lbl">Prezzi disponibili</div>
            <div className="prezzi">
              {RAPIDI.map((p) => (
                <motion.button type="button" key={p} className={`prezzo ${ha(p) ? "on" : ""}`} onClick={() => toggle(p)} whileTap={{ scale: 0.92 }}>
                  {p}
                </motion.button>
              ))}
            </div>
            <select className="select" value="" onChange={(e) => e.target.value && toggle(Number(e.target.value))}>
              <option value="">Altri importi…</option>
              {altri.map((p) => <option key={p} value={p}>{eur(p)}</option>)}
            </select>

            {prezzi.length > 0 && (
              <div className="sel-lista">
                {prezzi.map((x) => (
                  <motion.div key={x.prezzo} className="sel-riga" layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
                    <strong>{eur(x.prezzo)}</strong>
                    <input type="text" placeholder="Descrizione (facoltativa), es. 1 g" value={x.label} onChange={(e) => setLabel(x.prezzo, e.target.value)} maxLength={30} />
                    <button type="button" className="x" onClick={() => toggle(x.prezzo)} aria-label="Togli">×</button>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          <details className="avanzate" open={tipi.length > 0}>
            <summary>Tipi (facoltativo)</summary>
            <div className="chips-tipi">
              {tipi.map((t) => (
                <span key={t} className="tipo-chip">{t}<button type="button" onClick={() => setTipi(tipi.filter((x) => x !== t))}>×</button></span>
              ))}
            </div>
            <div className="riga-ed">
              <input type="text" placeholder="Nuovo tipo" value={nuovoTipo} onChange={(e) => setNuovoTipo(e.target.value)} maxLength={40}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); aggiungiTipo(); } }} />
              <button type="button" className="btn sec sm" onClick={aggiungiTipo}>Aggiungi</button>
            </div>
          </details>

          <div className="check-riga">
            <span>Visibile ai clienti</span>
            <button type="button" className={`switch ${disponibile ? "on" : ""}`} role="switch" aria-checked={disponibile} onClick={() => setDisp(!disponibile)}><span /></button>
          </div>

          {errore && <p className="err">{errore}</p>}
          <div className="modal-foot">
            <button type="button" className="btn sec" onClick={onChiudi}>Annulla</button>
            <button className="btn" disabled={salvo}>{salvo ? "Salvataggio…" : "Salva"}</button>
          </div>
        </motion.form>
      </div>
    </>
  );
}
