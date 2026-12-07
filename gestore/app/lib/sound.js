let ctx;
// Il browser permette l'audio solo dopo un tocco: lo sblocchiamo al primo tocco
export function unlockAudio() {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
  } catch (e) { /* ignora */ }
}

export function beep() {
  try {
    if (navigator.vibrate) navigator.vibrate([120, 80, 160]);
    if (!ctx) return;
    const t = ctx.currentTime;
    [[784, 0], [1047, 0.15], [1319, 0.3]].forEach(([f, d]) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t + d);
      g.gain.exponentialRampToValueAtTime(0.2, t + d + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.45);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(t + d);
      o.stop(t + d + 0.5);
    });
  } catch (e) { /* ignora */ }
}
