import { audio } from './audio';
import { SKINS } from './skins';
import {
  GameMode,
  GameOverResult,
  KillNotification,
  LeaderboardEntry,
  Particle,
  Pellet,
  Point,
  Snake,
  SnakeSegment,
} from './types';

const isMobileEnv = typeof window !== 'undefined' && (
  /Android|iPhone|iPad|iPod|webOS/i.test(navigator.userAgent) ||
  ('ontouchstart' in window && window.innerWidth < 1024)
);

export const ARENA_RADIUS = 2400;
const INITIAL_SEGMENT_COUNT = 18;
const MIN_BOOST_LENGTH = 12;
const MAX_SNAKES = isMobileEnv ? 22 : 32;
const AMBIENT_PELLETS_COUNT = isMobileEnv ? 360 : 600;
const COIN_PELLETS_COUNT = isMobileEnv ? 22 : 30;

const BOT_NAMES = [
  'ViperKing', 'ShadowFang', 'NeonGhost', 'TurboSlither', 'KobraKai',
  'SlitherGod', 'ApexHunter', 'Blaze99', 'Phoenix', 'FrostBite',
  'MambaX', 'TitanWorm', 'GlowStriker', 'DragonBreath', 'PixelDraco',
  'Zenith', 'NebulaRider', 'HyperDrive', 'Vortex', 'ToxicWave',
  'Eclipse', 'Inferno', 'ThunderTail', 'QuantumViper', 'IronScale',
  'NightStalker', 'CosmicRay', 'PrismNova', 'SolarFlare', 'AlphaCentauri',
  'CyberHydra', 'PhantomVenom', 'Hydra99', 'OmegaStrike', 'StarGazer'
];

function normalizeAngle(angle: number): number {
  let a = angle;
  while (a < -Math.PI) a += Math.PI * 2;
  while (a > Math.PI) a -= Math.PI * 2;
  return a;
}

export class GameEngine {
  public snakes: Snake[] = [];
  public pellets: Pellet[] = [];
  public particles: Particle[] = [];
  public killNotifications: KillNotification[] = [];
  public leaderboard: LeaderboardEntry[] = [];

  public playerSnake: Snake | null = null;
  public gameMode: GameMode = 'battle_royale';
  public isRunning: boolean = false;
  public isGameOver: boolean = false;

  // Game timing & scores
  public gameTime: number = 0;
  public blitzTimeRemaining: number = 180; // 3 minutes
  public totalPelletsEaten: number = 0;
  public coinsCollectedInMatch: number = 0;
  public playerBestRank: number = MAX_SNAKES;
  public lastKillStreak: number = 0;
  public eatStreak: number = 0;
  private lastEatTime: number = 0;

  // Input states
  public targetPoint: Point = { x: 0, y: 0 };
  public isBoostPressed: boolean = false;

  // Camera state
  public camera = {
    x: 0,
    y: 0,
    zoom: 1.0,
    targetZoom: 1.0,
  };

  private nextPelletId: number = 1;
  private onGameOverCallback?: (result: GameOverResult) => void;
  private onKillCallback?: (killer: string, victim: string, isPlayer: boolean) => void;

  constructor(
    onGameOver?: (result: GameOverResult) => void,
    onKill?: (killer: string, victim: string, isPlayer: boolean) => void
  ) {
    this.onGameOverCallback = onGameOver;
    this.onKillCallback = onKill;
  }

  public initGame(playerName: string, skinId: string, mode: GameMode = 'battle_royale') {
    this.gameMode = mode;
    this.isRunning = true;
    this.isGameOver = false;
    this.gameTime = 0;
    this.blitzTimeRemaining = 180;
    this.totalPelletsEaten = 0;
    this.coinsCollectedInMatch = 0;
    this.lastKillStreak = 0;
    this.eatStreak = 0;
    this.snakes = [];
    this.pellets = [];
    this.particles = [];
    this.killNotifications = [];

    // 1. Create player snake
    const player = this.createSnake('player', playerName || 'Player', true, skinId, 0, 0);
    this.playerSnake = player;
    this.snakes.push(player);

    // Initial forward target direction
    this.targetPoint = {
      x: Math.cos(player.angle) * 300,
      y: Math.sin(player.angle) * 300,
    };

    // Camera initial position
    this.camera.x = player.x;
    this.camera.y = player.y;
    this.camera.zoom = 1.0;
    this.camera.targetZoom = 1.0;
    this.playerBestRank = MAX_SNAKES;

    // 2. Create AI bots
    for (let i = 0; i < MAX_SNAKES - 1; i++) {
      this.spawnBotSnake();
    }

    // 3. Spawn ambient food pellets
    for (let i = 0; i < AMBIENT_PELLETS_COUNT; i++) {
      this.spawnAmbientPellet();
    }

    // 4. Spawn golden coin pellets
    for (let i = 0; i < COIN_PELLETS_COUNT; i++) {
      this.spawnCoinPellet();
    }

    this.updateLeaderboard();
  }

