import React, { useCallback, useState } from "react";
import { motion } from "framer-motion";
import Login from "./Login";
import Ordini from "./Ordini";
import Prodotti from "./Prodotti";
import { clearKey, getKey } from "./api";

export default function App() {
  const [auth, setAuth] = useState(!!getKey());
  const [vista, setVista] = useState("ordini");
  const logout = useCallback(() => { clearKey(); setAuth(false); }, []);

  if (!auth) return <Login onOk={() => setAuth(true)} />;

  return (
    <>
      <header className="top">
        <div className="brand">GHEP<small>GESTIONE</small></div>
        <nav className="nav">
          {[["ordini", "Ordini"], ["catalogo", "Catalogo"]].map(([k, l]) => (
            <button key={k} className={`tab ${vista === k ? "on" : ""}`} onClick={() => setVista(k)}>
              {l}
              {vista === k && <motion.span layoutId="ul" className="ul" />}
            </button>
          ))}
          <span className="live"><span className="dot" /> Live</span>
          <button className="btn sec sm" onClick={logout}>Esci</button>
        </nav>
      </header>

      {/* Entrambe le viste restano montate, così gli ordini continuano ad aggiornarsi */}
      <div style={{ display: vista === "ordini" ? "block" : "none" }}><Ordini onLogout={logout} /></div>
      <div style={{ display: vista === "catalogo" ? "block" : "none" }}><Prodotti onLogout={logout} /></div>
    </>
  );
}
