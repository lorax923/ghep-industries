const API = process.env.REACT_APP_API_URL || "";
const CHIAVE = "ghep-sessione";

export const getSession = () => {
  try { return JSON.parse(localStorage.getItem(CHIAVE)); } catch { return null; }
};
export const setSession = (s) => { try { localStorage.setItem(CHIAVE, JSON.stringify(s)); } catch {} };
export const clearSession = () => { try { localStorage.removeItem(CHIAVE); } catch {} };

export async function api(path, options = {}) {
  const s = getSession();
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", "x-client-token": (s && s.token) || "", ...(options.headers || {}) },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.errore || `Errore ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return data;
}
