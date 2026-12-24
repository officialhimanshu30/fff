import React, { useEffect, useRef, useState } from 'react';
import { GameEngine } from '../game/engine';
import { GameRenderer } from '../game/renderer';
import { ControlScheme } from '../game/types';

interface GameCanvasProps {
  engine: GameEngine | null;
  controlScheme: ControlScheme;
  isPaused: boolean;
  onBoostChange: (boosting: boolean) => void;
}

interface TouchJoystickState {
  active: boolean;
  originX: number;
  originY: number;
  currentX: number;
  currentY: number;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({
  engine,
  controlScheme,
  isPaused,
  onBoostChange,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<GameRenderer | null>(null);

  // Virtual Joystick state for mobile touch devices
  const [joystick, setJoystick] = useState<TouchJoystickState>({
    active: false,
    originX: 0,
    originY: 0,
    currentX: 0,
    currentY: 0,
  });
  const touchOriginRef = useRef<{ x: number; y: number } | null>(null);

  // Keyboard navigation vector
  const keysDown = useRef<{ [key: string]: boolean }>({});

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !engine) return;

    // Resize canvas to match display window & device pixel ratio
    const handleResize = () => {
      // Mobile optimization: Cap DPR at 1.25 on mobile to avoid rendering millions of unnecessary pixels
      const isMobile = /Android|iPhone|iPad|iPod|webOS/i.test(navigator.userAgent) || ('ontouchstart' in window && window.innerWidth < 1024);
      const maxDpr = isMobile ? 1.25 : 1.75;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      const width = window.innerWidth || document.documentElement.clientWidth || 360;
      const height = window.innerHeight || document.documentElement.clientHeight || 640;

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);

    // Initialize renderer
    const renderer = new GameRenderer(canvas, engine);
    rendererRef.current = renderer;

    // --- GAME LOOP ---
    let animId: number;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!isPaused && engine.isRunning) {
        // Handle keyboard controls if enabled
        if (controlScheme === 'keyboard') {
          let kx = 0;
          let ky = 0;
          if (keysDown.current['ArrowUp'] || keysDown.current['KeyW']) ky -= 1;
          if (keysDown.current['ArrowDown'] || keysDown.current['KeyS']) ky += 1;
          if (keysDown.current['ArrowLeft'] || keysDown.current['KeyA']) kx -= 1;
          if (keysDown.current['ArrowRight'] || keysDown.current['KeyD']) kx += 1;

          if (kx !== 0 || ky !== 0) {
            engine.targetPoint = { x: kx * 300, y: ky * 300 };
          }
        }

        engine.update(dt);
      }

      renderer.render();
      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, [engine, isPaused, controlScheme]);

  // Pointer / Mouse / Touch events with mobile virtual floating joystick
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!engine) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Capture pointer so dragging never drops on mobile screens
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}

    if (e.pointerType === 'touch') {
      // Establish floating joystick anchor for mobile thumb
      touchOriginRef.current = { x: e.clientX, y: e.clientY };
      setJoystick({
        active: true,
        originX: e.clientX,
        originY: e.clientY,
        currentX: e.clientX,
        currentY: e.clientY,
      });
    } else {
      // Desktop mouse pointer
      if (e.button === 0) {
        engine.isBoostPressed = true;
        onBoostChange(true);
      }
      const rect = canvas.getBoundingClientRect();
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      engine.targetPoint = { x: e.clientX - rect.left - cx, y: e.clientY - rect.top - cy };
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!engine) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (e.pointerType === 'touch') {
      if (touchOriginRef.current) {
        const dx = e.clientX - touchOriginRef.current.x;
        const dy = e.clientY - touchOriginRef.current.y;
        const dist = Math.hypot(dx, dy);

        // Update visual joystick knob (clamped to max radius of 50px)
        const maxR = 50;
        const clampRatio = dist > maxR ? maxR / dist : 1;
        setJoystick((prev) => ({
          ...prev,
          currentX: prev.originX + dx * clampRatio,
          currentY: prev.originY + dy * clampRatio,
        }));

        if (dist > 6) {
          engine.targetPoint = { x: dx, y: dy };
        }
      }
    } else {
      // Desktop mouse move
      const rect = canvas.getBoundingClientRect();
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const px = e.clientX - rect.left - cx;
      const py = e.clientY - rect.top - cy;
      engine.targetPoint = { x: px, y: py };
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!engine) return;

    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {}

    if (e.pointerType === 'touch') {
      touchOriginRef.current = null;
      setJoystick((prev) => ({ ...prev, active: false }));
    } else {
      engine.isBoostPressed = false;
      onBoostChange(false);
    }
  };

  const handlePointerCancel = (e: React.PointerEvent<HTMLCanvasElement>) => {
    handlePointerUp(e);
  };

  // Keyboard events
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!engine) return;
      keysDown.current[e.code] = true;

      // Space or Shift boosts
      if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        engine.isBoostPressed = true;
        onBoostChange(true);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (!engine) return;
      keysDown.current[e.code] = false;

      if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        engine.isBoostPressed = false;
        onBoostChange(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [engine, onBoostChange]);

  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden select-none touch-none">
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onContextMenu={(e) => e.preventDefault()}
        className="absolute inset-0 w-full h-full cursor-crosshair touch-none"
      />

      {/* Floating Virtual Touch Joystick Visual for Mobile */}
      {joystick.active && (
        <div
          className="pointer-events-none absolute z-30 transition-opacity duration-150"
          style={{
            left: joystick.originX,
            top: joystick.originY,
            transform: 'translate(-50%, -50%)',
          }}
        >
          {/* Outer Base Ring */}
          <div className="w-28 h-28 rounded-full border-2 border-cyan-400/40 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center shadow-xl shadow-cyan-500/20">
            {/* Center crosshair / guide */}
            <div className="w-3 h-3 rounded-full bg-cyan-400/30" />
          </div>

          {/* Draggable Knob / Nub */}
          <div
            className="absolute top-1/2 left-1/2 w-12 h-12 rounded-full bg-gradient-to-tr from-cyan-500 to-sky-300 border-2 border-white/80 shadow-lg shadow-cyan-500/50"
            style={{
              transform: `translate(calc(-50% + ${joystick.currentX - joystick.originX}px), calc(-50% + ${joystick.currentY - joystick.originY}px))`,
            }}
          />
        </div>
      )}
    </div>
  );
};
