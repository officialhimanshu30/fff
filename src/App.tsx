import React, { useEffect, useRef, useState } from 'react';
import { CoinShopModal } from './components/CoinShopModal';
import { GameCanvas } from './components/GameCanvas';
import { GameOverModal } from './components/GameOverModal';
import { HUD } from './components/HUD';
import { LeaderboardModal } from './components/LeaderboardModal';
import { SettingsModal } from './components/SettingsModal';
import { SkinLocker } from './components/SkinLocker';
import { TitleScreen } from './components/TitleScreen';
import { AppOpenAdModal } from './components/ads/AppOpenAdModal';
import { InterstitialAdModal } from './components/ads/InterstitialAdModal';
import { RewardedAdModal } from './components/ads/RewardedAdModal';
import { App as CapacitorApp } from '@capacitor/app';
import { audio } from './game/audio';
import { GameEngine } from './game/engine';
import { ControlScheme, GameMode, GameOverResult, GameState, GameStats } from './game/types';
import {
  ADMOB_CONFIG,
  canShowAppOpenAd,
  getAppOpenAdCountToday,
  getRewardedAdCooldownRemaining,
  recordAppOpenAdImpression,
} from './services/adMobConfig';

export default function App() {
  const [gameState, setGameState] = useState<GameState>('MENU');
  const [playerName, setPlayerName] = useState<string>('NeonViper');
  const [currentSkinId, setCurrentSkinId] = useState<string>('neon_cyan');
  const [gameMode, setGameMode] = useState<GameMode>('battle_royale');
  const [controlScheme, setControlScheme] = useState<ControlScheme>('mouse');
  const [isBoosting, setIsBoosting] = useState<boolean>(false);

  // Modals
  const [showSkinLocker, setShowSkinLocker] = useState<boolean>(false);
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [showLeaderboard, setShowLeaderboard] = useState<boolean>(false);
  const [showCoinShop, setShowCoinShop] = useState<boolean>(false);

  // Game Over Details
  const [gameOverStats, setGameOverStats] = useState<GameOverResult | null>(null);

  // Career Statistics & Economy
  const [careerStats, setCareerStats] = useState<GameStats>({
    matchesPlayed: 0,
    bestScore: 0,
    totalKills: 0,
    rank1Wins: 0,
    longestLength: 0,
    coins: 0, // Starter coins for new players
    unlockedSkinIds: ['neon_cyan'],
  });

  // AdMob Ad States
  const [showRewardedAd, setShowRewardedAd] = useState<boolean>(false);
  const [showAppOpenAd, setShowAppOpenAd] = useState<boolean>(false);
  const [appOpenDailyCount, setAppOpenDailyCount] = useState<number>(() => getAppOpenAdCountToday());
  const [showInterstitialAd, setShowInterstitialAd] = useState<boolean>(false);
  const [pendingActionAfterAd, setPendingActionAfterAd] = useState<(() => void) | null>(null);
  const [rewardedCooldown, setRewardedCooldown] = useState<number>(() => getRewardedAdCooldownRemaining());
  const [matchesSinceLastInterstitial, setMatchesSinceLastInterstitial] = useState<number>(0);

  const engineRef = useRef<GameEngine | null>(null);

  // App Open Ad check (Max 3 times daily)
  useEffect(() => {
    if (canShowAppOpenAd()) {
      const count = recordAppOpenAdImpression();
      setAppOpenDailyCount(count);
      const timer = setTimeout(() => {
        setShowAppOpenAd(true);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, []);

  // Live 30s Cooldown timer for Rewarded Ad
  useEffect(() => {
    const timer = setInterval(() => {
      const remaining = getRewardedAdCooldownRemaining();
      setRewardedCooldown(remaining);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Load preferences and stats on mount
  useEffect(() => {
    try {
      const savedName = localStorage.getItem('snake_player_name');
      if (savedName) setPlayerName(savedName);

      const savedSkin = localStorage.getItem('snake_skin_id');
      if (savedSkin) setCurrentSkinId(savedSkin);

      const savedStats = localStorage.getItem('snake_career_stats');
      if (savedStats) {
        const parsed = JSON.parse(savedStats);
        setCareerStats({
          matchesPlayed: parsed.matchesPlayed || 0,
          bestScore: parsed.bestScore || 0,
          totalKills: parsed.totalKills || 0,
          rank1Wins: parsed.rank1Wins || 0,
          longestLength: parsed.longestLength || 0,
          coins: typeof parsed.coins === 'number' && parsed.coins >= 0 ? parsed.coins : 0,
          unlockedSkinIds: Array.isArray(parsed.unlockedSkinIds) && parsed.unlockedSkinIds.includes('neon_cyan')
            ? parsed.unlockedSkinIds
            : ['neon_cyan'],
        });
      }

      const savedControls = localStorage.getItem('snake_controls');
      if (savedControls) {
        setControlScheme(savedControls as ControlScheme);
      }
    } catch {
      // Ignore localStorage errors
    }
  }, []);

  const saveStats = (newStats: GameStats) => {
    setCareerStats(newStats);
    try {
      localStorage.setItem('snake_career_stats', JSON.stringify(newStats));
    } catch {}
  };

  const handlePlayerNameChange = (name: string) => {
    setPlayerName(name);
    try {
      localStorage.setItem('snake_player_name', name);
    } catch {}
  };

  const handleSelectSkin = (skinId: string) => {
    setCurrentSkinId(skinId);
    try {
      localStorage.setItem('snake_skin_id', skinId);
    } catch {}
  };

  const handleAddCoins = (amount: number) => {
    const updated: GameStats = {
      ...careerStats,
      coins: careerStats.coins + amount,
    };
    saveStats(updated);
  };

  const handleBuySkin = (skinId: string, price: number): boolean => {
    if (careerStats.coins < price) return false;

    const newUnlocked = Array.from(new Set([...(careerStats.unlockedSkinIds || []), skinId]));
    const updated: GameStats = {
      ...careerStats,
      coins: careerStats.coins - price,
      unlockedSkinIds: newUnlocked,
    };

    saveStats(updated);
    handleSelectSkin(skinId);
    return true;
  };

  const handleBuyExtraBoost = (): boolean => {
    if (careerStats.coins < 1000) return false;
    if (!engineRef.current) return false;

    const success = engineRef.current.addExtraBoostTime(10);
    if (success) {
      const updated: GameStats = {
        ...careerStats,
        coins: careerStats.coins - 1000,
      };
      saveStats(updated);
      return true;
    }
    return false;
  };

  const handleSelectControlScheme = (scheme: ControlScheme) => {
    setControlScheme(scheme);
    try {
      localStorage.setItem('snake_controls', scheme);
    } catch {}
  };

  const handleWatchRewardedAd = () => {
    const remaining = getRewardedAdCooldownRemaining();
    if (remaining > 0) {
      setRewardedCooldown(remaining);
      return;
    }
    setShowRewardedAd(true);
  };

  const handleRewardEarned = (rewardCoins: number) => {
    handleAddCoins(rewardCoins);
    setRewardedCooldown(ADMOB_CONFIG.rewardedCooldownSeconds);
  };

  const triggerInterstitialAndProceed = (action: () => void) => {
    // Interstitial ad ko kam kiya: har 3 match me sirf 1 baar interstitial chalega
    const nextMatches = matchesSinceLastInterstitial + 1;
    if (nextMatches >= ADMOB_CONFIG.interstitialMatchFrequency) {
      setMatchesSinceLastInterstitial(0);
      setPendingActionAfterAd(() => action);
      setShowInterstitialAd(true);
    } else {
      setMatchesSinceLastInterstitial(nextMatches);
      action();
    }
  };

  const handleCloseInterstitial = () => {
    setShowInterstitialAd(false);
    if (pendingActionAfterAd) {
      const act = pendingActionAfterAd;
      setPendingActionAfterAd(null);
      act();
    }
  };

  const handleGameOver = (stats: GameOverResult) => {
    setGameOverStats(stats);
    setGameState('GAME_OVER');
    audio.stopMusic();

    // Update career stats with match reward coins
    const updatedStats: GameStats = {
      ...careerStats,
      matchesPlayed: careerStats.matchesPlayed + 1,
      bestScore: Math.max(careerStats.bestScore, stats.score),
      totalKills: careerStats.totalKills + stats.kills,
      rank1Wins: careerStats.rank1Wins + (stats.rank === 1 ? 1 : 0),
      longestLength: Math.max(careerStats.longestLength, stats.score),
      coins: careerStats.coins + stats.coinsEarned,
    };
    saveStats(updatedStats);
  };

  const startGame = () => {
    audio.userInteraction();
    audio.startMusic();

    const engine = new GameEngine(handleGameOver);
    engine.initGame(playerName, currentSkinId, gameMode);
    engineRef.current = engine;

    setGameOverStats(null);
    setGameState('PLAYING');
  };

  const handleTogglePause = () => {
    if (gameState === 'PLAYING') {
      setGameState('PAUSED');
      if (engineRef.current) engineRef.current.isRunning = false;
    } else if (gameState === 'PAUSED') {
      setGameState('PLAYING');
      if (engineRef.current) engineRef.current.isRunning = true;
    }
  };

  const handleReturnToMenu = () => {
    if (engineRef.current) {
      engineRef.current.isRunning = false;
    }
    audio.stopMusic();
    audio.setBoostSound(false);
    setGameState('MENU');
    setGameOverStats(null);
  };

  // Android Hardware Back Button handler
  useEffect(() => {
    let removeListener: (() => void) | null = null;

    const setupBackListener = async () => {
      try {
        const handle = await CapacitorApp.addListener('backButton', () => {
          if (showRewardedAd) {
            setShowRewardedAd(false);
          } else if (showAppOpenAd) {
            setShowAppOpenAd(false);
          } else if (showInterstitialAd) {
            handleCloseInterstitial();
          } else if (showSkinLocker) {
            setShowSkinLocker(false);
          } else if (showSettings) {
            setShowSettings(false);
          } else if (showLeaderboard) {
            setShowLeaderboard(false);
          } else if (showCoinShop) {
            setShowCoinShop(false);
          } else if (gameState === 'PLAYING') {
            handleTogglePause();
          } else if (gameState === 'PAUSED' || gameState === 'GAME_OVER') {
            handleReturnToMenu();
          } else {
            CapacitorApp.exitApp();
          }
        });
        removeListener = () => handle.remove();
      } catch {
        // Safe fallback in web browser
      }
    };

    setupBackListener();

    return () => {
      if (removeListener) removeListener();
    };
  }, [
    showRewardedAd,
    showAppOpenAd,
    showInterstitialAd,
    showSkinLocker,
    showSettings,
    showLeaderboard,
    showCoinShop,
    gameState,
  ]);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-950 font-sans">
      {/* 1. TITLE MENU */}
      {gameState === 'MENU' && (
        <TitleScreen
          playerName={playerName}
          onPlayerNameChange={handlePlayerNameChange}
          currentSkinId={currentSkinId}
          gameMode={gameMode}
          onSelectGameMode={setGameMode}
          onStartGame={startGame}
          onOpenSkins={() => setShowSkinLocker(true)}
          onSelectSkin={handleSelectSkin}
          onOpenRecords={() => setShowLeaderboard(true)}
          onOpenSettings={() => setShowSettings(true)}
          onOpenCoinShop={() => setShowCoinShop(true)}
          onWatchRewardedAd={handleWatchRewardedAd}
          rewardedCooldown={rewardedCooldown}
          stats={careerStats}
        />
      )}

      {/* 2. ACTIVE GAMEPLAY CANVAS & HUD */}
      {(gameState === 'PLAYING' || gameState === 'PAUSED' || gameState === 'GAME_OVER') && (
        <>
          <GameCanvas
            engine={engineRef.current}
            controlScheme={controlScheme}
            isPaused={gameState === 'PAUSED'}
            onBoostChange={setIsBoosting}
          />

            <HUD
            engine={engineRef.current}
            isPaused={gameState === 'PAUSED'}
            onTogglePause={handleTogglePause}
            onBoostStart={() => {
              if (engineRef.current) {
                engineRef.current.isBoostPressed = true;
                setIsBoosting(true);
              }
            }}
            onBoostEnd={() => {
              if (engineRef.current) {
                engineRef.current.isBoostPressed = false;
                setIsBoosting(false);
              }
            }}
            isBoosting={isBoosting}
            userCoins={careerStats.coins}
            onBuyExtraBoost={handleBuyExtraBoost}
          />
        </>
      )}

      {/* 3. PAUSED OVERLAY */}
      {gameState === 'PAUSED' && (
        <div className="fixed inset-0 z-40 bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4">
          <div className="max-w-sm w-full bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center shadow-2xl space-y-4">
            <h2 className="text-2xl font-bold font-display text-white">
              GAME PAUSED
            </h2>
            <p className="text-xs text-slate-400">
              Catch your breath, check your tactics, and get back into the arena.
            </p>
            <div className="flex flex-col gap-2 pt-2">
              <button
                onClick={handleTogglePause}
                className="w-full py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-sm shadow-lg shadow-cyan-600/30 transition-all"
              >
                Resume Slithering
              </button>
              <button
                onClick={() => setShowSettings(true)}
                className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs transition-colors"
              >
                Settings
              </button>
              <button
                onClick={handleReturnToMenu}
                className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs transition-colors"
              >
                Quit to Title Menu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. GAME OVER MODAL (With Interstitial Ad) */}
      {gameState === 'GAME_OVER' && gameOverStats && (
        <GameOverModal
          stats={gameOverStats}
          onPlayAgain={() => triggerInterstitialAndProceed(startGame)}
          onOpenSkins={() => setShowSkinLocker(true)}
          onReturnToMenu={() => triggerInterstitialAndProceed(handleReturnToMenu)}
        />
      )}

      {/* 5. SKIN LOCKER MODAL */}
      {showSkinLocker && (
        <SkinLocker
          currentSkinId={currentSkinId}
          onSelectSkin={handleSelectSkin}
          onClose={() => setShowSkinLocker(false)}
          stats={careerStats}
          onBuySkin={handleBuySkin}
          onOpenCoinShop={() => setShowCoinShop(true)}
        />
      )}

      {/* 6. COIN SHOP & VAULT MODAL */}
      {showCoinShop && (
        <CoinShopModal
          stats={careerStats}
          onAddCoins={handleAddCoins}
          onOpenSkins={() => {
            setShowCoinShop(false);
            setShowSkinLocker(true);
          }}
          onClose={() => setShowCoinShop(false)}
          onWatchRewardedAd={handleWatchRewardedAd}
          rewardedCooldown={rewardedCooldown}
        />
      )}

      {/* 7. SETTINGS MODAL */}
      {showSettings && (
        <SettingsModal
          controlScheme={controlScheme}
          onSetControlScheme={handleSelectControlScheme}
          onClose={() => setShowSettings(false)}
        />
      )}

      {/* 8. CAREER RECORDS MODAL */}
      {showLeaderboard && (
        <LeaderboardModal
          stats={careerStats}
          onClose={() => setShowLeaderboard(false)}
        />
      )}

      {/* 9. ADMOB REWARDED AD MODAL (+100 Coins) */}
      <RewardedAdModal
        isOpen={showRewardedAd}
        onClose={() => setShowRewardedAd(false)}
        onRewardEarned={handleRewardEarned}
      />

      {/* 10. ADMOB APP OPEN AD (Max 3 times daily) */}
      <AppOpenAdModal
        isOpen={showAppOpenAd}
        dailyCount={appOpenDailyCount}
        onClose={() => setShowAppOpenAd(false)}
      />

      {/* 11. ADMOB INTERSTITIAL AD (Between matches) */}
      <InterstitialAdModal
        isOpen={showInterstitialAd}
        onClose={handleCloseInterstitial}
      />
    </div>
  );
}
