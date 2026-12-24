import React, { useState, useEffect } from 'react';
import { ExternalLink, Info, Sparkles, ShieldCheck } from 'lucide-react';
import { ADMOB_CONFIG } from '../../services/adMobConfig';

interface BannerAdProps {
  className?: string;
}

const BANNER_CREATIVES = [
  {
    title: 'Neon Snake Arena HD',
    subtitle: 'Top #1 Multiplayer Battle Royale • Play Free Now!',
    badge: 'NEW RELEASE',
    cta: 'PLAY FREE',
    bgGradient: 'from-blue-900/90 via-indigo-900/90 to-slate-900/90',
    borderColor: 'border-cyan-500/40',
    iconBg: 'bg-cyan-500/20 text-cyan-400',
    accent: '#06b6d4',
  },
  {
    title: 'HyperSpeed VPN & Booster',
    subtitle: 'Zero Ping & Low Latency for Competitive Mobile Gamers',
    badge: '4.9 ★ RATED',
    cta: 'GET APP',
    bgGradient: 'from-emerald-950/90 via-teal-900/90 to-slate-900/90',
    borderColor: 'border-emerald-500/40',
    iconBg: 'bg-emerald-500/20 text-emerald-400',
    accent: '#10b981',
  },
  {
    title: 'Cyber Strike 3D',
    subtitle: 'Epic Mech Warfare with 100+ Custom Armor Skins',
    badge: 'FEATURED',
    cta: 'INSTALL',
    bgGradient: 'from-purple-950/90 via-violet-900/90 to-slate-900/90',
    borderColor: 'border-purple-500/40',
    iconBg: 'bg-purple-500/20 text-purple-400',
    accent: '#a855f7',
  },
];

export const BannerAd: React.FC<BannerAdProps> = ({ className = '' }) => {
  const [creativeIndex, setCreativeIndex] = useState(0);
  const [showUnitInfo, setShowUnitInfo] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setCreativeIndex((prev) => (prev + 1) % BANNER_CREATIVES.length);
    }, 12000);
    return () => clearInterval(timer);
  }, []);

  const creative = BANNER_CREATIVES[creativeIndex];

  return (
    <div
      className={`relative w-full overflow-hidden bg-slate-950/95 border-b border-slate-800/80 transition-all ${className}`}
      style={{ minHeight: '52px' }}
    >
      <div className="max-w-5xl mx-auto px-2 sm:px-4 py-1.5 flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Ad Identifier & Google AdMob tag */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1 bg-amber-500/20 text-amber-400 border border-amber-500/30 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">
            <span>Ad</span>
          </div>

          <button
            onClick={() => setShowUnitInfo(!showUnitInfo)}
            className="text-[10px] text-slate-400 hover:text-slate-200 flex items-center gap-0.5 transition-colors"
            title={`Ad Unit: ${ADMOB_CONFIG.bannerAdUnit}`}
          >
            <Info className="w-3 h-3 text-slate-500 hover:text-cyan-400" />
            <span className="hidden lg:inline text-[9px] font-mono text-slate-500">
              {ADMOB_CONFIG.bannerAdUnit.slice(-10)}
            </span>
          </button>
        </div>

        {/* Center: Creative Sponsor Banner */}
        <div className="flex-1 flex items-center justify-center sm:justify-start gap-2.5 overflow-hidden">
          <div
            className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg ${creative.iconBg} flex items-center justify-center shrink-0 border border-white/10`}
          >
            <Sparkles className="w-4 h-4 animate-pulse" />
          </div>

          <div className="truncate text-left">
            <div className="flex items-center gap-2">
              <span className="text-xs sm:text-sm font-bold text-white truncate">
                {creative.title}
              </span>
              <span className="hidden sm:inline-block text-[9px] font-semibold px-1.5 py-0.2 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                {creative.badge}
              </span>
            </div>
            <p className="text-[10px] sm:text-xs text-slate-400 truncate hidden xs:block">
              {creative.subtitle}
            </p>
          </div>
        </div>

        {/* Right: CTA & Action */}
        <div className="flex items-center gap-2 shrink-0">
          <a
            href="https://google.com"
            target="_blank"
            rel="noopener noreferrer"
            className="px-2.5 sm:px-3.5 py-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-[11px] sm:text-xs font-bold transition-all shadow-sm flex items-center gap-1 active:scale-95 whitespace-nowrap"
          >
            <span>{creative.cta}</span>
            <ExternalLink className="w-3 h-3 opacity-80" />
          </a>
        </div>
      </div>

      {/* Info Popover if clicked */}
      {showUnitInfo && (
        <div className="bg-slate-900 border-t border-slate-800 px-3 py-1.5 text-[10px] text-slate-400 flex items-center justify-between">
          <div className="flex items-center gap-1.5 font-mono">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>AdMob Banner: {ADMOB_CONFIG.bannerAdUnit}</span>
          </div>
          <button
            onClick={() => setShowUnitInfo(false)}
            className="text-slate-400 hover:text-white px-1"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
};
