import { api } from "./api";

let ctx;
// Il browser permette l'audio solo dopo un tocco: lo "sblocchiamo" al primo tocco
export function unlockAudio() {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
  } catch (e) { /* ignora */ }
}

export function beep() {
  try {
    if (!ctx) return;
    const t = ctx.currentTime;
    [[880, 0], [1175, 0.17], [1568, 0.34]].forEach(([f, d]) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t + d);
      g.gain.exponentialRampToValueAtTime(0.22, t + d + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.42);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(t + d);
      o.stop(t + d + 0.45);
    });
  } catch (e) { /* ignora */ }
}

export const pushSupported = () =>
  typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

export async function showLocal(title, body, tag) {
  try {
    if (!pushSupported() || Notification.permission !== "granted") return;
    const reg = await navigator.serviceWorker.ready;
    reg.showNotification(title, { body, tag, renotify: true, icon: "/icon-192.png", badge: "/icon-192.png", vibrate: [200, 100, 200] });
  } catch (e) { /* ignora */ }
}

export function setBadge(n) {
  try {
    if (navigator.setAppBadge) { if (n > 0) navigator.setAppBadge(n); else navigator.clearAppBadge(); }
  } catch (e) { /* ignora */ }
}

function chiave(b64) {
  const pad = "=".repeat((4 - (b64.length % 4)) % 4);
  const raw = atob((b64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)));
}

export async function subscribePush() {
  const { key } = await api("/api/gestore/push-key");
  if (!key) throw new Error("Notifiche non configurate sul server: mancano le chiavi VAPID.");
  const perm = await Notification.requestPermission();
  if (perm !== "granted") throw new Error("Permesso notifiche negato.");
  const reg = await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: chiave(key) });
  await api("/api/gestore/push/subscribe", { method: "POST", body: JSON.stringify({ subscription: sub.toJSON() }) });
}

// A ogni apertura ri-registra il dispositivo, così le notifiche sopravvivono a un reset del database
export async function resyncPush() {
  try {
    if (!pushSupported() || Notification.permission !== "granted") return false;
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();
    if (!sub) return false;
    await api("/api/gestore/push/subscribe", { method: "POST", body: JSON.stringify({ subscription: sub.toJSON() }) });
    return true;
  } catch (e) { return false; }
}
