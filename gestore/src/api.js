const API = process.env.REACT_APP_API_URL || "";

export const getKey = () => { try { return sessionStorage.getItem("ghep-admin") || ""; } catch { return ""; } };
export const setKey = (k) => { try { sessionStorage.setItem("ghep-admin", k); } catch {} };
export const clearKey = () => { try { sessionStorage.removeItem("ghep-admin"); } catch {} };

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
