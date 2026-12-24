import React, { useState, useEffect } from 'react';
import { ArrowRight, ExternalLink, ShieldCheck, Sparkles, X } from 'lucide-react';
import { ADMOB_CONFIG } from '../../services/adMobConfig';

interface AppOpenAdModalProps {
  isOpen: boolean;
  dailyCount: number;
  onClose: () => void;
}

export const AppOpenAdModal: React.FC<AppOpenAdModalProps> = ({
  isOpen,
  dailyCount,
  onClose,
}) => {
  const [countdown, setCountdown] = useState(4);
  const [canSkip, setCanSkip] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    setCountdown(4);
    setCanSkip(false);

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setCanSkip(true);
          return 0;
        }
        if (prev <= 3) {
          setCanSkip(true);
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 flex flex-col justify-between animate-in fade-in duration-300 select-none">
      {/* Top Header */}
      <div className="w-full bg-slate-900/90 border-b border-slate-800 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="bg-amber-500/20 text-amber-400 border border-amber-500/30 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">
            Ad • App Open
          </span>
          <span className="text-xs font-semibold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
            {dailyCount}/{ADMOB_CONFIG.appOpenDailyLimit} Today
          </span>
        </div>

        <div className="flex items-center gap-3">
          {canSkip ? (
            <button
              onClick={onClose}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition-all shadow-md active:scale-95 cursor-pointer"
            >
              <span>Continue to App</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <span className="text-xs font-mono text-slate-400 px-2">
              Skip in {countdown}s
            </span>
          )}

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Fullscreen Sponsor Presentation */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center max-w-lg mx-auto w-full">
        {/* AdMob Identity Indicator */}
        <div className="mb-4 flex items-center gap-1 text-[11px] font-mono text-slate-500 bg-slate-900 px-3 py-1 rounded-full border border-slate-800">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>Ad Unit: {ADMOB_CONFIG.appOpenAdUnit}</span>
        </div>

        {/* Sponsor Creative Mockup */}
        <div className="relative w-full rounded-3xl bg-gradient-to-br from-indigo-950 via-slate-900 to-cyan-950 border border-cyan-500/30 p-8 shadow-2xl overflow-hidden flex flex-col items-center">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-4xl shadow-lg shadow-cyan-500/30 mb-4 animate-pulse">
            🐍
          </div>

          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[11px] font-bold mb-2">
            <Sparkles className="w-3 h-3 text-cyan-400" /> OFFICIAL PARTNER
          </div>

          <h2 className="text-2xl sm:text-3xl font-black text-white font-display mb-2">
            Snake Arena Pro League
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-sm mb-6">
            Join 1,000,000+ players worldwide in weekly tournaments, win exclusive glow skins, and claim glory on the leaderboards!
          </p>

          <a
            href="https://google.com"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-xl shadow-cyan-600/30 active:scale-98 transition-all"
          >
            <span>INSTALL & PLAY FOR FREE</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* Bottom App Footer */}
      <div className="w-full bg-slate-900/60 border-t border-slate-800/80 px-4 py-3 flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <img src="/icon.png" alt="Snake Rush" className="w-4 h-4 rounded-md object-cover" />
          <span className="font-bold text-white">Snake Rush</span>
          <span>• Starting your session...</span>
        </div>

        <button
          onClick={onClose}
          className="text-cyan-400 hover:underline font-semibold"
        >
          {countdown > 0 ? `Loading app (${countdown}s)` : 'Tap to Start →'}
        </button>
      </div>
    </div>
  );
};
