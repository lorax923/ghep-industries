export const PALETTES = [
  { id: 'gold', name: 'Oro Imperiale', hex: '#C5A059', soft: 'rgba(197, 160, 89, 0.15)', border: 'rgba(197, 160, 89, 0.35)', glow: 'rgba(197, 160, 89, 0.3)' },
  { id: 'emerald', name: 'Smeraldo Reale', hex: '#10B981', soft: 'rgba(16, 185, 129, 0.15)', border: 'rgba(16, 185, 129, 0.35)', glow: 'rgba(16, 185, 129, 0.3)' },
  { id: 'sapphire', name: 'Blu Zaffiro', hex: '#3B82F6', soft: 'rgba(59, 130, 246, 0.15)', border: 'rgba(59, 130, 246, 0.35)', glow: 'rgba(59, 130, 246, 0.3)' },
  { id: 'amethyst', name: 'Viola Ametista', hex: '#A855F7', soft: 'rgba(168, 85, 247, 0.15)', border: 'rgba(168, 85, 247, 0.35)', glow: 'rgba(168, 85, 247, 0.3)' },
  { id: 'ruby', name: 'Rosso Rubino', hex: '#F43F5E', soft: 'rgba(244, 63, 94, 0.15)', border: 'rgba(244, 63, 94, 0.35)', glow: 'rgba(244, 63, 94, 0.3)' },
];

export function applyPalette(paletteId) {
  const p = PALETTES.find((item) => item.id === paletteId) || PALETTES[0];
  if (typeof document !== 'undefined') {
    document.documentElement.style.setProperty('--accent', p.hex);
    document.documentElement.style.setProperty('--accent-soft', p.soft);
    document.documentElement.style.setProperty('--accent-border', p.border);
    document.documentElement.style.setProperty('--accent-glow', p.glow);
  }
  return p;
}