  private createSnake(
    id: string,
    name: string,
    isPlayer: boolean,
    skinId: string,
    x: number,
    y: number
  ): Snake {
    const angle = Math.random() * Math.PI * 2;
    const segments: SnakeSegment[] = [];
    const spacing = 10;

    for (let i = 0; i < INITIAL_SEGMENT_COUNT; i++) {
      segments.push({
        x: x - Math.cos(angle) * i * spacing,
        y: y - Math.sin(angle) * i * spacing,
      });
    }

    const initialLength = INITIAL_SEGMENT_COUNT;
    const initialRadius = 14;

    return {
      id,
      name,
      isPlayer,
      skinId,
      x,
      y,
      angle,
      targetAngle: angle,
      turnSpeed: 3.8,
      speed: 3.4,
      baseSpeed: 3.4,
      boostSpeed: 7.2,
      isBoosting: false,
      score: 10,
      length: initialLength,
      radius: initialRadius,
      segments,
      kills: 0,
      isAlive: true,
      boostTimer: 0,
      aiTimer: Math.random() * 20,
      aiState: 'wander',
      aiTargetPoint: { x: (Math.random() - 0.5) * 1000, y: (Math.random() - 0.5) * 1000 },
      invulnerableTimer: isPlayer ? 3.5 : 0,
      boostEnergy: isPlayer ? 10.0 : 9999,
      maxBoostEnergy: isPlayer ? 10.0 : 9999,
      boostPurchasesRemaining: isPlayer ? 2 : 0,
    };
  }

  private spawnBotSnake(): Snake {
    const angle = Math.random() * Math.PI * 2;
    const dist = 300 + Math.random() * (ARENA_RADIUS - 600);
    const x = Math.cos(angle) * dist;
    const y = Math.sin(angle) * dist;

    // Random skin from catalog
    const randomSkin = SKINS[Math.floor(Math.random() * SKINS.length)].id;
    const name = BOT_NAMES[Math.floor(Math.random() * BOT_NAMES.length)];
    const botId = 'bot_' + Math.random().toString(36).substring(2, 9);

    const bot = this.createSnake(botId, name, false, randomSkin, x, y);

    // Initial random length variation for realism
    const extraLen = Math.floor(Math.random() * 40);
    bot.length += extraLen;
    bot.score += extraLen * 4;
    for (let i = 0; i < extraLen; i++) {
      const last = bot.segments[bot.segments.length - 1];
      bot.segments.push({ x: last.x, y: last.y });
    }
    this.updateSnakeDimensions(bot);

    this.snakes.push(bot);
    return bot;
  }

  private spawnAmbientPellet() {
    const angle = Math.random() * Math.PI * 2;
    const dist = Math.sqrt(Math.random()) * (ARENA_RADIUS - 60);
    const x = Math.cos(angle) * dist;
    const y = Math.sin(angle) * dist;

    const colors = [
      { fill: '#22d3ee', glow: 'rgba(34, 211, 238, 0.6)' },
      { fill: '#a855f7', glow: 'rgba(168, 85, 247, 0.6)' },
      { fill: '#f59e0b', glow: 'rgba(245, 158, 11, 0.6)' },
      { fill: '#10b981', glow: 'rgba(16, 185, 129, 0.6)' },
      { fill: '#f43f5e', glow: 'rgba(244, 63, 94, 0.6)' },
      { fill: '#38bdf8', glow: 'rgba(56, 189, 248, 0.6)' },
      { fill: '#eab308', glow: 'rgba(234, 179, 8, 0.6)' },
    ];
    const picked = colors[Math.floor(Math.random() * colors.length)];

    this.pellets.push({
      id: this.nextPelletId++,
      x,
      y,
      value: 1,
      radius: 4 + Math.random() * 2,
      color: picked.fill,
      glowColor: picked.glow,
      pulsePhase: Math.random() * Math.PI * 2,
    });
  }

