export const eur = (n) => (Number.isInteger(n) ? `€ ${n}` : `€ ${Number(n).toFixed(2)}`);
// toglie eventuali simboli ⚠️ rimasti nei nomi del catalogo iniziale
export const pulisci = (s) => String(s || "").replace(/^[\u26A0\uFE0F\s]+/, "");
export const ora = (iso) => new Date(iso).toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" });
export const load = (k, def) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch (e) { return def; } };
export const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage pieno */ } };
