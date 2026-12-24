import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  Award,
  CheckCircle2,
  Coins,
  ExternalLink,
  Play,
  ShieldCheck,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { audio } from '../../game/audio';
import { ADMOB_CONFIG, recordRewardedAdWatched } from '../../services/adMobConfig';

interface RewardedAdModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRewardEarned: (amount: number) => void;
}

const REWARDED_ADS = [
  {
    title: 'Warfare Mech: Titan Legion',
    tagline: 'Dominate the Cyber Colosseum in Real-Time 5v5 PvP!',
    sponsor: 'Google Play Games Featured',
    accentColor: '#f59e0b',
    bgClass: 'from-amber-950/80 via-slate-900 to-slate-950',
    videoThumb: '🤖 ⚡ ⚔️ 🔥',
  },
  {
    title: 'Neon Drift 2099',
    tagline: 'High Speed Synthwave Racing with Custom Neon Supercars!',
    sponsor: 'Top Arcade Pick',
    accentColor: '#06b6d4',
    bgClass: 'from-cyan-950/80 via-slate-900 to-slate-950',
    videoThumb: '🏎️ 💨 🌆 ✨',
  },
];

export const RewardedAdModal: React.FC<RewardedAdModalProps> = ({
  isOpen,
  onClose,
  onRewardEarned,
}) => {
  const [secondsRemaining, setSecondsRemaining] = useState(5);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isClaimed, setIsClaimed] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [adItem] = useState(() => REWARDED_ADS[Math.floor(Math.random() * REWARDED_ADS.length)]);

  useEffect(() => {
    if (!isOpen) {
      setSecondsRemaining(5);
      setIsCompleted(false);
      setIsClaimed(false);
      return;
    }

    const interval = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setIsCompleted(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isOpen]);

  if (!isOpen) return null;

  const handleClaimReward = () => {
    if (isClaimed) return;
    setIsClaimed(true);
    recordRewardedAdWatched();
    audio.playCoinSound();

    try {
      confetti({
        particleCount: 70,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#fbbf24', '#f59e0b', '#38bdf8', '#10b981'],
      });
    } catch {}

    onRewardEarned(ADMOB_CONFIG.rewardedCoinsAmount);

    setTimeout(() => {
      onClose();
    }, 1200);
  };

  const handleAttemptClose = () => {
    onClose();
  };

  const progressPercent = Math.min(100, Math.round(((5 - secondsRemaining) / 5) * 100));

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
      <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col relative text-center">
        {/* Top Header Bar */}
        <div className="bg-slate-950/80 px-4 py-3 border-b border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="bg-amber-500/20 text-amber-400 border border-amber-500/30 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">
              Ad • Rewarded
            </span>
            <div className="flex items-center gap-1 text-[10px] text-slate-400 font-mono">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>{ADMOB_CONFIG.rewardedAdUnit.slice(-10)}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsMuted(!isMuted)}
              className="p-1 rounded text-slate-400 hover:text-white transition-colors"
              title={isMuted ? 'Unmute' : 'Mute'}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-cyan-400" />}
            </button>
            <button
              onClick={handleAttemptClose}
              className="p-1 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              title="Close Ad"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Reward Value Incentive Header */}
        <div className="bg-gradient-to-r from-amber-500/20 via-yellow-500/15 to-amber-500/20 border-b border-amber-500/30 py-2.5 px-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-amber-500 text-slate-950 flex items-center justify-center font-black">
              <Coins className="w-4 h-4" />
            </div>
            <span className="text-xs sm:text-sm font-bold text-amber-200">
              Reward: +{ADMOB_CONFIG.rewardedCoinsAmount} Free Coins
            </span>
          </div>

          <div className="text-right">
            {!isCompleted ? (
              <span className="text-xs font-mono font-bold text-cyan-400 animate-pulse">
                Reward in {secondsRemaining}s
              </span>
            ) : (
              <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Ready to Claim!
              </span>
            )}
          </div>
        </div>

        {/* Video Player Emulation Area */}
        <div className={`relative p-6 sm:p-8 bg-gradient-to-b ${adItem.bgClass} flex flex-col items-center justify-center min-h-[220px] overflow-hidden`}>
          {/* Animated Background Aura */}
          <div className="absolute inset-0 bg-radial from-amber-500/10 via-transparent to-transparent opacity-50" />

          <div className="text-5xl sm:text-6xl mb-4 select-none animate-bounce">
            {adItem.videoThumb}
          </div>

          <h3 className="text-xl sm:text-2xl font-extrabold text-white font-display mb-1 relative z-10">
            {adItem.title}
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xs relative z-10">
            {adItem.tagline}
          </p>

          <div className="mt-3 text-[11px] text-amber-400/90 font-medium flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{adItem.sponsor}</span>
          </div>

          {/* Bottom Progress Bar */}
          <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-slate-800">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-yellow-400 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Action Bottom Section */}
        <div className="p-4 sm:p-5 bg-slate-950/95 flex flex-col gap-3">
          {isClaimed ? (
            <div className="w-full py-3.5 rounded-2xl bg-emerald-500 text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/30 animate-pulse">
              <CheckCircle2 className="w-5 h-5 stroke-[2.5]" />
              <span>+{ADMOB_CONFIG.rewardedCoinsAmount} COINS ADDED TO BALANCE!</span>
            </div>
          ) : isCompleted ? (
            <button
              onClick={handleClaimReward}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black text-sm tracking-wide shadow-xl shadow-amber-500/30 active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer animate-pulse"
            >
              <Coins className="w-5 h-5" />
              <span>CLAIM +{ADMOB_CONFIG.rewardedCoinsAmount} COINS NOW</span>
            </button>
          ) : (
            <button
              disabled
              className="w-full py-3.5 rounded-2xl bg-slate-800 text-slate-400 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-not-allowed opacity-80"
            >
              <Play className="w-4 h-4 fill-current opacity-60" />
              <span>Watching Ad... ({secondsRemaining}s remaining)</span>
            </button>
          )}

          <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
            <span>AdMob ID: {ADMOB_CONFIG.rewardedAdUnit}</span>
            <a
              href="https://google.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-cyan-400 hover:underline flex items-center gap-1"
            >
              Install App <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