  private spawnCoinPellet() {
    const angle = Math.random() * Math.PI * 2;
    const dist = Math.sqrt(Math.random()) * (ARENA_RADIUS - 100);
    const x = Math.cos(angle) * dist;
    const y = Math.sin(angle) * dist;

    this.pellets.push({
      id: this.nextPelletId++,
      x,
      y,
      value: 10,
      radius: 7.5,
      color: '#fbbf24',
      glowColor: 'rgba(251, 191, 36, 0.8)',
      pulsePhase: Math.random() * Math.PI * 2,
      isCoin: true,
    });
  }

  public addExtraBoostTime(extraSeconds: number = 10): boolean {
    if (!this.playerSnake || !this.playerSnake.isAlive) return false;
    const remainingPurchases = this.playerSnake.boostPurchasesRemaining ?? 0;
    if (remainingPurchases <= 0) return false;

    this.playerSnake.boostPurchasesRemaining = remainingPurchases - 1;
    this.playerSnake.boostEnergy = (this.playerSnake.boostEnergy ?? 0) + extraSeconds;
    this.playerSnake.maxBoostEnergy = Math.max(
      this.playerSnake.maxBoostEnergy ?? 10,
      this.playerSnake.boostEnergy
    );

    // Audio cue
    audio.playPowerupSound();

    // Visual burst particles around player head
    for (let i = 0; i < 20; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 60 + Math.random() * 80;
      this.particles.push({
        x: this.playerSnake.x,
        y: this.playerSnake.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 3 + Math.random() * 3,
        color: '#f59e0b',
        alpha: 1,
        life: 0,
        maxLife: 0.6,
        glow: true,
      });
    }

    return true;
  }

  public update(dt: number) {
    if (!this.isRunning || this.isGameOver) return;

    this.gameTime += dt;

    // Blitz countdown
    if (this.gameMode === 'blitz_rush') {
      this.blitzTimeRemaining -= dt;
      if (this.blitzTimeRemaining <= 0) {
        this.blitzTimeRemaining = 0;
        this.handleGameOver();
        return;
      }
    }

    // Streak reset if too much time between meals
    if (Date.now() - this.lastEatTime > 2000) {
      this.eatStreak = 0;
    }

    // 1. Update player input
    if (this.playerSnake && this.playerSnake.isAlive) {
      const dx = this.targetPoint.x;
      const dy = this.targetPoint.y;
      const dist = Math.hypot(dx, dy);

      // Only steer if pointer is at a meaningful distance
      if (dist > 15) {
        this.playerSnake.targetAngle = Math.atan2(dy, dx);
      }

      // Player can only boost if they have boost energy remaining and enough length
      const hasEnergy = (this.playerSnake.boostEnergy ?? 0) > 0;
      const canBoost = this.isBoostPressed && this.playerSnake.length > MIN_BOOST_LENGTH && hasEnergy;
      this.playerSnake.isBoosting = canBoost;

      // Consume boost energy in seconds
      if (canBoost && typeof this.playerSnake.boostEnergy === 'number') {
        this.playerSnake.boostEnergy = Math.max(0, this.playerSnake.boostEnergy - dt);
        if (this.playerSnake.boostEnergy <= 0) {
          this.playerSnake.isBoosting = false;
        }
      }

      audio.setBoostSound(this.playerSnake.isBoosting);
    } else {
      audio.setBoostSound(false);
    }

    // 2. Update AI Bot behaviors
    this.updateBotAI(dt);

    // 3. Move and simulate all snakes
    for (const snake of this.snakes) {
      if (!snake.isAlive) continue;
      if (snake.invulnerableTimer && snake.invulnerableTimer > 0) {
        snake.invulnerableTimer = Math.max(0, snake.invulnerableTimer - dt);
      }
      this.updateSnakePhysics(snake, dt);
    }

    // 4. Check collisions (Snakes vs Bodies, Snakes vs Arena Walls)
    this.checkCollisions();

    // 5. Magnet & Food eating
    this.updatePelletConsumption();

    // 6. Update visual particles
    this.updateParticles(dt);

    // 7. Prune stale notifications
    const now = Date.now();
    this.killNotifications = this.killNotifications.filter((k) => now - k.timestamp < 3500);

    // 8. Respawn bots and ambient pellets to maintain arena energy
    while (this.snakes.filter((s) => s.isAlive).length < MAX_SNAKES) {
      this.spawnBotSnake();
    }
    while (this.pellets.length < AMBIENT_PELLETS_COUNT) {
      this.spawnAmbientPellet();
    }
    while (this.pellets.filter((p) => p.isCoin).length < COIN_PELLETS_COUNT) {
      this.spawnCoinPellet();
    }

    // 9. Update live leaderboard & camera
    this.updateLeaderboard();
    this.updateCamera(dt);
  }

