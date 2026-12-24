import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Award, Coins, Crown, Flame, RotateCcw, Skull, Sparkles, Timer, Trophy } from 'lucide-react';
import { GameOverResult } from '../game/types';

interface GameOverModalProps {
  stats: GameOverResult;
  onPlayAgain: () => void;
  onOpenSkins: () => void;
  onReturnToMenu: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  stats,
  onPlayAgain,
  onOpenSkins,
  onReturnToMenu,
}) => {
  const isWinner = stats.rank === 1;

  useEffect(() => {
    if (isWinner) {
      // Fire victory confetti burst
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#fbbf24', '#f59e0b', '#06b6d4', '#10b981'],
        });
      } catch {
        // Fallback gracefully
      }
    }
  }, [isWinner]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}m ${secs}s`;
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="max-w-xs sm:max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-2xl flex flex-col items-center text-center animate-in zoom-in-95 duration-200 my-auto">
        {/* Top Trophy / Badge Icon */}
        <div className="relative mb-2 sm:mb-3">
          <div
            className={`w-14 h-14 sm:w-20 sm:h-20 rounded-2xl flex items-center justify-center ${
              isWinner
                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40 shadow-lg shadow-amber-500/20'
                : stats.rank <= 3
                ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 shadow-lg shadow-cyan-500/20'
                : 'bg-slate-800 text-slate-300 border border-slate-700'
            }`}
          >
            {isWinner ? (
              <Crown className="w-7 h-7 sm:w-10 sm:h-10 animate-pulse text-amber-400" />
            ) : stats.rank <= 3 ? (
              <Trophy className="w-7 h-7 sm:w-10 sm:h-10 text-cyan-400" />
            ) : (
              <Skull className="w-7 h-7 sm:w-10 sm:h-10 text-rose-400" />
            )}
          </div>
        </div>

        {/* Title & Rank */}
        <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold font-display text-white">
          {stats.isTimeUp
            ? "TIME'S UP! BLITZ FINISHED!"
            : isWinner
            ? 'CHAMPION OF THE ARENA!'
            : stats.rank <= 3
            ? 'PODIUM FINISH!'
            : 'GAME OVER'}
        </h2>

        <div className="flex items-center gap-1.5 mt-0.5 mb-3 text-xs sm:text-sm">
          <span className="text-slate-400">
            {stats.isTimeUp ? 'Blitz Final Rank:' : 'Final Placement:'}
          </span>
          <span
            className={`font-bold font-mono-nums ${
              isWinner ? 'text-amber-400 text-base' : stats.rank <= 5 ? 'text-cyan-400' : 'text-slate-200'
            }`}
          >
            #{stats.rank}
          </span>
        </div>

        {/* Match Coins Reward Banner */}
        <div className="w-full mb-3 p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-gradient-to-r from-amber-500/15 via-yellow-500/10 to-amber-500/15 border border-amber-500/40 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
              <Coins className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
            <div className="text-left">
              <span className="text-[11px] sm:text-xs font-bold text-amber-200 block">Match Reward</span>
              <span className="text-[9px] sm:text-[10px] text-slate-400 block">
                {stats.coinsCollectedInMatch > 0 ? `+${stats.coinsCollectedInMatch} arena coins found` : 'Combat & placement bonus'}
              </span>
            </div>
          </div>
          <span className="text-sm sm:text-base font-extrabold font-mono-nums text-amber-300">
            +{stats.coinsEarned.toLocaleString()} Coins
          </span>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-2 w-full mb-4 sm:mb-5 text-left">
          {/* Score */}
          <div className="p-2.5 sm:p-3 rounded-xl bg-slate-950/60 border border-slate-800/80">
            <span className="text-[9px] sm:text-[10px] uppercase font-semibold text-slate-400 flex items-center gap-1">
              <Award className="w-3 h-3 text-cyan-400" /> Final Score
            </span>
            <span className="text-sm sm:text-lg font-bold font-mono-nums text-cyan-300 mt-0.5 block">
              {stats.score.toLocaleString()}
            </span>
          </div>

          {/* Kills */}
          <div className="p-2.5 sm:p-3 rounded-xl bg-slate-950/60 border border-slate-800/80">
            <span className="text-[9px] sm:text-[10px] uppercase font-semibold text-slate-400 flex items-center gap-1">
              <Flame className="w-3 h-3 text-rose-400" /> Eliminations
            </span>
            <span className="text-sm sm:text-lg font-bold font-mono-nums text-white mt-0.5 block">
              {stats.kills}
            </span>
          </div>

          {/* Survival Time */}
          <div className="p-2.5 sm:p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 col-span-2 flex items-center justify-between">
            <span className="text-[9px] sm:text-[10px] uppercase font-semibold text-slate-400 flex items-center gap-1">
              <Timer className="w-3 h-3 text-amber-400" /> Survival Time
            </span>
            <span className="text-xs sm:text-sm font-bold font-mono-nums text-slate-200">
              {formatTime(stats.survivalTime)}
            </span>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex flex-col gap-2 w-full">
          <button
            onClick={onPlayAgain}
            className="w-full py-3 sm:py-3.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 active:scale-95 text-white font-bold text-xs sm:text-sm tracking-wide shadow-lg shadow-cyan-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> PLAY AGAIN
          </button>

          <div className="grid grid-cols-2 gap-2 w-full">
            <button
              onClick={onOpenSkins}
              className="py-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-700/90 active:scale-95 text-slate-200 font-semibold text-xs border border-slate-700/60 transition-colors flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Skins & Shop
            </button>
            <button
              onClick={onReturnToMenu}
              className="py-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-700/90 active:scale-95 text-slate-200 font-semibold text-xs border border-slate-700/60 transition-colors"
            >
              Main Menu
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
