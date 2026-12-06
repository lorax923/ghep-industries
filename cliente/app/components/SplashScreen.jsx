'use client';
import { Sparkles, Shield } from 'lucide-react';

export default function SplashScreen({ subtitle = "LUXURY EXPERIENCE" }) {
  return (
    <div className="fixed inset-0 z-50 bg-[#080808] flex flex-col items-center justify-center overflow-hidden">
      {/* Glow ambientale */}
      <div className="absolute w-96 h-96 bg-[#C5A059]/10 rounded-full blur-3xl animate-pulse"></div>

      {/* Cerchi concentrici dettagliati */}
      <div className="relative flex items-center justify-center w-40 h-40">
        <div className="absolute inset-0 rounded-full border border-[#C5A059]/20 animate-ring-pulse"></div>
        <div className="absolute inset-3 rounded-full border border-dashed border-[#C5A059]/40 animate-spin" style={{ animationDuration: '12s' }}></div>
        <div className="absolute inset-6 rounded-full border border-[#C5A059]/30"></div>
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#C5A059]/30 to-[#111] border border-[#C5A059]/60 flex items-center justify-center shadow-2xl shadow-[#C5A059]/30 animate-float-slow">
          <Sparkles className="w-9 h-9 text-[#C5A059]" />
        </div>
      </div>

      {/* Tipografia elegante */}
      <div className="mt-8 text-center z-10 animate-fade-up">
        <h1 className="text-3xl font-extralight tracking-[0.45em] text-white">
          GHEP <span className="text-[#C5A059] font-normal">420</span>
        </h1>
        <p className="text-[10px] tracking-[0.35em] text-[#888] uppercase mt-2.5 flex items-center justify-center gap-1.5">
          <Shield className="w-3 h-3 text-[#C5A059]" /> {subtitle}
        </p>
      </div>

      {/* Barra di caricamento shimmer */}
      <div className="w-48 h-0.5 bg-white/10 rounded-full overflow-hidden mt-8 relative">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#C5A059] to-transparent animate-[shimmerLine_1.8s_infinite]"></div>
      </div>
    </div>
  );
}
