const API = process.env.REACT_APP_API_URL || "";
const CHIAVE = "ghep-sessione";

export const getSession = () => {
  try { return JSON.parse(localStorage.getItem(CHIAVE)); } catch (e) { return null; }
};
export const setSession = (s) => { try { localStorage.setItem(CHIAVE, JSON.stringify(s)); } catch (e) { /* ignora */ } };
export const clearSession = () => { try { localStorage.removeItem(CHIAVE); } catch (e) { /* ignora */ } };

async function raw(path, options, token) {
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", "x-client-token": token || "", ...(options.headers || {}) },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.errore || `Errore ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return data;
}

// Accesso (o ri-accesso) col nome: il server riconosce il dispositivo e ritrova i dati
export async function login(nome) {
  const s = getSession();
  const n = await raw("/api/login", { method: "POST", body: JSON.stringify({ nome, token: s && s.token }) }, "");
  setSession(n);
  return n;
}

// Chiamata API: se il server non riconosce più il dispositivo, rifà l'accesso in silenzio
export async function api(path, options = {}) {
  const s = getSession();
  try {
    return await raw(path, options, s && s.token);
  } catch (err) {
    if (err.status === 401 && s && s.nome) {
      try {
        const n = await login(s.nome);
        return await raw(path, options, n.token);
      } catch (e) { /* passa all'errore originale */ }
    }
    throw err;
  }
}
