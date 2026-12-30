import React, { useEffect, useState } from 'react';
import { Crown, Phone, ShieldCheck, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BrandLogo } from './BrandLogo';

const SPLASH_SESSION_KEY = 'mmm_launch_splash_shown_v1';

export const LaunchSplash: React.FC = () => {
  const { settings, route } = useStore();
  const [phase, setPhase] = useState<'visible' | 'fading' | 'done'>(() => {
    try {
      if (route.page === 'admin' || route.page === 'splash') return 'done';
      return window.sessionStorage.getItem(SPLASH_SESSION_KEY) === '1'
        ? 'done'
        : 'visible';
    } catch {
      return 'visible';
    }
  });

  useEffect(() => {
    if (phase !== 'visible') return;
    const fadeTimer = window.setTimeout(() => {
      setPhase('fading');
    }, 2200);
    return () => window.clearTimeout(fadeTimer);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'fading') return;
    try {
      window.sessionStorage.setItem(SPLASH_SESSION_KEY, '1');
    } catch {
      // ignore storage errors
    }
    const doneTimer = window.setTimeout(() => {
      setPhase('done');
    }, 480);
    return () => window.clearTimeout(doneTimer);
  }, [phase]);

  const handleSkip = () => {
    setPhase('fading');
  };

  if (phase === 'done') return null;

  return (
    <div
      role="dialog"
      aria-label="Welcome to Meher Special Khoya"
      className={`no-print fixed inset-0 z-[100] bg-gradient-to-b from-[#0E3F24] via-[#175734] to-[#0B301B] flex flex-col items-center justify-between p-5 sm:p-8 text-center overflow-hidden transition-opacity duration-500 ease-out ${
        phase === 'fading' ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Subtle Ambient Gold Radial Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_44%,rgba(235,204,132,0.22),transparent_62%)]"
      />

      {/* Ornate Double Gold Frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 sm:inset-5 rounded-[28px] border border-[#DFC078]/45"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4.5 sm:inset-6.5 rounded-[22px] border border-[#DFC078]/20"
      />

      {/* Top Bar: Pure Quality Emblem & Skip Button */}
      <div className="relative z-10 w-full max-w-5xl flex items-center justify-between pt-2 px-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-[#DFC078]/40 text-[#F6DF9C] text-[10px] sm:text-xs font-semibold tracking-wider uppercase">
          <Crown className="w-3.5 h-3.5 fill-[#F6DF9C]" />
          Mehar, Sindh
        </span>
        <button
          type="button"
          onClick={handleSkip}
          className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-[#FFFDF6] text-xs font-semibold cursor-pointer transition-colors"
        >
          Skip →
        </button>
      </div>

      {/* Center Luxury Brand Stage */}
      <div className="relative z-10 flex flex-col items-center max-w-md w-full space-y-6 animate-splash-reveal px-3">
        {/* Crisp Pure White Logo Stage so wordmark blends seamlessly */}
        <div className="bg-white rounded-[28px] px-5 py-4 sm:px-7 sm:py-5 border-2 border-[#DFC078] shadow-[0_20px_50px_rgba(0,0,0,0.38),0_0_40px_rgba(223,192,120,0.28)] flex items-center justify-center">
          <span className="hidden sm:inline-flex">
            <BrandLogo logoUrl={settings.logoUrl} size={96} />
          </span>
          <span className="inline-flex sm:hidden">
            <BrandLogo logoUrl={settings.logoUrl} size={74} />
          </span>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-center gap-3 text-[#E5C981]">
            <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#DFC078]" />
            <span className="text-[10px] font-bold tracking-[0.22em] uppercase">
              Pure &amp; Natural
            </span>
            <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#DFC078]" />
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#FFFDF6] leading-tight drop-shadow-xs">
            Mehar Ki Asli Mithaas Aur Mehndi Ki Khushboo
          </h1>
          <p className="text-xs sm:text-sm text-[#D8EBDD] font-medium">
            Fresh Khoya · Green Pista Khoya · White Sugar-Free Khoya · Sapna Mehndi
          </p>
        </div>

        {/* Sleek Gold Loading Progress Bar */}
        <div className="w-56 sm:w-64 space-y-2 pt-1">
          <div className="h-1.5 w-full rounded-full bg-white/15 overflow-hidden border border-[#DFC078]/30">
            <div className="h-full w-full rounded-full bg-gradient-to-r from-[#C9A45C] via-[#F7E29E] to-[#DFB85E] animate-splash-progress" />
          </div>
          <p className="text-[11px] font-medium text-[#E5D7B1] tracking-wide">
            Preparing fresh catalog...
          </p>
        </div>
      </div>

      {/* Bottom Trust & Contact Strip */}
      <div className="relative z-10 pb-2 px-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11px] sm:text-xs text-[#E4F0E7]">
        <span className="inline-flex items-center gap-1 font-semibold text-[#F6DF9C] tabular-nums">
          <Phone className="w-3.5 h-3.5" />
          {settings.phone}
        </span>
        <span className="text-[#DFC078]/50" aria-hidden="true">•</span>
        <span className="inline-flex items-center gap-1">
          <Truck className="w-3.5 h-3.5 text-[#F6DF9C]" />
          Local Transport FREE · TCS Rs. 250/kg
        </span>
        <span className="hidden sm:inline text-[#DFC078]/50" aria-hidden="true">•</span>
        <span className="inline-flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-[#F6DF9C]" />
          Direct WhatsApp Order
        </span>
      </div>
    </div>
  );
};
