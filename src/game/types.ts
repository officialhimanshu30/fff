export type GameMode = 'battle_royale' | 'blitz_rush' | 'endless';

export type GameState = 'MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

export type ControlScheme = 'mouse' | 'keyboard' | 'joystick';

export interface Skin {
  id: string;
  name: string;
  description: string;
  headColor: string;
  bodyColors: string[];
  accentColor: string;
  eyeType: 'cute' | 'fierce' | 'cyclops' | 'dragon' | 'robot' | 'sparkle';
  pattern: 'solid' | 'striped' | 'gradient' | 'scales' | 'rings' | 'rainbow';
  trailType: 'bubbles' | 'flames' | 'electric' | 'stars' | 'glitch' | 'rainbow';
  unlockedByDefault: boolean;
  coinPrice?: number;
  unlockRequirement?: {
    type: 'kills' | 'score' | 'rank_1' | 'matches';
    target: number;
    description: string;
  };
}

export interface Point {
  x: number;
  y: number;
}

export interface SnakeSegment {
  x: number;
  y: number;
}

export interface Snake {
  id: string;
  name: string;
  isPlayer: boolean;
  skinId: string;
  x: number;
  y: number;
  angle: number;
  targetAngle: number;
  turnSpeed: number;
  speed: number;
  baseSpeed: number;
  boostSpeed: number;
  isBoosting: boolean;
  score: number;
  length: number;
  radius: number;
  segments: SnakeSegment[];
  kills: number;
  isAlive: boolean;
  boostTimer: number;
  aiTimer?: number;
  aiState?: 'wander' | 'chase_food' | 'attack' | 'flee';
  aiTargetPoint?: Point;
  crown?: boolean;
  invulnerableTimer?: number;
  boostEnergy?: number; // In seconds (defaults to 10s per match)
  maxBoostEnergy?: number;
  boostPurchasesRemaining?: number; // Max 2 extra 10s boost purchases per match (1000 coins each)
}

export interface Pellet {
  id: number;
  x: number;
  y: number;
  value: number; // 1 = small, 3 = medium, 8 = large, 10 = golden coin
  radius: number;
  color: string;
  glowColor: string;
  pulsePhase: number;
  isCoin?: boolean;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  glow?: boolean;
}

export interface KillNotification {
  id: string;
  killerName: string;
  victimName: string;
  isPlayerKiller: boolean;
  isPlayerVictim: boolean;
  timestamp: number;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  score: number;
  isPlayer: boolean;
  rank: number;
  kills: number;
}

export interface GameStats {
  matchesPlayed: number;
  bestScore: number;
  totalKills: number;
  rank1Wins: number;
  longestLength: number;
  coins: number;
  unlockedSkinIds: string[];
}

export interface GameOverResult {
  score: number;
  kills: number;
  rank: number;
  survivalTime: number;
  coinsEarned: number;
  coinsCollectedInMatch: number;
  gameMode?: GameMode;
  isTimeUp?: boolean;
}

export interface BountyQuest {
  id: string;
  title: string;
  description: string;
  rewardCoins: number;
  progress: number;
  maxProgress: number;
  isClaimed: boolean;
}