  private updateSnakePhysics(snake: Snake, dt: number) {
    // Smooth angle interpolation
    const angleDiff = normalizeAngle(snake.targetAngle - snake.angle);
    const turnAmount = Math.sign(angleDiff) * Math.min(Math.abs(angleDiff), snake.turnSpeed * dt);
    snake.angle += turnAmount;

    // Speed calculation
    const currentSpeed = snake.isBoosting ? snake.boostSpeed : snake.baseSpeed;
    snake.speed = currentSpeed;

    // Head movement
    const moveDist = snake.speed * 60 * dt;
    snake.x += Math.cos(snake.angle) * moveDist;
    snake.y += Math.sin(snake.angle) * moveDist;

    // Boosting penalty & trail drops
    if (snake.isBoosting && snake.length > MIN_BOOST_LENGTH) {
      snake.boostTimer += dt;
      if (snake.boostTimer > 0.12) {
        snake.boostTimer = 0;
        snake.score = Math.max(10, snake.score - 1);

        // Shed small mass pellet from tail
        const tail = snake.segments[snake.segments.length - 1];
        if (tail && this.pellets.length < AMBIENT_PELLETS_COUNT + 100) {
          this.pellets.push({
            id: this.nextPelletId++,
            x: tail.x + (Math.random() - 0.5) * 8,
            y: tail.y + (Math.random() - 0.5) * 8,
            value: 1,
            radius: 3.5,
            color: '#38bdf8',
            glowColor: 'rgba(56, 189, 248, 0.6)',
            pulsePhase: Math.random(),
          });
        }

        // Emit boost exhaust particles
        this.emitBoostParticles(snake);
      }
    }

    // Segment spine constraint (Inverse Kinematics / Follower)
    const segmentDistance = Math.max(6, snake.radius * 0.55);

    // First segment connects to head
    if (snake.segments.length > 0) {
      const first = snake.segments[0];
      const dx = snake.x - first.x;
      const dy = snake.y - first.y;
      const d = Math.hypot(dx, dy);
      if (d > segmentDistance) {
        const factor = (d - segmentDistance) / d;
        first.x += dx * factor;
        first.y += dy * factor;
      }
    }

    // Remaining segments follow their predecessor
    for (let i = 1; i < snake.segments.length; i++) {
      const prev = snake.segments[i - 1];
      const curr = snake.segments[i];
      const dx = prev.x - curr.x;
      const dy = prev.y - curr.y;
      const d = Math.hypot(dx, dy);

      if (d > segmentDistance) {
        const factor = (d - segmentDistance) / d;
        curr.x += dx * factor;
        curr.y += dy * factor;
      }
    }

    // Check if snake length segments match current length
    const targetSegments = Math.max(INITIAL_SEGMENT_COUNT, Math.floor(snake.length));
    while (snake.segments.length < targetSegments) {
      const last = snake.segments[snake.segments.length - 1] || { x: snake.x, y: snake.y };
      snake.segments.push({ x: last.x, y: last.y });
    }
    while (snake.segments.length > targetSegments && snake.segments.length > INITIAL_SEGMENT_COUNT) {
      snake.segments.pop();
    }
  }

