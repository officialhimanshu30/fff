import React, { useEffect, useRef } from 'react';
import { Skin } from '../game/types';

interface SkinPreviewProps {
  skin: Skin;
  size?: number;
  className?: string;
}

export const SkinPreview: React.FC<SkinPreviewProps> = ({
  skin,
  size = 120,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let animId: number;
    let t = 0;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const canvasPx = Math.max(10, Math.round(size * dpr));
    canvas.width = canvasPx;
    canvas.height = canvasPx;
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = () => {
      try {
        t += 0.04;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, size, size);

        const cx = size / 2;
        const cy = size / 2;

        // Generate circular slithering path
        const segmentCount = 18;
        const radius = Math.max(4, size * 0.11);
        const orbitR = Math.max(10, size * 0.28);

        const segments: { x: number; y: number }[] = [];
        for (let i = 0; i < segmentCount; i++) {
          const angle = t - i * 0.22;
          const wave = Math.sin(t * 2.2 + i * 0.38) * (size * 0.045);
          const r = orbitR + wave;
          segments.push({
            x: cx + Math.cos(angle) * r,
            y: cy + Math.sin(angle) * r,
          });
        }

        const bodyColors = skin?.bodyColors?.length ? skin.bodyColors : ['#06b6d4', '#0891b2'];
        const headColor = skin?.headColor || '#06b6d4';

        // Draw segments from tail to head
        for (let i = segments.length - 1; i >= 0; i--) {
          const seg = segments[i];
          if (!seg || !isFinite(seg.x) || !isFinite(seg.y)) continue;

          const progress = 1 - i / segments.length;
          const segR = Math.max(2, radius * (0.65 + progress * 0.35));

          let segColor = bodyColors[0];
          if (skin?.pattern === 'striped') {
            segColor = bodyColors[Math.floor(i / 2) % bodyColors.length];
          } else if (skin?.pattern === 'rainbow') {
            const hue = (Date.now() * 0.05 + i * 15) % 360;
            segColor = `hsl(${hue}, 90%, 55%)`;
          } else if (skin?.pattern === 'rings') {
            segColor = i % 2 === 0 ? bodyColors[0] : bodyColors[1 % bodyColors.length];
          } else if (skin?.pattern === 'gradient' || skin?.pattern === 'scales') {
            const idx = Math.floor((i / segments.length) * bodyColors.length) % bodyColors.length;
            segColor = bodyColors[idx];
          }

          ctx.beginPath();
          ctx.arc(seg.x, seg.y, segR, 0, Math.PI * 2);

          const r0 = Math.max(0.1, segR * 0.1);
          const r1 = Math.max(0.5, segR);
          const radGrad = ctx.createRadialGradient(
            seg.x - segR * 0.3,
            seg.y - segR * 0.3,
            r0,
            seg.x,
            seg.y,
            r1
          );
          radGrad.addColorStop(0, '#ffffff');
          radGrad.addColorStop(0.35, segColor);
          radGrad.addColorStop(1, '#090d16');

          ctx.fillStyle = radGrad;
          ctx.fill();

          ctx.lineWidth = 1;
          ctx.strokeStyle = 'rgba(0,0,0,0.35)';
          ctx.stroke();
        }

        // Draw Head
        const head = segments[0];
        const prev = segments[1] || head;
        const headAngle = Math.atan2(head.y - prev.y, head.x - prev.x);
        const headR = Math.max(3, radius * 1.18);

        ctx.save();
        ctx.translate(head.x, head.y);
        ctx.rotate(headAngle);

        ctx.beginPath();
        ctx.arc(0, 0, headR, 0, Math.PI * 2);
        const hr0 = Math.max(0.1, headR * 0.1);
        const hr1 = Math.max(0.5, headR);
        const hGrad = ctx.createRadialGradient(
          -headR * 0.25,
          -headR * 0.25,
          hr0,
          0,
          0,
          hr1
        );
        hGrad.addColorStop(0, '#ffffff');
        hGrad.addColorStop(0.35, headColor);
        hGrad.addColorStop(1, '#0f172a');
        ctx.fillStyle = hGrad;
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = 'rgba(0,0,0,0.4)';
        ctx.stroke();

        // Eyes based on eyeType
        if (skin?.eyeType === 'robot') {
          // Robot visor
          ctx.beginPath();
          ctx.rect(-headR * 0.1, -headR * 0.45, headR * 0.75, headR * 0.9);
          ctx.fillStyle = '#0284c7';
          ctx.fill();
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(headR * 0.25, -headR * 0.35);
          ctx.lineTo(headR * 0.25, headR * 0.35);
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.stroke();
        } else if (skin?.eyeType === 'cyclops') {
          // Single giant eye
          const eyeX = headR * 0.35;
          const eyeR = headR * 0.42;
          ctx.beginPath();
          ctx.arc(eyeX, 0, eyeR, 0, Math.PI * 2);
          ctx.fillStyle = '#ffffff';
          ctx.fill();
          ctx.lineWidth = 1;
          ctx.strokeStyle = 'rgba(0,0,0,0.4)';
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(eyeX + eyeR * 0.2, 0, eyeR * 0.5, 0, Math.PI * 2);
          ctx.fillStyle = '#ef4444';
          ctx.fill();

          ctx.beginPath();
          ctx.arc(eyeX + eyeR * 0.2, -eyeR * 0.15, eyeR * 0.2, 0, Math.PI * 2);
          ctx.fillStyle = '#ffffff';
          ctx.fill();
        } else {
          // Two eyes
          const eyeX = headR * 0.45;
          const eyeY = headR * 0.45;
          const eyeR = Math.max(1.5, headR * 0.32);

          for (const ey of [-eyeY, eyeY]) {
            ctx.beginPath();
            ctx.arc(eyeX, ey, eyeR, 0, Math.PI * 2);
            ctx.fillStyle = '#ffffff';
            ctx.fill();
            ctx.lineWidth = 1;
            ctx.strokeStyle = 'rgba(0,0,0,0.4)';
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(eyeX + eyeR * 0.25, ey, eyeR * 0.45, 0, Math.PI * 2);
            ctx.fillStyle = skin?.eyeType === 'dragon' ? '#f59e0b' : skin?.eyeType === 'sparkle' ? '#8b5cf6' : '#0f172a';
            ctx.fill();

            // Eye glint
            ctx.beginPath();
            ctx.arc(eyeX + eyeR * 0.2, ey - eyeR * 0.15, eyeR * 0.18, 0, Math.PI * 2);
            ctx.fillStyle = '#ffffff';
            ctx.fill();
          }
        }

        ctx.restore();
      } catch (err) {
        console.warn('SkinPreview render warning:', err);
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [skin, size]);

  return (
    <canvas
      ref={canvasRef}
      className={`block select-none max-w-full max-h-full ${className}`}
    />
  );
};
