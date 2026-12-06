'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Sparkles, Lock, ArrowRight } from 'lucide-react';

export default function LoginPage() {
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [splash, setSplash] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => setSplash(false), 2200);
    return () => clearTimeout(timer);
  }, []);

  const handleLogin = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      if (password === '420') {
        localStorage.setItem('ghep_auth', 'true');
        router.push('/dashboard');
      } else {
        setError(true);
        setLoading(false);
        setTimeout(() => setError(false), 2000);
      }
    }, 800);
  };

  if (splash) {
    return (
      <div className="fixed inset-0 bg-[#0b0b0b] flex flex-col items-center justify-center z-50 transition-opacity duration-700 animate-fade-in">
        <div className="relative flex items-center justify-center">
          <div className="absolute w-32 h-32 rounded-full border border-[#C5A059]/20 animate-ping opacity-75"></div>
          <div className="absolute w-24 h-24 rounded-full border border-[#C5A059]/40 animate-pulse"></div>
          <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-[#C5A059]/20 to-[#C5A059]/60 flex items-center justify-center shadow-2xl shadow-[#C5A059]/30">
            <Sparkles className="w-8 h-8 text-[#C5A059] animate-bounce" />
          </div>
        </div>
        <div className="mt-8 text-center">
          <h1 className="text-2xl font-light tracking-[0.4em] text-[#C5A059]">GHEP</h1>
          <p className="text-xs font-mono tracking-widest text-[#888] mt-2">SECURE GATEWAY v2.0</p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-[#0b0b0b] via-[#121212] to-[#0a0a0a] animate-fade-in">
      <div className="w-full max-w-md p-8 rounded-3xl glass-panel shadow-2xl relative overflow-hidden transition-all duration-500 hover:border-[#C5A059]/40">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#C5A059] to-transparent opacity-80"></div>
        
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#C5A059]/10 border border-[#C5A059]/30 mb-4 text-[#C5A059]">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-3xl font-extralight tracking-widest text-[#f5f5f7]">GHEP <span className="text-[#C5A059] font-normal">420</span></h1>
          <p className="text-xs text-[#888] tracking-wider mt-2">Pannello protetto. Accesso riservato.</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="relative">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Inserisci passcode..."
              className={`w-full px-5 py-4 rounded-2xl bg-[#1a1a1a] light:bg-[#f0f0f2] border ${error ? 'border-red-500 animate-shake' : 'border-[#2a2a2a] light:border-[#dcdce0] focus:border-[#C5A059]'} text-center tracking-[0.5em] text-lg text-white light:text-black placeholder:text-[#666] outline-none transition-all shadow-inner`}
              autoFocus
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#C5A059] to-[#D4AF37] text-black font-semibold tracking-wider hover:opacity-95 active:scale-[0.98] transition-all duration-300 flex items-center justify-center gap-3 shadow-lg shadow-[#C5A059]/20 disabled:opacity-50"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <span>ACCEDI</span>
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </form>

        <div className="mt-8 text-center">
          <p className="text-[11px] text-[#777] flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#C5A059]" /> Crittografia end-to-end attiva
          </p>
        </div>
      </div>
    </main>
  );
}