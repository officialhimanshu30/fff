import React, { useState, useEffect } from 'react';
import { ChevronDown, ChevronUp, Coins, Crown, Flame, Pause, Play, Skull, Timer, Trophy, Volume2, VolumeX, Zap } from 'lucide-react';
import { audio } from '../game/audio';
import { GameEngine } from '../game/engine';
import { Minimap } from './Minimap';

interface HUDProps {
  engine: GameEngine | null;
  isPaused: boolean;
  onTogglePause: () => void;
  onBoostStart: () => void;
  onBoostEnd: () => void;
  isBoosting: boolean;
  userCoins?: number;
  onBuyExtraBoost?: () => boolean;
}

export const HUD: React.FC<HUDProps> = ({
  engine,
  isPaused,
  onTogglePause,
  onBoostStart,
  onBoostEnd,
  isBoosting,
  userCoins = 0,
  onBuyExtraBoost,
}) => {
  const [muted, setMuted] = useState(audio.getMuted());
  const [showFullLeaderboard, setShowFullLeaderboard] = useState(false);
  const [buyFeedback, setBuyFeedback] = useState<string | null>(null);

  // Live ticker so HUD stats and Blitz Rush countdown update continuously and smoothly in real time
  const [, setTick] = useState(0);

  useEffect(() => {
    if (!engine || isPaused) return;

    // 100ms interval keeps Blitz timer, boost energy meter, kills, and live scores perfectly in sync
    const interval = setInterval(() => {
      setTick((t) => (t + 1) % 1000000);
    }, 100);

    return () => clearInterval(interval);
  }, [engine, isPaused]);

  if (!engine) return null;

  const player = engine.playerSnake;
  const isAlive = player?.isAlive ?? false;
  const score = Math.floor(player?.score ?? 0);
  const kills = player?.kills ?? 0;
  const matchCoins = engine.coinsCollectedInMatch;
  const leaderboard = engine.leaderboard;

  // Find player rank
  const playerRankEntry = leaderboard.find((item) => item.isPlayer);
  const currentRank = playerRankEntry ? playerRankEntry.rank : Math.max(1, engine.playerBestRank);
  const totalSnakes = engine.snakes.filter((s) => s.isAlive).length;

  const handleToggleMute = () => {
    const newMuted = audio.toggleMute();
    setMuted(newMuted);
  };

  const formatTime = (seconds: number) => {
    const s = Math.max(0, Math.ceil(seconds));
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-2 sm:p-4 md:p-6 overflow-hidden select-none">
      {/* --- TOP ROW (Mobile Resized) --- */}
      <div className="flex items-start justify-between gap-2 sm:gap-4 w-full">
        {/* Left: Player Stats Panel (Compact on Mobile) */}
        <div className="flex flex-col gap-1.5 sm:gap-2">
          <div className="bg-slate-900/90 backdrop-blur-md border border-slate-700/60 rounded-xl px-2.5 py-1.5 sm:px-4 sm:py-2 shadow-xl flex items-center gap-2 sm:gap-3.5 pointer-events-auto">
            {/* Rank */}
            <div className="flex items-center gap-1">
              <Trophy className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400 shrink-0" />
              <div className="flex items-baseline gap-0.5">
                <span className="text-sm sm:text-lg font-bold font-mono-nums text-white">
                  #{currentRank}
                </span>
                <span className="text-[10px] sm:text-xs text-slate-400 font-mono-nums">
                  /{totalSnakes}
                </span>
              </div>
            </div>

            <span className="text-slate-700">|</span>

            {/* Score */}
            <div className="flex flex-col">
              <span className="text-[8px] sm:text-[9px] uppercase font-semibold text-slate-400 tracking-wider">
                Score
              </span>
              <span className="text-xs sm:text-base font-bold font-mono-nums text-cyan-400">
                {score.toLocaleString()}
              </span>
            </div>

            <span className="text-slate-700">|</span>

            {/* Kills */}
            <div className="flex items-center gap-1">
              <Skull className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-rose-400 shrink-0" />
              <div className="flex flex-col">
                <span className="text-[8px] sm:text-[9px] uppercase font-semibold text-slate-400 tracking-wider">
                  Kills
                </span>
                <span className="text-xs sm:text-sm font-bold font-mono-nums text-white">
                  {kills}
                </span>
              </div>
            </div>

            <span className="text-slate-700">|</span>

            {/* Match Coins */}
            <div className="flex items-center gap-1">
              <Coins className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-400 shrink-0" />
              <div className="flex flex-col">
                <span className="text-[8px] sm:text-[9px] uppercase font-semibold text-slate-400 tracking-wider">
                  Coins
                </span>
                <span className="text-xs sm:text-sm font-bold font-mono-nums text-amber-300">
                  +{matchCoins}
                </span>
              </div>
            </div>
          </div>

          {/* Mode Specific: Blitz Rush Timer */}
          {engine.gameMode === 'blitz_rush' && (
            <div
              className={`backdrop-blur-md border rounded-lg px-2.5 py-1 flex items-center gap-1.5 w-fit shadow-md transition-all ${
                engine.blitzTimeRemaining <= 15
                  ? 'bg-rose-500/25 border-rose-500/70 text-rose-200 animate-pulse ring-1 ring-rose-500/50'
                  : engine.blitzTimeRemaining <= 30
                  ? 'bg-amber-500/25 border-amber-500/60 text-amber-200'
                  : 'bg-amber-500/15 border-amber-500/40 text-amber-200'
              }`}
            >
              <Zap
                className={`w-3.5 h-3.5 shrink-0 ${
                  engine.blitzTimeRemaining <= 15 ? 'text-rose-400 animate-bounce' : 'text-amber-400'
                }`}
              />
              <span
                className={`text-[10px] sm:text-xs font-semibold ${
                  engine.blitzTimeRemaining <= 15 ? 'text-rose-300' : 'text-amber-300'
                }`}
              >
                Blitz:
              </span>
              <span
                className={`text-xs sm:text-sm font-bold font-mono-nums ${
                  engine.blitzTimeRemaining <= 15 ? 'text-rose-100 font-extrabold' : 'text-amber-200'
                }`}
              >
                {formatTime(engine.blitzTimeRemaining)}
              </span>
            </div>
          )}
        </div>

        {/* Center: Top Booster Button & Notifications (Mobile + Desktop) */}
        <div className="flex flex-col items-center gap-1.5 pointer-events-auto">
          {/* Top Extra Booster Button (1000 Coins, 2 max per game) */}
          {isAlive && (
            <div className="flex flex-col items-center">
              {(() => {
                const remaining = player?.boostPurchasesRemaining ?? 0;
                const currentEnergy = Math.max(0, player?.boostEnergy ?? 0);
                const canBuy = remaining > 0 && userCoins >= 1000;

                const handleBuy = () => {
                  if (remaining <= 0) {
                    setBuyFeedback('Max 2 boost purchases per game reached!');
                    setTimeout(() => setBuyFeedback(null), 2500);
                    return;
                  }
                  if (userCoins < 1000) {
                    setBuyFeedback('Need 1,000 coins!');
                    setTimeout(() => setBuyFeedback(null), 2500);
                    return;
                  }
                  if (onBuyExtraBoost) {
                    const ok = onBuyExtraBoost();
                    if (ok) {
                      setBuyFeedback('+10s Boost Added!');
                      setTimeout(() => setBuyFeedback(null), 2500);
                    }
                  }
                };

                return (
                  <div className="flex flex-col items-center gap-1">
                    <button
                      onClick={handleBuy}
                      disabled={remaining <= 0}
                      className={`flex items-center gap-1.5 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl border font-bold text-[11px] sm:text-xs shadow-lg transition-all active:scale-95 cursor-pointer ${
                        remaining > 0
                          ? 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 border-amber-300 shadow-amber-500/25 animate-pulse'
                          : 'bg-slate-900/80 text-slate-500 border-slate-800 cursor-not-allowed opacity-60'
                      }`}
                      title={
                        remaining > 0
                          ? `Buy +10s booster for 1,000 coins (${remaining} left)`
                          : 'Boost buy limit reached (max 2 per game)'
                      }
                    >
                      <Flame className="w-3.5 h-3.5 fill-current text-amber-900" />
                      <span>+10s Boost</span>
                      <div className="flex items-center gap-0.5 bg-black/25 px-1.5 py-0.5 rounded-md text-[10px] text-white">
                        <Coins className="w-2.5 h-2.5 text-amber-300" />
                        <span>1,000</span>
                      </div>
                      <span className="text-[9px] opacity-80 font-mono-nums">({remaining}/2)</span>
                    </button>

                    {/* Boost Energy Timer Indicator Bar */}
                    <div className="flex items-center gap-1.5 bg-slate-900/85 backdrop-blur-md px-2 py-0.5 rounded-full border border-slate-700/60 text-[10px]">
                      <span className="text-slate-400 font-semibold">Boost:</span>
                      <span
                        className={`font-mono-nums font-bold ${
                          currentEnergy <= 2 ? 'text-rose-400 animate-ping' : currentEnergy <= 5 ? 'text-amber-300' : 'text-cyan-300'
                        }`}
                      >
                        {currentEnergy.toFixed(1)}s
                      </span>
                    </div>

                    {buyFeedback && (
                      <span className="text-[10px] font-bold text-amber-300 bg-black/80 px-2 py-0.5 rounded border border-amber-400/50 animate-in fade-in">
                        {buyFeedback}
                      </span>
                    )}
                  </div>
                );
              })()}
            </div>
          )}

          {/* Kill Notifications Feed */}
          <div className="hidden sm:flex flex-col items-center gap-1 max-w-xs md:max-w-md">
            {engine.killNotifications.slice(0, 1).map((notif) => (
              <div
                key={notif.id}
                className={`px-2 py-0.5 rounded-lg text-[10px] font-medium backdrop-blur-md shadow-md animate-in fade-in flex items-center gap-1.5 ${
                  notif.isPlayerKiller
                    ? 'bg-cyan-500/25 border border-cyan-400/50 text-cyan-200 font-semibold'
                    : 'bg-slate-900/70 border border-slate-700/50 text-slate-300'
                }`}
              >
                <Skull className="w-2.5 h-2.5 opacity-80" />
                <span className="truncate">
                  {notif.killerName} &gt; {notif.victimName}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Controls & Collapsible Leaderboard (Mobile Resized) */}
        <div className="flex flex-col items-end gap-1.5">
          {/* Pause & Audio buttons */}
          <div className="flex items-center gap-1 pointer-events-auto">
            <button
              onClick={handleToggleMute}
              className="p-1.5 sm:p-2 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/60 backdrop-blur-md transition-colors active:scale-95"
              title={muted ? 'Unmute' : 'Mute'}
              aria-label="Toggle audio"
            >
              {muted ? <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400" />}
            </button>
            <button
              onClick={onTogglePause}
              className="p-1.5 sm:p-2 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/60 backdrop-blur-md transition-colors active:scale-95"
              title={isPaused ? 'Resume Game' : 'Pause Game'}
              aria-label="Toggle pause"
            >
              {isPaused ? <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-cyan-400" /> : <Pause className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
            </button>
          </div>

          {/* Top 10 Leaderboard Panel (Collapsible on mobile) */}
          <div className="bg-slate-900/85 backdrop-blur-md border border-slate-700/60 rounded-xl p-2 sm:p-2.5 shadow-xl w-36 sm:w-48 pointer-events-auto">
            <button
              onClick={() => setShowFullLeaderboard(!showFullLeaderboard)}
              className="w-full flex items-center justify-between pb-1 sm:pb-1.5 mb-1 border-b border-slate-700/60 text-left"
            >
              <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1">
                <Crown className="w-3 h-3 text-amber-400" /> Top {showFullLeaderboard ? '10' : '4'}
              </span>
              <div className="sm:hidden text-slate-400">
                {showFullLeaderboard ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              </div>
            </button>

            <div className="flex flex-col gap-0.5 text-[10px] sm:text-xs">
              {(showFullLeaderboard ? leaderboard : leaderboard.slice(0, 4)).map((entry) => (
                <div
                  key={entry.id}
                  className={`flex items-center justify-between px-1.5 py-0.5 rounded transition-colors ${
                    entry.isPlayer
                      ? 'bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/40'
                      : 'text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-1 truncate pr-1">
                    <span className="text-[9px] font-mono-nums text-slate-400 w-3 text-right">
                      {entry.rank}.
                    </span>
                    {entry.rank === 1 && (
                      <Crown className="w-2.5 h-2.5 text-amber-400 shrink-0" />
                    )}
                    <span className="truncate max-w-[65px] sm:max-w-[100px]">{entry.name}</span>
                  </div>
                  <span className="font-mono-nums text-[9px] sm:text-[10px] text-slate-400 shrink-0">
                    {entry.score.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* --- BOTTOM ROW (Mobile Optimized Controls) --- */}
      <div className="flex items-end justify-between w-full pointer-events-none pb-1 sm:pb-2">
        {/* Bottom Left: Touch Steering Hint on Mobile */}
        <div className="flex items-center gap-1.5 text-[10px] sm:text-xs text-slate-400 bg-slate-900/70 backdrop-blur-md border border-slate-800 rounded-lg px-2 py-1 sm:px-3 sm:py-1.5">
          <span className="font-semibold text-slate-300">Drag/Move:</span>
          <span>Steer Snake</span>
        </div>

        {/* Bottom Right: Boost Turbo Button + Minimap */}
        <div className="flex items-end gap-2 sm:gap-3 pointer-events-auto">
          {/* Virtual Boost Turbo Button (Big Thumb Target for Mobile) */}
          {isAlive && (
            (() => {
              const boostEnergy = Math.max(0, player?.boostEnergy ?? 0);
              const hasEnergy = boostEnergy > 0;

              return (
                <button
                  onMouseDown={hasEnergy ? onBoostStart : undefined}
                  onMouseUp={onBoostEnd}
                  onTouchStart={(e) => {
                    e.preventDefault();
                    if (hasEnergy) onBoostStart();
                  }}
                  onTouchEnd={(e) => {
                    e.preventDefault();
                    onBoostEnd();
                  }}
                  className={`flex flex-col items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-full font-bold shadow-2xl transition-all select-none active:scale-90 cursor-pointer ${
                    !hasEnergy
                      ? 'bg-slate-900/90 text-slate-500 border border-slate-800 opacity-60'
                      : isBoosting
                      ? 'bg-gradient-to-tr from-amber-500 to-rose-500 text-white shadow-amber-500/50 scale-105 ring-4 ring-amber-400/50'
                      : 'bg-gradient-to-tr from-slate-800 to-slate-700 text-cyan-300 border-2 border-cyan-500/40 shadow-cyan-900/30'
                  }`}
                  title={hasEnergy ? 'Hold to Sprint / Boost' : 'No Boost Energy left! Buy at top'}
                >
                  <Flame className={`w-5 h-5 sm:w-6 sm:h-6 ${isBoosting ? 'animate-bounce text-yellow-200' : ''}`} />
                  <span className="text-[9px] sm:text-[10px] uppercase tracking-wider mt-0.5">
                    {hasEnergy ? `${boostEnergy.toFixed(0)}s` : 'EMPTY'}
                  </span>
                </button>
              );
            })()
          )}

          {/* Minimap (Mobile Resized) */}
          <Minimap engine={engine} />
        </div>
      </div>
    </div>
  );
};
