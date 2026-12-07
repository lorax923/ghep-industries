'use client';
// Sfondo ambientale: due aloni del colore scelto che si muovono lentamente
export default function Backdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="orb orb-a" />
      <div className="orb orb-b" />
    </div>
  );
}