  private updateSnakeDimensions(snake: Snake) {
    // Dynamic width scaling with mass
    snake.radius = 13 + Math.min(22, Math.sqrt(snake.length) * 0.42);
    // Larger snakes turn slightly slower for realistic momentum balance
    snake.turnSpeed = Math.max(2.4, 4.0 - (snake.radius - 13) * 0.05);
  }

  private updateBotAI(dt: number) {
    for (const bot of this.snakes) {
      if (bot.isPlayer || !bot.isAlive) continue;

      bot.aiTimer = (bot.aiTimer || 0) + dt;

      // Distance to arena edge
      const distFromCenter = Math.hypot(bot.x, bot.y);
      if (distFromCenter > ARENA_RADIUS - 200) {
        // High priority: steer back to center
        bot.targetAngle = Math.atan2(-bot.y, -bot.x);
        bot.isBoosting = false;
        continue;
      }

      // Check for immediate obstacle/hazard in front (Sensory raycast)
      let obstacleFound = false;
      const lookAheadDist = bot.radius * 4.5 + (bot.isBoosting ? 60 : 25);
      const probeAngleLeft = bot.angle - 0.45;
      const probeAngleRight = bot.angle + 0.45;

      const probeFront = {
        x: bot.x + Math.cos(bot.angle) * lookAheadDist,
        y: bot.y + Math.sin(bot.angle) * lookAheadDist,
      };

      for (const other of this.snakes) {
        if (!other.isAlive || other.id === bot.id) continue;

        // Check if other snake body intersects bot's front probe
        for (let segIdx = 0; segIdx < other.segments.length; segIdx += 2) {
          const seg = other.segments[segIdx];
          const d = Math.hypot(probeFront.x - seg.x, probeFront.y - seg.y);
          if (d < other.radius + bot.radius + 15) {
            obstacleFound = true;
            // Test which side is clearer: left or right
            const pLeft = {
              x: bot.x + Math.cos(probeAngleLeft) * lookAheadDist,
              y: bot.y + Math.sin(probeAngleLeft) * lookAheadDist,
            };
            const pRight = {
              x: bot.x + Math.cos(probeAngleRight) * lookAheadDist,
              y: bot.y + Math.sin(probeAngleRight) * lookAheadDist,
            };

            const dLeft = Math.hypot(pLeft.x - seg.x, pLeft.y - seg.y);
            const dRight = Math.hypot(pRight.x - seg.x, pRight.y - seg.y);

            // Turn towards the clearer side
            bot.targetAngle = dLeft > dRight ? bot.angle - 1.2 : bot.angle + 1.2;
            bot.isBoosting = false;
            break;
          }
        }
        if (obstacleFound) break;
      }

      if (obstacleFound) continue;

      // Periodic AI decision update
      if (bot.aiTimer > 0.4) {
        bot.aiTimer = 0;

        // 1. Look for rich food clusters (large dead snake mass pellets)
        let nearestLargeFood: Pellet | null = null;
        let nearestLargeFoodDist = 380;

        for (const pellet of this.pellets) {
          if (pellet.value >= 3) {
            const d = Math.hypot(pellet.x - bot.x, pellet.y - bot.y);
            if (d < nearestLargeFoodDist) {
              nearestLargeFoodDist = d;
              nearestLargeFood = pellet;
            }
          }
        }

        if (nearestLargeFood) {
          bot.targetAngle = Math.atan2(nearestLargeFood.y - bot.y, nearestLargeFood.x - bot.x);
          // Boost towards big meals if long enough!
          bot.isBoosting = bot.length > 25 && nearestLargeFoodDist < 250;
          continue;
        }

        // 2. Opportunistic attack / cutting off player or rivals
        let targetSnakeToCut: Snake | null = null;
        let targetCutDist = 300;

        for (const rival of this.snakes) {
          if (!rival.isAlive || rival.id === bot.id) continue;
          if (rival.length < bot.length * 1.3) {
            const d = Math.hypot(rival.x - bot.x, rival.y - bot.y);
            if (d < targetCutDist) {
              targetCutDist = d;
              targetSnakeToCut = rival;
            }
          }
        }

        if (targetSnakeToCut && bot.length > 22 && Math.random() < 0.35) {
          // Predict rival position and steer slightly in front
          const leadX = targetSnakeToCut.x + Math.cos(targetSnakeToCut.angle) * 70;
          const leadY = targetSnakeToCut.y + Math.sin(targetSnakeToCut.angle) * 70;
          bot.targetAngle = Math.atan2(leadY - bot.y, leadX - bot.x);
          bot.isBoosting = true;
          continue;
        }

        // 3. Default wander / small food hunt
        bot.isBoosting = false;
        let nearestPellet: Pellet | null = null;
        let minDist = 220;

        for (let pIdx = 0; pIdx < Math.min(100, this.pellets.length); pIdx++) {
          const p = this.pellets[pIdx];
          const d = Math.hypot(p.x - bot.x, p.y - bot.y);
          if (d < minDist) {
            minDist = d;
            nearestPellet = p;
          }
        }

        if (nearestPellet) {
          bot.targetAngle = Math.atan2(nearestPellet.y - bot.y, nearestPellet.x - bot.x);
        } else {
          // Smooth wandering angle change
          bot.targetAngle += (Math.random() - 0.5) * 0.8;
        }
      }
    }
  }

