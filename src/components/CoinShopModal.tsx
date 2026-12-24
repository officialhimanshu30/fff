import React, { useState } from 'react';
import { Award, Check, Coins, Lock, Sparkles, X } from 'lucide-react';
import confetti from 'canvas-confetti';
import { audio } from '../game/audio';
import { BountyQuest, GameStats } from '../game/types';

interface CoinShopModalProps {
  stats: GameStats;
  onAddCoins: (amount: number) => void;
  onOpenSkins: () => void;
  onClose: () => void;
  onWatchRewardedAd?: () => void;
  rewardedCooldown?: number;
}

export const CoinShopModal: React.FC<CoinShopModalProps> = ({
  stats,
  onAddCoins,
  onOpenSkins,
  onClose,
  onWatchRewardedAd,
  rewardedCooldown = 0,
}) => {
  const [quests, setQuests] = useState<BountyQuest[]>(() => {
    const defaultQuests: BountyQuest[] = [
      {
        id: 'q_kills_1',
        title: 'First Blood',
        description: 'Eliminate at least 1 rival snake in battle',
        rewardCoins: 200,
        progress: Math.min(1, stats.totalKills),
        maxProgress: 1,
        isClaimed: false,
      },
      {
        id: 'q_kills_5',
        title: 'Arena Gladiator',
        description: 'Eliminate 5 rival snakes across matches',
        rewardCoins: 500,
        progress: Math.min(5, stats.totalKills),
        maxProgress: 5,
        isClaimed: false,
      },
    ];

    try {
      const saved = localStorage.getItem('snake_quests_claimed_v2');
      if (saved) {
        const claimedIds: string[] = JSON.parse(saved);
        return defaultQuests.map((q) => ({
          ...q,
          isClaimed: claimedIds.includes(q.id),
        }));
      }
    } catch {}

    return defaultQuests;
  });

  const handleClaimQuest = (questId: string) => {
    const q = quests.find((item) => item.id === questId);
    if (!q || q.isClaimed || q.progress < q.maxProgress) return;

    audio.playCoinSound();
    onAddCoins(q.rewardCoins);

    const updated = quests.map((item) =>
      item.id === questId ? { ...item, isClaimed: true } : item
    );
    setQuests(updated);

    try {
      const claimedIds = updated.filter((item) => item.isClaimed).map((item) => item.id);
      localStorage.setItem('snake_quests_claimed_v2', JSON.stringify(claimedIds));
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#fbbf24', '#f59e0b', '#38bdf8'],
      });
    } catch {}
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="max-w-lg w-full bg-slate-900 border border-slate-800 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-2xl flex flex-col gap-4 text-left my-auto">
        {/* Header & Balance */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800 gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-yellow-400 flex items-center justify-center shadow-lg shadow-amber-500/20 shrink-0">
              <Coins className="w-5 h-5 text-slate-950" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-bold font-display text-white truncate">
                Battle Bounties & Coins
              </h2>
              <span className="text-[11px] sm:text-xs text-slate-400 block truncate">
                Earn coins in battle to unlock 20k–30k skins
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/40 flex items-center gap-1.5">
              <Coins className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-xs sm:text-sm font-bold font-mono-nums text-amber-300">
                {stats.coins.toLocaleString()}
              </span>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Rewarded Video Ad Instant Coin Bonus */}
        <div className="p-3 sm:p-3.5 rounded-2xl bg-gradient-to-r from-amber-500/15 via-yellow-500/10 to-amber-500/15 border border-amber-500/40 flex items-center justify-between gap-3 shadow-md">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-black shrink-0 ${
              rewardedCooldown > 0 ? 'bg-slate-800 text-slate-400' : 'bg-amber-500 text-slate-950'
            }`}>
              {rewardedCooldown > 0 ? <Lock className="w-4 h-4 text-amber-400" /> : <Coins className="w-4 h-4" />}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-xs sm:text-sm font-black text-amber-200">
                  Watch Video Ad
                </span>
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${
                  rewardedCooldown > 0
                    ? 'bg-slate-800 text-amber-400 border-amber-500/30'
                    : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                }`}>
                  {rewardedCooldown > 0 ? `LOCKED (${rewardedCooldown}s)` : '+100 COINS'}
                </span>
              </div>
              <span className="text-[11px] text-slate-400 block truncate">
                {rewardedCooldown > 0
                  ? `Cooldown active • Wait ${rewardedCooldown}s before next ad`
                  : 'AdMob Rewarded Video • +100 Coins instant reward'}
              </span>
            </div>
          </div>

          {rewardedCooldown > 0 ? (
            <button
              disabled
              className="px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-400 font-bold text-xs flex items-center gap-1.5 cursor-not-allowed opacity-80 shrink-0"
            >
              <Lock className="w-3.5 h-3.5 text-amber-400" />
              <span>{rewardedCooldown}s</span>
            </button>
          ) : (
            <button
              onClick={() => {
                if (onWatchRewardedAd) {
                  onClose();
                  onWatchRewardedAd();
                }
              }}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black text-xs shadow-md shadow-amber-500/20 active:scale-95 transition-all shrink-0 cursor-pointer animate-pulse"
            >
              WATCH AD
            </button>
          )}
        </div>

        {/* Quests Header & List */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-bold uppercase tracking-wider flex items-center gap-1 text-[11px] sm:text-xs">
              <Award className="w-3.5 h-3.5 text-cyan-400" /> Combat Bounties
            </span>
            <span className="font-mono-nums text-[10px] sm:text-[11px]">
              {quests.filter((q) => q.isClaimed).length}/{quests.length} Completed
            </span>
          </div>

          <div className="flex flex-col gap-2 max-h-[58vh] sm:max-h-72 overflow-y-auto pr-1">
            {quests.map((q) => {
              const isReadyToClaim = !q.isClaimed && q.progress >= q.maxProgress;

              return (
                <div
                  key={q.id}
                  className="p-2.5 sm:p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between gap-2.5 text-xs"
                >
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-slate-200 text-xs sm:text-sm truncate">
                        {q.title}
                      </span>
                      <span className="text-[10px] sm:text-[11px] text-amber-400 font-mono-nums font-bold flex items-center gap-0.5 shrink-0">
                        <Coins className="w-3 h-3" /> +{q.rewardCoins.toLocaleString()}
                      </span>
                    </div>
                    <span className="text-[10px] sm:text-[11px] text-slate-400 truncate">
                      {q.description}
                    </span>
                  </div>

                  <div className="shrink-0 flex items-center">
                    {q.isClaimed ? (
                      <span className="text-[10px] sm:text-[11px] font-semibold text-slate-500 flex items-center gap-1 px-2 py-1 bg-slate-900 rounded-lg">
                        <Check className="w-3 h-3 text-emerald-400" /> Claimed
                      </span>
                    ) : isReadyToClaim ? (
                      <button
                        onClick={() => handleClaimQuest(q.id)}
                        className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 font-bold text-xs shadow-md shadow-amber-500/20 transition-all"
                      >
                        Claim
                      </button>
                    ) : (
                      <span className="text-[10px] font-mono-nums text-slate-400 px-2 py-1 bg-slate-900 rounded-md border border-slate-800">
                        {q.progress}/{q.maxProgress}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer CTAs */}
        <div className="flex items-center gap-2 pt-2 border-t border-slate-800">
          <button
            onClick={() => {
              onClose();
              onOpenSkins();
            }}
            className="flex-1 py-2.5 sm:py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 active:scale-95 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-cyan-600/30 transition-all flex items-center justify-center gap-1.5"
          >
            <Sparkles className="w-4 h-4 text-cyan-200" /> Open Skin Locker
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2.5 sm:py-3 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-300 font-semibold text-xs transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
