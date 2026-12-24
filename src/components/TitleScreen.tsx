import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Coins, Crown, Flame, Infinity, Lock, Play, Plus, Settings, Sparkles, Trophy, Volume2, VolumeX, Zap } from 'lucide-react';
import { audio } from '../game/audio';
import { getSkinById, isSkinUnlocked, SKINS } from '../game/skins';
import { GameMode, GameStats } from '../game/types';
import { SkinPreview } from './SkinPreview';
import { BannerAd } from './ads/BannerAd';

interface TitleScreenProps {
  playerName: string;
  onPlayerNameChange: (name: string) => void;
  currentSkinId: string;
  gameMode: GameMode;
  onSelectGameMode: (mode: GameMode) => void;
  onStartGame: () => void;
  onOpenSkins: () => void;
  onSelectSkin?: (skinId: string) => void;
  onOpenRecords: () => void;
  onOpenSettings: () => void;
  onOpenCoinShop: () => void;
  onWatchRewardedAd?: () => void;
  rewardedCooldown?: number;
  stats: GameStats;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  playerName,
  onPlayerNameChange,
  currentSkinId,
  gameMode,
  onSelectGameMode,
  onStartGame,
  onOpenSkins,
  onSelectSkin,
  onOpenRecords,
  onOpenSettings,
  onOpenCoinShop,
  onWatchRewardedAd,
  rewardedCooldown = 0,
  stats,
}) => {
  const [muted, setMuted] = React.useState(audio.getMuted());
  const [lockNotice, setLockNotice] = useState<string | null>(null);
  const equippedSkin = getSkinById(currentSkinId);

  const toggleMute = () => {
    const newMuted = audio.toggleMute();
    setMuted(newMuted);
  };

  // Quick skin cycling for mobile
  const handleCycleSkin = (direction: 'prev' | 'next') => {
    if (!onSelectSkin) {
      onOpenSkins();
      return;
    }
    const currentIndex = SKINS.findIndex((s) => s.id === currentSkinId);
    let nextIndex = direction === 'next' ? currentIndex + 1 : currentIndex - 1;
    if (nextIndex >= SKINS.length) nextIndex = 0;
    if (nextIndex < 0) nextIndex = SKINS.length - 1;
    onSelectSkin(SKINS[nextIndex].id);
  };

  const isCurrentSkinUnlocked = isSkinUnlocked(equippedSkin, stats);

  return (
    <div className="relative h-full w-full flex flex-col bg-slate-950 text-slate-100 overflow-y-auto selection:bg-cyan-500 selection:text-white pb-8">
      {/* 1. Top Banner Ad (AdMob Banner) */}
      <BannerAd className="sticky top-0 z-30 shadow-md" />

      {/* Cooldown Lock Notification Toast */}
      {lockNotice && (
        <div className="sticky top-[56px] z-40 mx-auto max-w-md w-full px-4 py-1.5 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="bg-amber-500 text-slate-950 font-bold text-xs py-2 px-3 rounded-xl shadow-xl border border-amber-300 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 shrink-0 stroke-[2.5]" />
              {lockNotice}
            </span>
            <button onClick={() => setLockNotice(null)} className="font-black px-1.5 py-0.5 rounded hover:bg-black/10">✕</button>
          </div>
        </div>
      )}

      {/* Top Bar (Mobile Optimized) */}
      <header className="w-full flex items-center justify-between gap-2 px-3 sm:px-6 py-2.5 sm:py-3 border-b border-slate-800/80 bg-slate-950/95 backdrop-blur-md z-20 sticky top-[52px]">
        <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
          <img
            src="/icon.png"
            alt="Snake Rush Icon"
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl object-cover shadow-md border border-lime-400/40"
          />
          <div className="flex flex-col">
            <span className="text-base sm:text-lg font-black font-display tracking-tight text-white flex items-center gap-1 leading-none">
              SNAKE <span className="text-lime-400">RUSH</span>
            </span>
          </div>
        </div>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
          <button
            onClick={onOpenSkins}
            className="hover:text-cyan-400 transition-colors whitespace-nowrap flex items-center gap-1.5"
          >
            <Sparkles className="w-4 h-4 text-cyan-400" /> Skins
          </button>
          <button
            onClick={onOpenCoinShop}
            className="hover:text-amber-400 transition-colors whitespace-nowrap flex items-center gap-1.5 text-amber-300"
          >
            <Coins className="w-4 h-4 text-amber-400" /> Bounties
          </button>
          <button
            onClick={onOpenRecords}
            className="hover:text-cyan-400 transition-colors whitespace-nowrap flex items-center gap-1.5"
          >
            <Trophy className="w-4 h-4 text-amber-400" /> Career Records
          </button>
          <button
            onClick={onOpenSettings}
            className="hover:text-cyan-400 transition-colors whitespace-nowrap flex items-center gap-1.5"
          >
            <Settings className="w-4 h-4 text-slate-400" /> Settings
          </button>
        </nav>

        {/* Action Controls & Coins */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Coin Balance with Plus Button for +100 Rewarded Coins */}
          <div className="flex items-center gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/40">
            <button
              onClick={onOpenCoinShop}
              className="flex items-center gap-1.5 hover:text-amber-200 transition-colors cursor-pointer"
              title="Open Coin Vault & Bounties"
            >
              <Coins className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="text-xs sm:text-sm font-bold font-mono-nums text-amber-300">
                {stats.coins.toLocaleString()}
              </span>
            </button>

            {/* Click Plus icon to watch Ad and get +100 Coins (Locked for 30s after 1 ad) */}
            {rewardedCooldown > 0 ? (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setLockNotice(`Ad Locked: Please wait ${rewardedCooldown}s before watching another ad!`);
                  setTimeout(() => setLockNotice(null), 3000);
                }}
                className="px-1.5 py-0.5 rounded-full bg-slate-900 border border-amber-500/40 text-amber-400 flex items-center gap-0.5 shrink-0 shadow-sm transition-all cursor-not-allowed relative group"
                title={`Ad Locked: Wait ${rewardedCooldown}s before watching another ad`}
              >
                <Lock className="w-2.5 h-2.5 text-amber-400" />
                <span className="text-[10px] font-bold font-mono text-amber-300">
                  {rewardedCooldown}s
                </span>
                <span className="absolute -bottom-8 right-0 bg-slate-900 text-amber-300 text-[10px] font-bold px-2 py-0.5 rounded shadow-lg border border-amber-500/30 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-30">
                  Locked ({rewardedCooldown}s)
                </span>
              </button>
            ) : (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (onWatchRewardedAd) {
                    onWatchRewardedAd();
                  } else {
                    onOpenCoinShop();
                  }
                }}
                className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-gradient-to-tr from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 flex items-center justify-center shrink-0 shadow-sm active:scale-90 transition-transform cursor-pointer relative group animate-pulse"
                title="Watch Ad: Get +100 Free Coins!"
              >
                <Plus className="w-3 h-3 stroke-[3]" />
                <span className="absolute -bottom-8 right-0 bg-slate-900 text-amber-300 text-[10px] font-bold px-2 py-0.5 rounded shadow-lg border border-amber-500/30 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-30">
                  +100 Coins (Ad)
                </span>
              </button>
            )}
          </div>

          <button
            onClick={toggleMute}
            className="p-1.5 sm:p-2 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
            title={muted ? 'Unmute' : 'Mute'}
            aria-label="Toggle sound"
          >
            {muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
          </button>

          <button
            onClick={onStartGame}
            className="px-3.5 sm:px-5 py-1.5 sm:py-2 text-xs font-bold uppercase tracking-wider text-white bg-cyan-600 hover:bg-cyan-500 active:scale-95 rounded-lg shadow-md shadow-cyan-600/30 transition-all whitespace-nowrap"
          >
            PLAY
          </button>
        </div>
      </header>

      {/* Mobile Quick Action Strip (only on mobile screens) */}
      <div className="md:hidden flex items-center justify-around py-2 px-2 bg-slate-900/70 border-b border-slate-800/80 text-xs">
        <button
          onClick={onOpenSkins}
          className="flex items-center gap-1 py-1.5 px-2.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" /> Skins
        </button>
        <button
          onClick={onOpenCoinShop}
          className="flex items-center gap-1 py-1.5 px-2.5 rounded-lg text-amber-300 hover:bg-slate-800 transition-colors"
        >
          <Coins className="w-3.5 h-3.5 text-amber-400" /> Bounties
        </button>
        <button
          onClick={onOpenRecords}
          className="flex items-center gap-1 py-1.5 px-2.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <Trophy className="w-3.5 h-3.5 text-amber-400" /> Records
        </button>
        <button
          onClick={onOpenSettings}
          className="flex items-center gap-1 py-1.5 px-2.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <Settings className="w-3.5 h-3.5 text-slate-400" /> Settings
        </button>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 max-w-xl w-full mx-auto px-3 sm:px-4 py-3 sm:py-5 flex flex-col items-center justify-center z-10 gap-3 sm:gap-4">
        {/* CENTERPIECE: PLAYER SNAKE SHOWCASE ARENA STAGE (Prominently visible on Mobile) */}
        <div className="w-full bg-slate-900/90 backdrop-blur-xl border border-slate-800 rounded-2xl sm:rounded-3xl p-4 sm:p-5 shadow-2xl flex flex-col items-center relative overflow-hidden">
          {/* Subtle Ambient Radial Glow */}
          <div
            className="absolute inset-0 pointer-events-none opacity-30"
            style={{
              background: `radial-gradient(circle at center, ${equippedSkin.headColor}33 0%, transparent 70%)`,
            }}
          />

          {/* Header Row above Snake */}
          <div className="w-full flex items-center justify-between z-10 mb-1">
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <img src="/icon.png" alt="" className="w-3.5 h-3.5 rounded object-cover" />
              <span>Snake Rush Champion</span>
            </span>
            <button
              onClick={onOpenSkins}
              className="text-[10px] sm:text-xs font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-0.5"
            >
              Skin Locker &gt;
            </button>
          </div>

          {/* Interactive Snake Slither Stage with Left/Right Quick Cycle Buttons */}
          <div className="w-full flex items-center justify-between gap-2 sm:gap-4 my-1 z-10">
            {/* Prev Skin Button */}
            <button
              onClick={() => handleCycleSkin('prev')}
              className="p-2 sm:p-2.5 rounded-xl bg-slate-950/70 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 active:scale-95 transition-all"
              title="Previous Skin"
              aria-label="Previous Skin"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            {/* Glowing Slithering Snake Canvas (Large & Crisp on Mobile) */}
            <div
              onClick={onOpenSkins}
              className="relative cursor-pointer flex flex-col items-center justify-center group"
              title="Click to customize skin"
            >
              <div
                className="w-36 h-36 sm:w-44 sm:h-44 rounded-full flex items-center justify-center border-2 border-slate-700/60 group-hover:border-cyan-400/80 shadow-2xl transition-all overflow-hidden"
                style={{
                  background: `radial-gradient(circle, ${equippedSkin.headColor}20 0%, #060913 75%)`,
                }}
              >
                <SkinPreview skin={equippedSkin} size={130} />
              </div>

              {/* Status Badge */}
              <div className="mt-2 text-center">
                <span className="text-sm sm:text-base font-black font-display text-white block">
                  {equippedSkin.name}
                </span>
                <span className="text-[10px] sm:text-[11px] text-slate-400 capitalize">
                  {equippedSkin.pattern} pattern &bull; {equippedSkin.eyeType} eyes
                </span>
                {!isCurrentSkinUnlocked && (
                  <span className="inline-block mt-0.5 px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 text-[10px] font-semibold">
                    Locked &bull; Open Locker ({equippedSkin.coinPrice?.toLocaleString() || '20,000'} coins)
                  </span>
                )}
              </div>
            </div>

            {/* Next Skin Button */}
            <button
              onClick={() => handleCycleSkin('next')}
              className="p-2 sm:p-2.5 rounded-xl bg-slate-950/70 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 active:scale-95 transition-all"
              title="Next Skin"
              aria-label="Next Skin"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Nickname Input inside Stage */}
          <div className="w-full mt-3 z-10">
            <div className="relative">
              <input
                id="nickname-input"
                type="text"
                maxLength={16}
                value={playerName}
                onChange={(e) => onPlayerNameChange(e.target.value)}
                placeholder="Enter snake nickname..."
                className="w-full px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 font-semibold text-center text-xs sm:text-sm focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 transition-all"
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[9px] font-mono-nums text-slate-500">
                TAG
              </div>
            </div>
          </div>
        </div>

        {/* Combat Bounties Quick Bar */}
        <button
          onClick={onOpenCoinShop}
          className="w-full p-2.5 sm:p-3 rounded-xl bg-gradient-to-r from-amber-500/15 via-yellow-500/10 to-amber-500/15 border border-amber-500/35 hover:border-amber-400 flex items-center justify-between gap-2.5 text-left transition-all cursor-pointer active:scale-[0.99]"
        >
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
              <Coins className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="text-xs sm:text-sm font-bold text-amber-200 block truncate">
                Combat Bounties & Coin Shop
              </span>
              <span className="text-[10px] sm:text-[11px] text-slate-400 block truncate">
                First Blood (200 coins) & Gladiator (500 coins)
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg bg-amber-500 text-slate-950 font-bold text-[10px] sm:text-xs shadow-sm shrink-0">
            <span>Earn</span>
            <Plus className="w-3 h-3 stroke-[3]" />
          </div>
        </button>

        {/* Mode Selection Cards */}
        <div className="w-full">
          <span className="block text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
            Select Game Mode
          </span>
          <div className="grid grid-cols-3 gap-2">
            {/* Battle Royale */}
            <button
              onClick={() => onSelectGameMode('battle_royale')}
              className={`p-2 sm:p-2.5 rounded-xl border text-left flex flex-col gap-0.5 transition-all active:scale-95 ${
                gameMode === 'battle_royale'
                  ? 'bg-cyan-600/25 border-cyan-400 shadow-md shadow-cyan-600/15'
                  : 'bg-slate-900/60 border-slate-800 hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center justify-between">
                <Crown
                  className={`w-3.5 h-3.5 ${
                    gameMode === 'battle_royale' ? 'text-amber-400' : 'text-slate-400'
                  }`}
                />
                <span className="text-[9px] font-mono-nums text-slate-400">35 BOTS</span>
              </div>
              <span
                className={`text-[11px] sm:text-xs font-bold block truncate mt-0.5 ${
                  gameMode === 'battle_royale' ? 'text-cyan-300' : 'text-slate-200'
                }`}
              >
                Battle Royale
              </span>
              <span className="text-[9px] text-slate-400 block truncate">
                Reach #1 King
              </span>
            </button>

            {/* 3-Min Blitz */}
            <button
              onClick={() => onSelectGameMode('blitz_rush')}
              className={`p-2 sm:p-2.5 rounded-xl border text-left flex flex-col gap-0.5 transition-all active:scale-95 ${
                gameMode === 'blitz_rush'
                  ? 'bg-amber-600/25 border-amber-400 shadow-md shadow-amber-600/15'
                  : 'bg-slate-900/60 border-slate-800 hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center justify-between">
                <Zap
                  className={`w-3.5 h-3.5 ${
                    gameMode === 'blitz_rush' ? 'text-amber-400' : 'text-slate-400'
                  }`}
                />
                <span className="text-[9px] font-mono-nums text-slate-400">3:00</span>
              </div>
              <span
                className={`text-[11px] sm:text-xs font-bold block truncate mt-0.5 ${
                  gameMode === 'blitz_rush' ? 'text-amber-300' : 'text-slate-200'
                }`}
              >
                Blitz Rush
              </span>
              <span className="text-[9px] text-slate-400 block truncate">
                Score frenzy
              </span>
            </button>

            {/* Endless Arena */}
            <button
              onClick={() => onSelectGameMode('endless')}
              className={`p-2 sm:p-2.5 rounded-xl border text-left flex flex-col gap-0.5 transition-all active:scale-95 ${
                gameMode === 'endless'
                  ? 'bg-emerald-600/25 border-emerald-400 shadow-md shadow-emerald-600/15'
                  : 'bg-slate-900/60 border-slate-800 hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center justify-between">
                <Infinity
                  className={`w-3.5 h-3.5 ${
                    gameMode === 'endless' ? 'text-emerald-400' : 'text-slate-400'
                  }`}
                />
                <span className="text-[9px] font-mono-nums text-slate-400">CHILL</span>
              </div>
              <span
                className={`text-[11px] sm:text-xs font-bold block truncate mt-0.5 ${
                  gameMode === 'endless' ? 'text-emerald-300' : 'text-slate-200'
                }`}
              >
                Endless
              </span>
              <span className="text-[9px] text-slate-400 block truncate">
                Practice mode
              </span>
            </button>
          </div>
        </div>

        {/* Big PLAY Button */}
        <button
          onClick={() => {
            if (!isCurrentSkinUnlocked) {
              onOpenSkins();
            } else {
              onStartGame();
            }
          }}
          className={`w-full py-3.5 sm:py-4 rounded-xl sm:rounded-2xl font-black text-sm sm:text-base tracking-wider shadow-xl active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer ${
            isCurrentSkinUnlocked
              ? 'bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white shadow-cyan-600/35'
              : 'bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white shadow-amber-600/35 animate-pulse'
          }`}
        >
          {isCurrentSkinUnlocked ? (
            <>
              <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current" /> PLAY NOW
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" /> UNLOCK SKIN TO PLAY ({equippedSkin.coinPrice?.toLocaleString() || '20,000'} COINS)
            </>
          )}
        </button>

        {/* Career Record Footer */}
        <div className="w-full flex items-center justify-between px-2 pt-1 text-[11px] sm:text-xs text-slate-400">
          <div className="flex items-center gap-1">
            <Trophy className="w-3.5 h-3.5 text-amber-400" />
            <span>Best Score:</span>
            <strong className="font-mono-nums text-slate-200">{stats.bestScore.toLocaleString()}</strong>
          </div>
          <div className="flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-rose-400" />
            <span>Total Kills:</span>
            <strong className="font-mono-nums text-slate-200">{stats.totalKills}</strong>
          </div>
        </div>
      </main>
    </div>
  );
};