  private checkCollisions() {
    for (const snake of this.snakes) {
      if (!snake.isAlive) continue;

      // 1. Boundary Wall Collision
      const distFromCenter = Math.hypot(snake.x, snake.y);
      if (distFromCenter + snake.radius >= ARENA_RADIUS) {
        if (snake.invulnerableTimer && snake.invulnerableTimer > 0) {
          // Bounce gently towards center during spawn shield
          snake.targetAngle = Math.atan2(-snake.y, -snake.x);
          snake.angle = snake.targetAngle;
          continue;
        }
        this.killSnake(snake, null, 'Border Barrier');
        continue;
      }

      // 2. Head vs other snakes' bodies
      for (const other of this.snakes) {
        if (!other.isAlive || other.id === snake.id) continue;

        // Skip collision damage if either snake is under spawn immunity
        if (snake.invulnerableTimer && snake.invulnerableTimer > 0) continue;
        if (other.invulnerableTimer && other.invulnerableTimer > 0) continue;

        // Skip distant snakes fast
        const distBetweenHeads = Math.hypot(snake.x - other.x, snake.y - other.y);
        const maxCheckDist = other.length * 12 + 200;
        if (distBetweenHeads > maxCheckDist) continue;

        // Check head vs other's head (Head-on crash)
        if (distBetweenHeads < (snake.radius + other.radius) * 0.85) {
          // The smaller snake dies, or both if nearly equal
          if (Math.abs(snake.length - other.length) < 5) {
            this.killSnake(snake, other, other.name);
            this.killSnake(other, snake, snake.name);
            break;
          } else if (snake.length < other.length) {
            this.killSnake(snake, other, other.name);
            break;
          } else {
            this.killSnake(other, snake, snake.name);
            continue;
          }
        }

        // Check head vs other's body segments with fast bounding-box & squared distance
        let crashed = false;
        const collisionThreshold = (snake.radius + other.radius) * 0.72;
        const threshSq = collisionThreshold * collisionThreshold;

        for (let i = 2; i < other.segments.length; i++) {
          const seg = other.segments[i];
          const dx = snake.x - seg.x;
          if (dx > collisionThreshold || dx < -collisionThreshold) continue;
          const dy = snake.y - seg.y;
          if (dy > collisionThreshold || dy < -collisionThreshold) continue;

          if (dx * dx + dy * dy < threshSq) {
            this.killSnake(snake, other, other.name);
            crashed = true;
            break;
          }
        }

        if (crashed) break;
      }
    }
  }

