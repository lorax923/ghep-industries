export async function req(url, opts = {}, headers = {}) {
  const r = await fetch(url, { cache: 'no-store', ...opts, headers: { 'Content-Type': 'application/json', ...headers } });
  let d = {};
  try { d = await r.json(); } catch (e) { /* risposta vuota */ }
  if (!r.ok) {
    const err = new Error(d.error || `Errore ${r.status}`);
    err.status = r.status;
    throw err;
  }
  return d;
}

export const ora = (iso) => new Date(iso).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
export function quando(iso) {
  const d = new Date(iso);
  const oggi = new Date();
  const ieri = new Date(Date.now() - 86400000);
  const h = ora(iso);
  if (d.toDateString() === oggi.toDateString()) return `Oggi, ${h}`;
  if (d.toDateString() === ieri.toDateString()) return `Ieri, ${h}`;
  return `${d.toLocaleDateString('it-IT', { day: 'numeric', month: 'short' })}, ${h}`;
}

// Prezzo in euro: 5 € · 7,50 €
export const euro = (n) => {
  const v = Number(n) || 0;
  return `${v.toLocaleString('it-IT', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 })} €`;
};
