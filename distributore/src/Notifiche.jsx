import React, { useEffect, useState } from "react";
import { api } from "./api";
import { pushSupported, resyncPush, subscribePush } from "./notify";

export default function Notifiche({ onMsg }) {
  const [stato, setStato] = useState("off"); // off | on | negato | non-supportato

  useEffect(() => {
    (async () => {
      if (!pushSupported()) return setStato("non-supportato");
      if (Notification.permission === "denied") return setStato("negato");
      if (Notification.permission === "granted") setStato((await resyncPush()) ? "on" : "off");
    })();
  }, []);

  const click = async () => {
    if (stato === "non-supportato")
      return onMsg("Su iPhone: apri il sito in Safari, tocca Condividi → Aggiungi a Home, poi apri GHEP 420 dalla Home e premi di nuovo questo tasto.");
    if (stato === "negato") return onMsg("Notifiche bloccate: abilitale dalle impostazioni del browser per questo sito.");
    try {
      if (stato === "off") {
        await subscribePush();
        setStato("on");
        onMsg("Notifiche attivate");
      } else {
        await api("/api/gestore/push/test", { method: "POST" });
        onMsg("Notifica di prova inviata");
      }
    } catch (e) {
      onMsg(e.message);
    }
  };

  return (
    <button className={`btn sec sm notif ${stato === "on" ? "on" : ""}`} onClick={click} title={stato === "on" ? "Tocca per inviare una notifica di prova" : ""}>
      <span className="ndot" />
      {stato === "on" ? "Notifiche attive" : "Attiva notifiche"}
    </button>
  );
}