  private killSnake(victim: Snake, killer: Snake | null, causeName: string) {
    if (!victim.isAlive) return;
    if (victim.invulnerableTimer && victim.invulnerableTimer > 0) return;

    victim.isAlive = false;

    // Trigger audio & visual effects
    audio.playSnakeDeath();
    this.createExplosionParticles(victim.x, victim.y, victim.radius * 2);

    if (killer) {
      killer.kills += 1;
      killer.score += Math.floor(victim.score * 0.4);

      if (killer.isPlayer) {
        audio.playElimination();
        this.lastKillStreak++;
      }
    }

    // Record kill notification
    const killerName = killer ? killer.name : causeName;
    this.killNotifications.unshift({
      id: Math.random().toString(36),
      killerName,
      victimName: victim.name,
      isPlayerKiller: killer?.isPlayer || false,
      isPlayerVictim: victim.isPlayer,
      timestamp: Date.now(),
    });

    if (this.onKillCallback) {
      this.onKillCallback(killerName, victim.name, killer?.isPlayer || false);
    }

    // Burst victim's body into glowing energy mass pellets!
    const pelletsToSpawn = Math.min(80, Math.max(12, Math.floor(victim.length * 0.8)));
    const step = Math.max(1, Math.floor(victim.segments.length / pelletsToSpawn));

    const victimSkin = SKINS.find((s) => s.id === victim.skinId) || SKINS[0];

    for (let i = 0; i < victim.segments.length; i += step) {
      const seg = victim.segments[i];
      if (!seg) continue;

      const spread = victim.radius * 0.8;
      const px = seg.x + (Math.random() - 0.5) * spread;
      const py = seg.y + (Math.random() - 0.5) * spread;

      this.pellets.push({
        id: this.nextPelletId++,
        x: px,
        y: py,
        value: 5, // Rich high-value mass orb
        radius: 6 + Math.random() * 3,
        color: victimSkin.accentColor || '#f59e0b',
        glowColor: victimSkin.headColor || 'rgba(245, 158, 11, 0.7)',
        pulsePhase: Math.random() * Math.PI * 2,
      });
    }

    // If player died, trigger Game Over sequence
    if (victim.isPlayer) {
      this.handleGameOver();
    }
  }

  private updatePelletConsumption() {
    for (const snake of this.snakes) {
      if (!snake.isAlive) continue;

      const magnetRadius = snake.radius * 2.8;
      const magnetRadiusSq = magnetRadius * magnetRadius;
      const eatRadius = snake.radius + 6;
      const eatRadiusSq = eatRadius * eatRadius;

      const sx = snake.x;
      const sy = snake.y;

      for (let i = this.pellets.length - 1; i >= 0; i--) {
        const pellet = this.pellets[i];
        const dx = sx - pellet.x;
        // Fast bounding box reject on X
        if (dx > magnetRadius || dx < -magnetRadius) continue;

        const dy = sy - pellet.y;
        // Fast bounding box reject on Y
        if (dy > magnetRadius || dy < -magnetRadius) continue;

        const distSq = dx * dx + dy * dy;
        if (distSq > magnetRadiusSq) continue;

        if (distSq <= eatRadiusSq) {
          // Consumed!
          snake.score += pellet.value;
          snake.length += pellet.value * 0.35;
          this.updateSnakeDimensions(snake);

          if (snake.isPlayer) {
            this.totalPelletsEaten++;
            this.lastEatTime = Date.now();
            this.eatStreak++;

            if (pellet.isCoin) {
              this.coinsCollectedInMatch++;
              audio.playCoinSound();
              this.emitCoinParticles(pellet.x, pellet.y);
            } else if (pellet.value > 1) {
              audio.playEatMass();
            } else {
              audio.playEatPellet(this.eatStreak);
            }
          }

          // Remove consumed pellet
          this.pellets.splice(i, 1);
        } else {
          // Magnetic pull when near snake head
          const dist = Math.sqrt(distSq);
          if (dist > 0.01) {
            const pullSpeed = 8;
            pellet.x += (dx / dist) * pullSpeed;
            pellet.y += (dy / dist) * pullSpeed;
          }
        }
      }
    }
  }

  private updateLeaderboard() {
    // Sort all snakes by score descending
    const activeSnakes = [...this.snakes].sort((a, b) => b.score - a.score);

    this.leaderboard = activeSnakes.slice(0, 10).map((s, index) => ({
      id: s.id,
      name: s.name,
      score: Math.floor(s.score),
      isPlayer: s.isPlayer,
      rank: index + 1,
      kills: s.kills,
    }));

    // Tag the #1 snake with the royal crown
    for (const s of this.snakes) {
      s.crown = activeSnakes.length > 0 && s.id === activeSnakes[0].id;
    }

    if (this.playerSnake) {
      const playerRank = activeSnakes.findIndex((s) => s.id === this.playerSnake?.id) + 1;
      if (playerRank > 0 && playerRank < this.playerBestRank) {
        if (playerRank === 1 && this.playerBestRank > 1) {
          audio.playVictory();
        }
        this.playerBestRank = playerRank;
      }
    }
  }

