import React, { useState } from "react";
import { motion } from "framer-motion";
import { api, setSession } from "./api";

export default function Login({ onOk }) {
  const [nome, setNome] = useState("");
  const [errore, setErrore] = useState(null);
  const [carica, setCarica] = useState(false);

  const invia = async (e) => {
    e.preventDefault();
    setCarica(true);
    setErrore(null);
    try {
      const s = await api("/api/login", { method: "POST", body: JSON.stringify({ nome }), headers: { "x-client-token": "" } });
      setSession(s);
      onOk(s);
    } catch (err) {
      setErrore(err.message);
    } finally {
      setCarica(false);
    }
  };

  return (
    <div className="login-wrap">
      <motion.form className="login" onSubmit={invia} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: "easeOut" }}>
        <div className="brand">GHEP<small>INDUSTRIES</small></div>
        <p>Inserisci il tuo nome per accedere al menu e ordinare.</p>
        <input type="text" placeholder="Il tuo nome" value={nome} onChange={(e) => setNome(e.target.value)} autoFocus required maxLength={40} />
        {errore && <p className="err">{errore}</p>}
        <motion.button className="btn gold" disabled={carica} whileTap={{ scale: 0.97 }}>
          {carica ? "Accesso…" : "Entra"}
        </motion.button>
      </motion.form>
    </div>
  );
}
