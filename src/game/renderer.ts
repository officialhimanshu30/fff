import { ARENA_RADIUS, GameEngine } from './engine';
import { SKINS } from './skins';
import { Snake } from './types';

export class GameRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private engine: GameEngine;

  private gridPatternCanvas: HTMLCanvasElement | null = null;

  constructor(canvas: HTMLCanvasElement, engine: GameEngine) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Could not get 2D canvas context');
    this.ctx = context;
    this.engine = engine;

    this.createGridPattern();
  }

  private createGridPattern() {
    const size = 120;
    this.gridPatternCanvas = document.createElement('canvas');
    this.gridPatternCanvas.width = size;
    this.gridPatternCanvas.height = size;
    const pctx = this.gridPatternCanvas.getContext('2d');
    if (!pctx) return;

    pctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
    pctx.lineWidth = 1;

    pctx.beginPath();
    pctx.moveTo(0, 0);
    pctx.lineTo(size, 0);
    pctx.lineTo(size, size);
    pctx.lineTo(0, size);
    pctx.closePath();
    pctx.stroke();

    // Small dot at intersection
    pctx.fillStyle = 'rgba(56, 189, 248, 0.15)';
    pctx.beginPath();
    pctx.arc(0, 0, 2, 0, Math.PI * 2);
    pctx.fill();
  }

  public render() {
    const canvas = this.canvas;
    const ctx = this.ctx;
    const engine = this.engine;
    const camera = engine.camera;

    // Use client CSS layout dimensions so camera center is always exact
    const cssWidth = canvas.clientWidth || window.innerWidth || 360;
    const cssHeight = canvas.clientHeight || window.innerHeight || 640;
    const dpr = canvas.width / cssWidth || window.devicePixelRatio || 1;

    // Deterministically reset transform to DPR scale
    const rawDpr = cssWidth > 0 && canvas.width > 0 ? canvas.width / cssWidth : (window.devicePixelRatio || 1);
    const validDpr = isFinite(rawDpr) && rawDpr > 0 ? rawDpr : 1;
    ctx.setTransform(validDpr, 0, 0, validDpr, 0, 0);

    // Clear frame in CSS coordinates
    ctx.fillStyle = '#060913';
    ctx.fillRect(0, 0, cssWidth, cssHeight);

    // Adaptive viewport zoom for mobile devices
    // On narrower mobile screens (portrait 360-480px), zoom out slightly so the player
    // has a clear tactical field of view and snake is never clipped or crowded
    const minDim = Math.min(cssWidth, cssHeight);
    const mobileScale = minDim < 600 ? Math.max(0.75, minDim / 480) : 1.0;
    const finalZoom = camera.zoom * mobileScale;

    ctx.save();

    // 1. Center camera precisely in viewport
    ctx.translate(cssWidth / 2, cssHeight / 2);
    ctx.scale(finalZoom, finalZoom);
    ctx.translate(-camera.x, -camera.y);

    // Compute camera frustum bounding box in world space with padding for culling
    const halfViewW = (cssWidth / 2) / finalZoom + 90;
    const halfViewH = (cssHeight / 2) / finalZoom + 90;
    const bounds = {
      minX: camera.x - halfViewW,
      maxX: camera.x + halfViewW,
      minY: camera.y - halfViewH,
      maxY: camera.y + halfViewH,
    };

    // 2. Draw Arena Background & Grid
    this.drawArenaFloor(ctx);

    // 3. Draw Ambient and Mass Pellets (frustum culled)
    this.drawPellets(ctx, bounds);

    // 4. Draw Particles (frustum culled)
    this.drawParticles(ctx, bounds);

    // 5. Draw Snakes (AI first, Player on top for visual clarity)
    const aliveSnakes = engine.snakes.filter((s) => s.isAlive);
    // Sort so player draws last (on top of overlapping bodies)
    aliveSnakes.sort((a, b) => (a.isPlayer ? 1 : 0) - (b.isPlayer ? 1 : 0));

    for (const snake of aliveSnakes) {
      // Cull distant bot snakes entirely
      if (!snake.isPlayer) {
        const span = snake.length * 9 + 150;
        if (
          snake.x + span < bounds.minX ||
          snake.x - span > bounds.maxX ||
          snake.y + span < bounds.minY ||
          snake.y - span > bounds.maxY
        ) {
          continue;
        }
      }
      this.drawSnake(ctx, snake, bounds);
    }

    // 6. Draw Arena Outer Perimeter Wall (Neon hazard ring)
    this.drawArenaBoundary(ctx);

    ctx.restore();
  }

  private drawArenaFloor(ctx: CanvasRenderingContext2D) {
    // Fill circular arena floor
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, ARENA_RADIUS, 0, Math.PI * 2);
    ctx.fillStyle = '#0a0f1d';
    ctx.fill();
    ctx.clip();

    // Draw repeating grid
    if (this.gridPatternCanvas) {
      const pattern = ctx.createPattern(this.gridPatternCanvas, 'repeat');
      if (pattern) {
        ctx.fillStyle = pattern;
        ctx.fillRect(-ARENA_RADIUS, -ARENA_RADIUS, ARENA_RADIUS * 2, ARENA_RADIUS * 2);
      }
    }

    // Subtle radial gradient from center to darken edges
    const grad = ctx.createRadialGradient(0, 0, 400, 0, 0, ARENA_RADIUS);
    grad.addColorStop(0, 'rgba(14, 165, 233, 0.03)');
    grad.addColorStop(0.7, 'rgba(15, 23, 42, 0.4)');
    grad.addColorStop(1, 'rgba(2, 6, 23, 0.85)');
    ctx.fillStyle = grad;
    ctx.fillRect(-ARENA_RADIUS, -ARENA_RADIUS, ARENA_RADIUS * 2, ARENA_RADIUS * 2);

    ctx.restore();
  }

  private drawArenaBoundary(ctx: CanvasRenderingContext2D) {
    const pulse = 0.85 + Math.sin(Date.now() * 0.004) * 0.15;

    ctx.save();
    // Neon Red / Hazard Magenta Warning Ring
    ctx.beginPath();
    ctx.arc(0, 0, ARENA_RADIUS, 0, Math.PI * 2);
    ctx.lineWidth = 14;
    ctx.strokeStyle = `rgba(239, 68, 68, ${0.4 * pulse})`;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, ARENA_RADIUS, 0, Math.PI * 2);
    ctx.lineWidth = 4;
    ctx.strokeStyle = `rgba(255, 100, 100, ${0.9 * pulse})`;
    ctx.stroke();

    ctx.restore();
  }

  private drawPellets(
    ctx: CanvasRenderingContext2D,
    bounds: { minX: number; maxX: number; minY: number; maxY: number }
  ) {
    const pellets = this.engine.pellets;
    const now = Date.now() * 0.005;

    for (const p of pellets) {
      // Frustum culling: Skip offscreen pellets immediately
      if (p.x < bounds.minX || p.x > bounds.maxX || p.y < bounds.minY || p.y > bounds.maxY) {
        continue;
      }

      const pulse = 1 + Math.sin(now + p.pulsePhase) * 0.18;
      const r = p.radius * pulse;

      // Golden Coin Pellets
      if (p.isCoin) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(p.x, p.y, r * 1.5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(251, 191, 36, 0.4)';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fillStyle = '#f59e0b';
        ctx.fill();
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = '#78350f';
        ctx.font = `bold ${Math.max(8, Math.round(r * 1.1))}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('★', p.x, p.y);
        ctx.restore();
        continue;
      }

      // Outer glow for large mass orbs
      if (p.value >= 3) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, r * 1.8, 0, Math.PI * 2);
        ctx.fillStyle = p.glowColor;
        ctx.fill();
      }

      // Main pellet body
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();

      // Specular highlight reflection (no gradient object allocation)
      ctx.beginPath();
      ctx.arc(p.x - r * 0.3, p.y - r * 0.3, Math.max(1, r * 0.35), 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.fill();
    }
  }

  private drawSnake(
    ctx: CanvasRenderingContext2D,
    snake: Snake,
    bounds: { minX: number; maxX: number; minY: number; maxY: number }
  ) {
    try {
      const skin = SKINS.find((s) => s.id === snake.skinId) || SKINS[0];
      const segments = snake.segments;
      if (!segments || segments.length === 0) return;

      ctx.save();

      // 1. Draw Body Segments from tail to head
      for (let i = segments.length - 1; i >= 0; i--) {
        const seg = segments[i];
        if (!seg || !isFinite(seg.x) || !isFinite(seg.y)) continue;

        // Skip segment if completely offscreen
        if (
          seg.x < bounds.minX - 35 ||
          seg.x > bounds.maxX + 35 ||
          seg.y < bounds.minY - 35 ||
          seg.y > bounds.maxY + 35
        ) {
          continue;
        }

        // Slight tapering towards the tail tip
        const progress = 1 - i / segments.length; // 1 at head, 0 at tail
        const taper = Math.max(0.65, Math.min(1.0, 0.65 + progress * 0.35));
        const segRadius = Math.max(3, snake.radius * taper);

        // Color selection based on skin pattern
        let segColor = skin.bodyColors[0];
        if (skin.pattern === 'striped') {
          const colorIdx = Math.floor(i / 2) % skin.bodyColors.length;
          segColor = skin.bodyColors[colorIdx];
        } else if (skin.pattern === 'rainbow') {
          const hue = (Date.now() * 0.05 + i * 8) % 360;
          segColor = `hsl(${hue}, 90%, 55%)`;
        } else if (skin.pattern === 'rings') {
          segColor = i % 2 === 0 ? skin.bodyColors[0] : skin.bodyColors[1 % skin.bodyColors.length];
        } else if (skin.pattern === 'gradient' || skin.pattern === 'scales') {
          const colorIdx = Math.floor((i / segments.length) * skin.bodyColors.length) % skin.bodyColors.length;
          segColor = skin.bodyColors[colorIdx];
        }

        // Outer glow when boosting
        if (snake.isBoosting && i % 3 === 0) {
          ctx.beginPath();
          ctx.arc(seg.x, seg.y, segRadius * 1.35, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${skin.headColor === '#ef4444' ? '239, 68, 68' : '6, 182, 212'}, 0.25)`;
          ctx.fill();
        }

        // 3D Spherical glossy segment - Hardware-accelerated draw
        ctx.beginPath();
        ctx.arc(seg.x, seg.y, segRadius, 0, Math.PI * 2);
        ctx.fillStyle = segColor;
        ctx.fill();

        // Border outline for high contrast
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
        ctx.stroke();

        // Specular glossy reflection highlight
        ctx.beginPath();
        ctx.arc(seg.x - segRadius * 0.3, seg.y - segRadius * 0.3, Math.max(1, segRadius * 0.32), 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.fill();
      }

      // 2. Draw Snake Head
      const headRadius = Math.max(4, snake.radius * 1.15);

      // Player Glowing Beacon Aura & Spawn Shield (Guarantees player snake is unmistakably visible on mobile)
      if (snake.isPlayer) {
        // Radiant pulsating player beacon ring
        const beaconPulse = 1.0 + Math.sin(Date.now() * 0.008) * 0.12;
        ctx.save();
        ctx.beginPath();
        ctx.arc(snake.x, snake.y, headRadius * 1.8 * beaconPulse, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(6, 182, 212, 0.25)';
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.7)';
        ctx.stroke();

        // Spawn Immunity Shield Bubble
        if (snake.invulnerableTimer && snake.invulnerableTimer > 0) {
          const shieldPulse = 1.0 + Math.sin(Date.now() * 0.012) * 0.15;
          const shieldR = headRadius * 2.3 * shieldPulse;
          ctx.beginPath();
          ctx.arc(snake.x, snake.y, shieldR, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(251, 191, 36, 0.25)';
          ctx.fill();
          ctx.lineWidth = 3;
          ctx.strokeStyle = 'rgba(253, 224, 71, 0.9)';
          ctx.stroke();
        }
        ctx.restore();
      }

      ctx.save();
      ctx.translate(snake.x, snake.y);
      ctx.rotate(snake.angle);

      // Head base sphere
      ctx.beginPath();
      ctx.arc(0, 0, headRadius, 0, Math.PI * 2);

      const hr0 = Math.max(0.1, headRadius * 0.1);
      const hr1 = Math.max(0.5, headRadius);
      const headGrad = ctx.createRadialGradient(
        -headRadius * 0.25,
        -headRadius * 0.25,
        hr0,
        0,
        0,
        hr1
      );
      headGrad.addColorStop(0, '#ffffff');
      headGrad.addColorStop(0.35, skin.headColor);
      headGrad.addColorStop(1, '#0f172a');

      ctx.fillStyle = headGrad;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.stroke();

      // Eyes
      this.drawSnakeEyes(ctx, headRadius, skin, snake.isBoosting);

      // Royal Crown on #1 King Snake
      if (snake.crown) {
        this.drawCrown(ctx, headRadius);
      }

      ctx.restore();

      // 3. Name & Score Tag above head (With prominent YOU badge for player on mobile)
      ctx.save();
      ctx.font = snake.isPlayer ? '700 13px "Plus Jakarta Sans", sans-serif' : '600 12px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';

      const tagY = snake.y - headRadius - 12;
      const label = snake.isPlayer ? `★ YOU: ${snake.name} (${Math.floor(snake.score)})` : `${snake.name} (${Math.floor(snake.score)})`;

      // Text shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
      ctx.fillText(label, snake.x + 1, tagY + 1);

      // Text color
      ctx.fillStyle = snake.isPlayer ? '#38bdf8' : '#ffffff';
      ctx.fillText(label, snake.x, tagY);

      // Mobile Player Pointer Arrow directly pointing at head
      if (snake.isPlayer) {
        const arrowBounce = Math.sin(Date.now() * 0.01) * 4;
        const arrowY = tagY - 14 + arrowBounce;
        ctx.fillStyle = '#22d3ee';
        ctx.beginPath();
        ctx.moveTo(snake.x, arrowY + 8);
        ctx.lineTo(snake.x - 6, arrowY);
        ctx.lineTo(snake.x + 6, arrowY);
        ctx.closePath();
        ctx.fill();
      }

      ctx.restore();

      ctx.restore();
    } catch (err) {
      console.warn('drawSnake error caught:', err);
    }
  }

  private drawSnakeEyes(
    ctx: CanvasRenderingContext2D,
    headRadius: number,
    skin: typeof SKINS[0],
    isBoosting: boolean
  ) {
    const eyeDistX = headRadius * 0.45;
    const eyeDistY = headRadius * 0.48;
    const eyeRadius = headRadius * 0.32;

    // Robot Skin Visor
    if (skin.eyeType === 'robot') {
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(-headRadius * 0.1, -eyeDistY * 1.1, headRadius * 0.8, eyeDistY * 2.2, 4);
      } else {
        ctx.rect(-headRadius * 0.1, -eyeDistY * 1.1, headRadius * 0.8, eyeDistY * 2.2);
      }
      ctx.fillStyle = '#0284c7';
      ctx.fill();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Laser scan slit
      ctx.beginPath();
      ctx.moveTo(headRadius * 0.3, -eyeDistY * 0.8);
      ctx.lineTo(headRadius * 0.3, eyeDistY * 0.8);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      return;
    }

    // Two Eyes (Left and Right)
    const eyePositions = [
      { x: eyeDistX, y: -eyeDistY },
      { x: eyeDistX, y: eyeDistY },
    ];

    for (const eye of eyePositions) {
      // White sclera
      ctx.beginPath();
      ctx.arc(eye.x, eye.y, eyeRadius, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.4)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Iris & Pupil (moves forward in looking direction)
      const pupilShiftX = isBoosting ? eyeRadius * 0.35 : eyeRadius * 0.25;
      const pupilRadius = isBoosting ? eyeRadius * 0.55 : eyeRadius * 0.42;

      ctx.beginPath();
      if (skin.eyeType === 'dragon' || skin.eyeType === 'fierce') {
        // Slit reptile pupil
        ctx.ellipse(
          eye.x + pupilShiftX,
          eye.y,
          pupilRadius * 0.4,
          pupilRadius * 1.1,
          0,
          0,
          Math.PI * 2
        );
        ctx.fillStyle = skin.eyeType === 'dragon' ? '#f59e0b' : '#0f172a';
      } else {
        // Cute circular pupil
        ctx.arc(eye.x + pupilShiftX, eye.y, pupilRadius, 0, Math.PI * 2);
        ctx.fillStyle = '#0f172a';
      }
      ctx.fill();

      // Glint highlight reflection
      ctx.beginPath();
      ctx.arc(
        eye.x + pupilShiftX - pupilRadius * 0.3,
        eye.y - pupilRadius * 0.3,
        pupilRadius * 0.35,
        0,
        Math.PI * 2
      );
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    }
  }

  private drawCrown(ctx: CanvasRenderingContext2D, headRadius: number) {
    ctx.save();
    ctx.translate(-headRadius * 0.2, 0);
    ctx.rotate(Math.PI / 2); // Crown stands upright

    const w = headRadius * 0.9;
    const h = headRadius * 0.7;

    ctx.beginPath();
    ctx.moveTo(-w / 2, -h / 2);
    ctx.lineTo(-w / 2, h / 2);
    ctx.lineTo(-w / 4, h / 4);
    ctx.lineTo(0, h / 2 + 3);
    ctx.lineTo(w / 4, h / 4);
    ctx.lineTo(w / 2, h / 2);
    ctx.lineTo(w / 2, -h / 2);
    ctx.closePath();

    ctx.fillStyle = '#fbbf24';
    ctx.fill();
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Crown gems
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(0, h / 2 - 2, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  private drawParticles(
    ctx: CanvasRenderingContext2D,
    bounds: { minX: number; maxX: number; minY: number; maxY: number }
  ) {
    const particles = this.engine.particles;
    if (particles.length === 0) return;

    ctx.save();
    for (const p of particles) {
      if (p.x < bounds.minX || p.x > bounds.maxX || p.y < bounds.minY || p.y > bounds.maxY) {
        continue;
      }
      ctx.globalAlpha = p.alpha;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
    }
    ctx.restore();
  }
}