  private updateCamera(dt: number) {
    if (!this.playerSnake) return;

    // Target zoom smoothly zooms out as the player snake grows larger!
    const massFactor = Math.sqrt(this.playerSnake.length) / 5;
    this.camera.targetZoom = Math.max(0.65, Math.min(1.15, 1.15 - massFactor * 0.08));

    // Smooth lerp
    this.camera.zoom += (this.camera.targetZoom - this.camera.zoom) * 0.08;
    this.camera.x += (this.playerSnake.x - this.camera.x) * Math.min(1, 10.0 * dt);
    this.camera.y += (this.playerSnake.y - this.camera.y) * Math.min(1, 10.0 * dt);
  }

  private emitBoostParticles(snake: Snake) {
    const tail = snake.segments[snake.segments.length - 1];
    if (!tail) return;

    const angle = snake.angle + Math.PI + (Math.random() - 0.5) * 0.8;
    const speed = 2 + Math.random() * 4;

    this.particles.push({
      x: tail.x,
      y: tail.y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: 3 + Math.random() * 4,
      color: '#38bdf8',
      alpha: 0.9,
      life: 0,
      maxLife: 0.35 + Math.random() * 0.2,
      glow: true,
    });
  }

  private createExplosionParticles(x: number, y: number, radius: number) {
    const count = 35;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 7;
      this.particles.push({
        x: x + (Math.random() - 0.5) * radius,
        y: y + (Math.random() - 0.5) * radius,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 3 + Math.random() * 6,
        color: Math.random() > 0.5 ? '#f59e0b' : '#06b6d4',
        alpha: 1,
        life: 0,
        maxLife: 0.5 + Math.random() * 0.4,
        glow: true,
      });
    }
  }

  private updateParticles(dt: number) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }

      p.x += p.vx * 60 * dt;
      p.y += p.vy * 60 * dt;
      p.vx *= 0.96;
      p.vy *= 0.96;
      p.alpha = 1 - p.life / p.maxLife;
    }
  }

  private emitCoinParticles(x: number, y: number) {
    for (let i = 0; i < 12; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.5 + Math.random() * 4;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 2.5 + Math.random() * 2.5,
        color: '#fbbf24',
        alpha: 1,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.2,
        glow: true,
      });
    }
  }

  private handleGameOver() {
    this.isGameOver = true;
    this.isRunning = false;
    audio.setBoostSound(false);

    const playerRank = this.playerSnake
      ? this.snakes.filter((s) => s.isAlive || s.isPlayer).sort((a, b) => b.score - a.score).findIndex((s) => s.id === this.playerSnake?.id) + 1
      : MAX_SNAKES;

    if (this.onGameOverCallback && this.playerSnake) {
      // User requirement: Har game me player ko sirf 20 se 200 coin ke bich me hi mile jyada nahi
      const baseCoins = 20;
      const killCoins = this.playerSnake.kills * 25;
      const rankCoins = playerRank === 1 ? 90 : playerRank <= 3 ? 55 : playerRank <= 10 ? 30 : 10;
      const scoreCoins = Math.floor(this.playerSnake.score / 150);
      const arenaCollectedCoins = this.coinsCollectedInMatch * 5;
      const calculatedCoins = baseCoins + killCoins + rankCoins + scoreCoins + arenaCollectedCoins;

      // Strictly clamped between 20 and 200 coins
      const totalCoinsEarned = Math.min(200, Math.max(20, calculatedCoins));

      this.onGameOverCallback({
        score: Math.floor(this.playerSnake.score),
        kills: this.playerSnake.kills,
        rank: playerRank > 0 ? playerRank : MAX_SNAKES,
        survivalTime: Math.floor(this.gameTime),
        coinsEarned: totalCoinsEarned,
        coinsCollectedInMatch: this.coinsCollectedInMatch,
        gameMode: this.gameMode,
        isTimeUp: this.gameMode === 'blitz_rush' && this.blitzTimeRemaining <= 0,
      });
    }
  }
}
