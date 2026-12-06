import React, { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Splash from "./Splash";
import Login from "./Login";
import Ordini from "./Ordini";
import Prodotti from "./Prodotti";
import Notifiche from "./Notifiche";
import { api, clearKey, getKey } from "./api";
import { unlockAudio } from "./notify";

export default function App() {
  const [splash, setSplash] = useState(true);
  const [auth, setAuth] = useState(!!getKey());
  const [vista, setVista] = useState("ordini");
  const [info, setInfo] = useState(null);
  const [dbErr, setDbErr] = useState(null);
  const [msg, setMsg] = useState(null);

  const logout = useCallback(() => { clearKey(); setAuth(false); setInfo(null); setDbErr(null); }, []);

  useEffect(() => {
    window.addEventListener("pointerdown", unlockAudio);
    return () => window.removeEventListener("pointerdown", unlockAudio);
  }, []);

  useEffect(() => {
    if (!auth) return;
    api("/api/gestore/login", { method: "POST" })
      .then((d) => { setInfo(d); setDbErr(null); })
      .catch((e) => {
        if (e.status === 401) logout();
        else if (e.status === 503) setDbErr(e.message);
      });
  }, [auth, logout]);

  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(null), 5000);
    return () => clearTimeout(t);
  }, [msg]);

  const splashEl = (
    <AnimatePresence>{splash && <Splash key="splash" sub="Pannello Distributore" onDone={() => setSplash(false)} />}</AnimatePresence>
  );

  if (!auth) return <>{splashEl}<Login onOk={() => setAuth(true)} /></>;

  return (
    <>
      {splashEl}
      <header className="top">
        <div className="brand">GHEP <span className="g">420</span></div>
        <nav className="nav">
          {[["ordini", "Ordini"], ["catalogo", "Catalogo"]].map(([k, l]) => (
            <button key={k} className={`tab ${vista === k ? "on" : ""}`} onClick={() => setVista(k)}>
              {l}
              {vista === k && <motion.span layoutId="ul" className="ul" />}
            </button>
          ))}
          <Notifiche onMsg={setMsg} />
          <button className="btn sec sm" onClick={logout}>Esci</button>
        </nav>
      </header>

      {(dbErr || (info && info.storage === "memoria")) && (
        <div className="banner">
          {dbErr || "Database non collegato: ordini e catalogo non vengono conservati. Collega Upstash Redis su Vercel."}
        </div>
      )}

      <div style={{ display: vista === "ordini" ? "block" : "none" }}><Ordini onLogout={logout} /></div>
      <div style={{ display: vista === "catalogo" ? "block" : "none" }}><Prodotti onLogout={logout} /></div>

      <AnimatePresence>
        {msg && (
          <motion.div className="toast" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{msg}</motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
