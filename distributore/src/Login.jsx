import React, { useState } from "react";
import { motion } from "framer-motion";
import { api, clearKey, setKey } from "./api";

export default function Login({ onOk }) {
  const [pw, setPw] = useState("");
  const [errore, setErrore] = useState(null);
  const [carica, setCarica] = useState(false);

  const invia = async (e) => {
    e.preventDefault();
    setCarica(true);
    setErrore(null);
    setKey(pw.trim());
    try {
      await api("/api/gestore/login", { method: "POST" });
      onOk();
    } catch (err) {
      clearKey();
      setErrore(err.status === 401 ? "Password errata" : err.message);
    } finally {
      setCarica(false);
    }
  };

  return (
    <div className="login-wrap">
      <motion.form className="login" onSubmit={invia} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1, ease: "easeOut" }}>
        <div className="brand">GHEP <span className="g">420</span></div>
        <p>Pannello gestore. Resterai connesso su questo dispositivo.</p>
        <input type="password" placeholder="Password" value={pw} onChange={(e) => setPw(e.target.value)} autoFocus required />
        {errore && <motion.p className="err" animate={{ x: [-8, 8, -6, 6, 0] }} transition={{ duration: 0.4 }}>{errore}</motion.p>}
        <motion.button className="btn" disabled={carica} whileTap={{ scale: 0.97 }}>{carica ? "Verifica…" : "Accedi"}</motion.button>
      </motion.form>
    </div>
  );
}
