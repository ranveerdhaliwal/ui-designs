import { mountField } from './fieldCanvas';
import React, { useEffect, useRef } from 'react';

export interface WaveArcsProps {
  color?: string;
  arcCount?: number;
  className?: string;
}

export const WaveArcs: React.FC<WaveArcsProps> = ({
  color = '#00F0FF',
  arcCount = 15,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    return mountField(canvas, (ctx, mouse) => {
      const { width, height } = mouse;
      const time = mouse.elapsed * 1.2;
      const cx = width / 2,
        cy = height / 2;
      const dx = mouse.x - cx,
        dy = mouse.y - cy;
      const influence = Math.max(0, 1 - Math.hypot(dx, dy) / Math.max(width / 2, 1));
      const angle = Math.atan2(dy, dx);
      const span = Math.PI * (0.25 + influence * 0.25);
      const step = (Math.min(width, height) * 0.8) / arcCount;
      ctx.shadowBlur = 15;
      ctx.shadowColor = color;
      ctx.lineWidth = 2 + influence * 3;
      ctx.strokeStyle = color;
      for (let i = 0; i < arcCount; i++) {
        const radius = step * (i + 1) + Math.sin(time + i * 0.2) * 20 * influence;
        const rotation = angle + time * 0.1 * (i % 2 === 0 ? 1 : -1);
        ctx.beginPath();
        ctx.globalAlpha = 1 - (i / arcCount) * 0.5;
        ctx.arc(cx, cy, Math.max(1, radius), rotation - span, rotation + span);
        ctx.stroke();
      }
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
    });
  }, [color, arcCount]);

  return (
    <canvas
      data-testid="wave-arcs"
      ref={canvasRef}
      className={className}
      style={{ width: '100%', height: '100%', display: 'block', background: 'transparent' }}
    />
  );
};
