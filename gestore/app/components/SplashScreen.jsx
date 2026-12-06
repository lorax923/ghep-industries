'use client';
import { useEffect, useState } from 'react';
import { Sparkles, ShieldCheck } from 'lucide-react';

export default function SplashScreen({ subtitle = "LUXURY PLATFORM" }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => (prev >= 100 ? 100 : prev + 4));
    }, 80);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-[#060608] flex flex-col items-center justify-center overflow-hidden select-none">
      {/* Sfondo radiale dinamico */}
      <div
        className="absolute w-[520px] h-[520px] rounded-full blur-[110px] opacity-25 animate-pulse"
        style={{ backgroundColor: 'var(--accent)' }}
      />

      {/* Particelle fluttuanti decorative */}
      <div className="absolute inset-0 pointer-events-none">
        <span className="absolute top-1/4 left-1/4 w-1.5 h-1.5 rounded-full bg-white/40 animate-[particleFloat_4s_infinite]" />
        <span className="absolute top-1/3 right-1/4 w-2 h-2 rounded-full animate-[particleFloat_5s_infinite]" style={{ backgroundColor: 'var(--accent)' }} />
        <span className="absolute bottom-1/3 left-1/3 w-1.5 h-1.5 rounded-full animate-[particleFloat_3.5s_infinite]" style={{ backgroundColor: 'var(--accent)' }} />
        <span className="absolute bottom-1/4 right-1/3 w-1 h-1 rounded-full bg-white/50 animate-[particleFloat_4.5s_infinite]" />
      </div>

      {/* Sistema orbitale multistrato */}
      <div className="relative flex items-center justify-center w-48 h-48">
        <div
          className="absolute inset-0 rounded-full border animate-ring-expand"
          style={{ borderColor: 'var(--accent-border)' }}
        />
        <div
          className="absolute inset-2 rounded-full border border-dashed animate-orbit"
          style={{ borderColor: 'var(--accent)' }}
        />
        <div
          className="absolute inset-6 rounded-full border border-dotted animate-orbit-rev opacity-75"
          style={{ borderColor: 'var(--accent)' }}
        />
        <div
          className="w-24 h-24 rounded-3xl bg-gradient-to-br from-white/10 to-black/90 border flex items-center justify-center shadow-2xl animate-float-slow relative overflow-hidden"
          style={{ borderColor: 'var(--accent)', boxShadow: '0 0 40px var(--accent-glow)' }}
        >
          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent animate-[shimmerBeam_2s_infinite]" />
          <Sparkles className="w-10 h-10" style={{ color: 'var(--accent)' }} />
        </div>
      </div>

      {/* Titolo e sottotitolo con ingresso morbido */}
      <div className="mt-9 text-center z-10 animate-fade-slide">
        <h1 className="text-4xl font-extralight tracking-[0.45em] text-white">
          GHEP <span className="font-semibold" style={{ color: 'var(--accent)' }}>420</span>
        </h1>
        <p className="text-[10px] tracking-[0.38em] text-[#999] uppercase mt-3 flex items-center justify-center gap-2">
          <ShieldCheck className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
          <span>{subtitle}</span>
        </p>
      </div>

      {/* Barra di progresso con percentuale */}
      <div className="mt-8 w-56 flex flex-col items-center gap-2 z-10">
        <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden relative">
          <div
            className="h-full rounded-full transition-all duration-150 ease-out"
            style={{ width: `${progress}%`, backgroundColor: 'var(--accent)' }}
          />
        </div>
        <span className="text-[10px] font-mono tracking-widest text-[#777]">{progress}%</span>
      </div>
    </div>
  );
}
