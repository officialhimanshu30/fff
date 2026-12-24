import React, { useState } from 'react';
import { ArrowLeft, Check, Coins, Lock, Plus, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';
import { audio } from '../game/audio';
import { isSkinUnlocked, SKINS } from '../game/skins';
import { GameStats, Skin } from '../game/types';
import { SkinPreview } from './SkinPreview';

interface SkinLockerProps {
  currentSkinId: string;
  onSelectSkin: (skinId: string) => void;
  onClose: () => void;
  stats: GameStats;
  onBuySkin: (skinId: string, price: number) => boolean;
  onOpenCoinShop: () => void;
}

export const SkinLocker: React.FC<SkinLockerProps> = ({
  currentSkinId,
  onSelectSkin,
  onClose,
  stats,
  onBuySkin,
  onOpenCoinShop,
}) => {
  const [selectedPreviewSkin, setSelectedPreviewSkin] = useState<Skin>(
    SKINS.find((s) => s.id === currentSkinId) || SKINS[0]
  );
  const [purchaseSuccess, setPurchaseSuccess] = useState<string | null>(null);

  const isCurrentUnlocked = isSkinUnlocked(selectedPreviewSkin, stats);
  const isCurrentlyEquipped = currentSkinId === selectedPreviewSkin.id;
  const coinPrice = selectedPreviewSkin.coinPrice || 20000;
  const canAfford = stats.coins >= coinPrice;

  const handlePurchase = () => {
    if (!canAfford) {
      onOpenCoinShop();
      return;
    }

    const success = onBuySkin(selectedPreviewSkin.id, coinPrice);
    if (success) {
      audio.playCoinSound();
      setPurchaseSuccess(`Unlocked ${selectedPreviewSkin.name}!`);
      setTimeout(() => setPurchaseSuccess(null), 3000);

      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.6 },
          colors: ['#fbbf24', '#f59e0b', '#38bdf8'],
        });
      } catch {}
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-xl flex flex-col p-3 sm:p-6 overflow-y-auto">
      {/* Header (Mobile Resized) */}
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between pb-3 sm:pb-4 border-b border-slate-800 gap-2 sticky top-0 bg-slate-950/95 z-10">
        <button
          onClick={onClose}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/60 transition-colors text-xs sm:text-sm font-medium active:scale-95"
        >
          <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          <span className="hidden sm:inline">Back to Arena</span>
          <span className="sm:hidden">Back</span>
        </button>

        <div className="flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-cyan-400" />
          <h1 className="text-base sm:text-2xl font-bold font-display text-white">
            Skin Locker
          </h1>
        </div>

        {/* Coins Counter & Shop Shortcut */}
        <div className="flex items-center gap-1.5">
          <div className="px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/40 flex items-center gap-1.5">
            <Coins className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-xs sm:text-sm font-bold font-mono-nums text-amber-300">
              {stats.coins.toLocaleString()}
            </span>
          </div>
          <button
            onClick={onOpenCoinShop}
            className="flex items-center gap-1 px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 font-bold text-[11px] sm:text-xs shadow-md shadow-amber-500/20 transition-all"
            title="Earn more coins"
          >
            <Plus className="w-3 h-3" />
            <span>Vault</span>
          </button>
        </div>
      </div>

      {purchaseSuccess && (
        <div className="max-w-5xl w-full mx-auto mt-2 py-1.5 px-3 rounded-xl bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 text-xs font-semibold text-center animate-in fade-in">
          {purchaseSuccess}
        </div>
      )}

      {/* Main Content Layout (Responsive Flex on Mobile, Grid on Desktop) */}
      <div className="max-w-5xl w-full mx-auto flex-1 flex flex-col lg:grid lg:grid-cols-12 gap-4 lg:gap-6 mt-3 sm:mt-5">
        {/* Spotlight & Equip / Buy Card (Compact on Mobile) */}
        <div className="lg:col-span-5 flex flex-col items-center justify-between p-4 sm:p-6 bg-slate-900/70 border border-slate-800 rounded-2xl">
          <div className="flex flex-col items-center text-center w-full">
            <h2 className="text-lg sm:text-xl font-bold font-display text-white">
              {selectedPreviewSkin.name}
            </h2>
            <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5 max-w-xs">
              {selectedPreviewSkin.description}
            </p>

            {/* Live Animated Preview (Mobile Scaled) */}
            <div className="my-3 sm:my-5 relative flex items-center justify-center">
              <div
                className="w-32 h-32 sm:w-40 sm:h-40 rounded-full flex items-center justify-center border border-slate-700/50"
                style={{
                  background: `radial-gradient(circle, ${selectedPreviewSkin.headColor}15 0%, transparent 70%)`,
                }}
              >
                <SkinPreview skin={selectedPreviewSkin} size={115} />
              </div>

              {!isCurrentUnlocked && (
                <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm rounded-full flex flex-col items-center justify-center p-3 text-center">
                  <Lock className="w-6 h-6 text-amber-400 mb-1" />
                  <span className="text-xs font-bold text-amber-300 flex items-center gap-1 font-mono-nums">
                    <Coins className="w-3.5 h-3.5" /> {coinPrice.toLocaleString()}
                  </span>
                  <span className="text-[9px] sm:text-[10px] text-slate-300 mt-0.5 leading-tight max-w-[120px]">
                    {selectedPreviewSkin.unlockRequirement?.description}
                  </span>
                </div>
              )}
            </div>

            {/* Skin Attributes (Compact) */}
            <div className="w-full flex justify-around text-center py-2 sm:py-2.5 bg-slate-950/60 rounded-xl border border-slate-800/80 mb-2 text-xs">
              <div>
                <span className="text-slate-400 block text-[9px] uppercase font-semibold">
                  Pattern
                </span>
                <span className="font-semibold text-slate-200 capitalize text-[11px]">
                  {selectedPreviewSkin.pattern}
                </span>
              </div>
              <div className="w-px bg-slate-800" />
              <div>
                <span className="text-slate-400 block text-[9px] uppercase font-semibold">
                  Eyes
                </span>
                <span className="font-semibold text-slate-200 capitalize text-[11px]">
                  {selectedPreviewSkin.eyeType}
                </span>
              </div>
              <div className="w-px bg-slate-800" />
              <div>
                <span className="text-slate-400 block text-[9px] uppercase font-semibold">
                  Trail
                </span>
                <span className="font-semibold text-slate-200 capitalize text-[11px]">
                  {selectedPreviewSkin.trailType}
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons: Equip or Buy */}
          <div className="w-full mt-2 sm:mt-3 flex flex-col gap-1.5">
            {isCurrentlyEquipped ? (
              <button
                disabled
                className="w-full py-2.5 sm:py-3 rounded-xl bg-slate-800/80 border border-cyan-500/50 text-cyan-400 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-default"
              >
                <Check className="w-4 h-4" /> Equipped
              </button>
            ) : isCurrentUnlocked ? (
              <button
                onClick={() => {
                  onSelectSkin(selectedPreviewSkin.id);
                }}
                className="w-full py-2.5 sm:py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 active:scale-95 text-white font-semibold text-xs sm:text-sm shadow-lg shadow-cyan-600/30 transition-all flex items-center justify-center gap-2"
              >
                Equip Skin
              </button>
            ) : (
              <>
                {/* Buy with Coins Button (Price: 20,000 - 30,000) */}
                <button
                  onClick={handlePurchase}
                  className={`w-full py-2.5 sm:py-3 rounded-xl font-bold text-xs sm:text-sm shadow-lg transition-all flex items-center justify-center gap-2 active:scale-[0.98] ${
                    canAfford
                      ? 'bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 shadow-amber-500/25'
                      : 'bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/40'
                  }`}
                >
                  <Coins className="w-4 h-4 fill-current shrink-0" />
                  {canAfford ? (
                    <span>Unlock for {coinPrice.toLocaleString()} Coins</span>
                  ) : (
                    <span>Need {(coinPrice - stats.coins).toLocaleString()} More Coins</span>
                  )}
                </button>

                <div className="text-[10px] sm:text-[11px] text-slate-400 text-center truncate">
                  or earn via: {selectedPreviewSkin.unlockRequirement?.description}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Right Side: Grid of All Skins (Mobile Resized) */}
        <div className="lg:col-span-7 flex flex-col gap-2 sm:gap-3">
          <div className="flex items-center justify-between text-[11px] sm:text-xs text-slate-400 pb-0.5">
            <span>Skins Catalog ({SKINS.length})</span>
            <span>
              Unlocked: {SKINS.filter((s) => isSkinUnlocked(s, stats)).length}/{SKINS.length}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3 overflow-y-auto max-h-[46vh] sm:max-h-[500px] pr-1 pb-4">
            {SKINS.map((skin) => {
              const unlocked = isSkinUnlocked(skin, stats);
              const isSelected = selectedPreviewSkin.id === skin.id;
              const isEquipped = currentSkinId === skin.id;
              const price = skin.coinPrice || 20000;

              return (
                <button
                  key={skin.id}
                  onClick={() => setSelectedPreviewSkin(skin)}
                  className={`relative p-2 sm:p-3 rounded-xl flex flex-col items-center gap-1.5 border transition-all text-left active:scale-95 ${
                    isSelected
                      ? 'bg-slate-800/90 border-cyan-400 ring-2 ring-cyan-500/40 shadow-lg'
                      : 'bg-slate-900/40 border-slate-800 hover:bg-slate-800/50 hover:border-slate-700'
                  }`}
                >
                  {/* Status Indicator */}
                  {isEquipped && (
                    <div className="absolute top-1.5 left-1.5 p-0.5 rounded-md bg-cyan-500/20 text-cyan-400 border border-cyan-500/40">
                      <Check className="w-3 h-3" />
                    </div>
                  )}

                  {!unlocked && (
                    <div className="absolute top-1.5 right-1.5 px-1 py-0.5 rounded-md bg-slate-950/85 text-amber-300 border border-amber-500/40 text-[9px] font-mono-nums font-bold flex items-center gap-0.5">
                      <Coins className="w-2.5 h-2.5" />
                      <span>{Math.round(price / 1000)}k</span>
                    </div>
                  )}

                  {/* Thumbnail Preview */}
                  <div className="w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center">
                    <SkinPreview skin={skin} size={58} />
                  </div>

                  {/* Label */}
                  <div className="w-full text-center">
                    <span className="text-[11px] sm:text-xs font-semibold text-slate-200 block truncate">
                      {skin.name}
                    </span>
                    <span className="text-[9px] sm:text-[10px] text-slate-400 block capitalize">
                      {unlocked ? skin.pattern : `${price.toLocaleString()} Coins`}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
