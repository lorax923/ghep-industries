const API = process.env.REACT_APP_API_URL || "";
const K = "ghep-gestore-key";

// La password resta salvata sul dispositivo: il gestore non deve rifare l'accesso ogni volta
export const getKey = () => { try { return localStorage.getItem(K) || ""; } catch (e) { return ""; } };
export const setKey = (k) => { try { localStorage.setItem(K, k); } catch (e) { /* ignora */ } };
export const clearKey = () => { try { localStorage.removeItem(K); } catch (e) { /* ignora */ } };

export async function api(path, options = {}) {
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", "x-admin-key": getKey(), ...(options.headers || {}) },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.errore || `Errore ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return data;
}
