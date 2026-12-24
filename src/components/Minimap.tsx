import React, { useEffect, useRef } from 'react';
import { ARENA_RADIUS, GameEngine } from '../game/engine';

interface MinimapProps {
  engine: GameEngine | null;
}

export const Minimap: React.FC<MinimapProps> = ({ engine }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let animId: number;
    let lastDraw = 0;

    const draw = (now: number) => {
      // Throttle minimap updates to ~15 FPS (every 66ms) to save significant GPU & CPU on mobile devices
      if (now - lastDraw >= 66) {
        lastDraw = now;
        if (canvasRef.current && engine) {
          const ctx = canvasRef.current.getContext('2d');
          if (ctx) {
            const size = canvasRef.current.width;
          const center = size / 2;
          const radius = (size / 2) - 5;

          // Clear
          ctx.clearRect(0, 0, size, size);

          // Arena Circle
          ctx.beginPath();
          ctx.arc(center, center, radius, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
          ctx.fill();
          ctx.strokeStyle = 'rgba(239, 68, 68, 0.6)';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          // Grid marks
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
          ctx.beginPath();
          ctx.moveTo(center, center - radius);
          ctx.lineTo(center, center + radius);
          ctx.moveTo(center - radius, center);
          ctx.lineTo(center + radius, center);
          ctx.stroke();

          // Draw Bot dots
          const snakes = engine.snakes;
          for (const s of snakes) {
            if (!s.isAlive || s.isPlayer) continue;

            const mapX = center + (s.x / ARENA_RADIUS) * radius;
            const mapY = center + (s.y / ARENA_RADIUS) * radius;

            ctx.beginPath();
            ctx.arc(mapX, mapY, s.crown ? 3 : 1.8, 0, Math.PI * 2);
            ctx.fillStyle = s.crown ? '#fbbf24' : 'rgba(244, 63, 94, 0.75)';
            ctx.fill();
          }

          // Draw Player dot (Bright Cyan with pulse)
          if (engine.playerSnake && engine.playerSnake.isAlive) {
            const playerX = center + (engine.playerSnake.x / ARENA_RADIUS) * radius;
            const playerY = center + (engine.playerSnake.y / ARENA_RADIUS) * radius;

            // Halo ring
            ctx.beginPath();
            ctx.arc(playerX, playerY, 4, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(6, 182, 212, 0.4)';
            ctx.fill();

            // Core dot
            ctx.beginPath();
            ctx.arc(playerX, playerY, 2.5, 0, Math.PI * 2);
            ctx.fillStyle = '#22d3ee';
            ctx.fill();
          }
        }
      }
    }
      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animId);
  }, [engine]);

  return (
    <div className="relative rounded-xl sm:rounded-2xl p-0.5 sm:p-1 bg-slate-900/80 backdrop-blur-md border border-slate-700/60 shadow-xl pointer-events-none">
      <canvas
        ref={canvasRef}
        width={85}
        height={85}
        className="block rounded-lg sm:rounded-xl w-[70px] h-[70px] sm:w-[95px] sm:h-[95px]"
      />
      <div className="absolute top-1 left-1.5 sm:top-1.5 sm:left-2 text-[8px] sm:text-[9px] uppercase tracking-wider text-slate-400 font-mono-nums font-semibold">
        MAP
      </div>
    </div>
  );
};
