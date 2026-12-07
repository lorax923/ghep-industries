// Avvisi del dispositivo (quando l'app è aperta ma in secondo piano)
export const alertsSupported = () => typeof window !== 'undefined' && 'Notification' in window && 'serviceWorker' in navigator;

export async function askPermission() {
  if (!alertsSupported()) return 'unsupported';
  try { return await Notification.requestPermission(); } catch (e) { return 'denied'; }
}

export async function showNotification(title, body, tag) {
  try {
    if (!alertsSupported() || Notification.permission !== 'granted') return;
    const reg = await navigator.serviceWorker.ready;
    reg.showNotification(title, { body, tag, icon: '/icon-192.png', badge: '/icon-192.png', vibrate: [200, 100, 200], renotify: true });
  } catch (e) { /* ignora */ }
}
