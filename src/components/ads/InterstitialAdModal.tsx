import React, { useState, useEffect } from 'react';
import { ArrowRight, ExternalLink, ShieldCheck, Sparkles, X } from 'lucide-react';
import { ADMOB_CONFIG } from '../../services/adMobConfig';

interface InterstitialAdModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const INTERSTITIAL_CREATIVES = [
  {
    title: 'Viper Clash: Strike Force',
    category: 'Action & Arcade • 4.8 ★',
    desc: 'Unleash tactical strikes, recruit mythic serpents, and dominate PvP multiplayer arenas!',
    cta: 'PLAY NOW',
    gradient: 'from-rose-950 via-slate-900 to-amber-950',
    accentBorder: 'border-rose-500/30',
    icon: '🐉',
  },
  {
    title: 'Glow Riders: Cyber Speedway',
    category: 'Racing & Arcade • 4.9 ★',
    desc: 'Supersonic light trails, zero-gravity loops, and real-time multiplayer showdowns!',
    cta: 'INSTALL NOW',
    gradient: 'from-cyan-950 via-slate-900 to-indigo-950',
    accentBorder: 'border-cyan-500/30',
    icon: '🚀',
  },
];

export const InterstitialAdModal: React.FC<InterstitialAdModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [secondsRemaining, setSecondsRemaining] = useState(5);
  const [canSkip, setCanSkip] = useState(false);
  const [creative] = useState(
    () => INTERSTITIAL_CREATIVES[Math.floor(Math.random() * INTERSTITIAL_CREATIVES.length)]
  );

  useEffect(() => {
    if (!isOpen) {
      setSecondsRemaining(5);
      setCanSkip(false);
      return;
    }

    const timer = setInterval(() => {
      setSecondsRemaining((prev) => {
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
    <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-md flex flex-col justify-between animate-in zoom-in-95 duration-200 select-none">
      {/* Top Header */}
      <div className="w-full bg-slate-900/90 border-b border-slate-800 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="bg-amber-500/20 text-amber-400 border border-amber-500/30 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">
            Ad • Interstitial
          </span>
          <div className="hidden sm:flex items-center gap-1 text-[10px] font-mono text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>{ADMOB_CONFIG.interstitialAdUnit}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {canSkip ? (
            <button
              onClick={onClose}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-xs font-bold transition-all border border-slate-700"
            >
              <span>Skip Ad</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <span className="text-xs font-mono text-slate-400 px-2">
              Reward / Continue in {secondsRemaining}s
            </span>
          )}

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            title="Close Ad"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Creative Card */}
      <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 max-w-md mx-auto w-full text-center">
        <div
          className={`w-full rounded-3xl bg-gradient-to-b ${creative.gradient} border ${creative.accentBorder} p-6 sm:p-8 shadow-2xl flex flex-col items-center relative overflow-hidden`}
        >
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center text-5xl mb-4 shadow-xl">
            {creative.icon}
          </div>

          <div className="flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[11px] font-bold mb-2">
            <Sparkles className="w-3 h-3" /> SPONSORED SHOWCASE
          </div>

          <h2 className="text-2xl sm:text-3xl font-black text-white font-display mb-1">
            {creative.title}
          </h2>
          <span className="text-xs text-cyan-400 font-semibold mb-3">
            {creative.category}
          </span>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xs mb-6">
            {creative.desc}
          </p>

          <a
            href="https://google.com"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-xl shadow-amber-500/25 active:scale-98 transition-all"
          >
            <span>{creative.cta}</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* Footer Info */}
      <div className="w-full bg-slate-900/60 border-t border-slate-800/80 px-4 py-2.5 flex items-center justify-between text-[11px] text-slate-400">
        <span className="font-mono truncate">
          Unit: {ADMOB_CONFIG.interstitialAdUnit}
        </span>
        <button
          onClick={onClose}
          className="text-cyan-400 hover:underline font-semibold"
        >
          Continue Game →
        </button>
      </div>
    </div>
  );
};
