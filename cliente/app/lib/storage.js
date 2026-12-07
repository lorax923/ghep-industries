export const DAY = 24 * 60 * 60 * 1000;

export const load = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
export const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };

export const newId = () => {
  try { const a = new Uint8Array(16); crypto.getRandomValues(a); return Array.from(a, (b) => b.toString(16).padStart(2, '0')).join(''); }
  catch (e) { return (Math.random().toString(36).slice(2) + Date.now().toString(36) + Math.random().toString(36).slice(2)).slice(0, 32); }
};

// Chat salvate sul dispositivo: spariscono dopo 24 ore, come sul server
export const loadChat = (id) => load('ghep-chat-' + id, []).filter((m) => Date.now() - Date.parse(m.at) < DAY);
export function saveChat(id, msgs) {
  const clean = msgs.filter((m) => !m.pending);
  if (!save('ghep-chat-' + id, clean)) save('ghep-chat-' + id, clean.map((m) => ({ ...m, image: '' })));
}
// Toglie dal dispositivo le chat di ordini che non esistono più
export function purgeChats(validIds) {
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith('ghep-chat-') && !validIds.has(k.slice(10)))
      .forEach((k) => localStorage.removeItem(k));
  } catch (e) { /* ignora */ }
}
export function wipeChats() {
  try { Object.keys(localStorage).filter((k) => k.startsWith('ghep-chat-')).forEach((k) => localStorage.removeItem(k)); } catch (e) { /* ignora */ }
}
