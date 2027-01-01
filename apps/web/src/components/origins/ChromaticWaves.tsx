import { mountField } from './fieldCanvas';
import React, { useEffect, useRef } from 'react';

export interface ChromaticWavesProps {
  className?: string;
  speed?: number;
}

export const ChromaticWaves: React.FC<ChromaticWavesProps> = ({ className = '', speed = 0.05 }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    return mountField(canvas, (ctx, mouse) => {
      const { width, height } = mouse;
      const time = mouse.elapsed * speed * 60;
      ctx.globalCompositeOperation = 'screen';
      ctx.lineWidth = 4;
      for (let row = 0; row < 5; row++) {
        const center = (height * (row + 1)) / 6;
        const amplitude = 40 * Math.sin(time * 0.5 + row);
        ['#f00', '#0f0', '#00f'].forEach((color, index) => {
          ctx.beginPath();
          ctx.strokeStyle = color;
          for (let x = 0; x <= width + 10; x += 10) {
            const y = center + Math.sin(x * 0.01 + time + index * 0.2 + row) * amplitude;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        });
      }
      ctx.globalCompositeOperation = 'source-over';
    });
  }, [speed]);

  return (
    <canvas
      data-testid="chromatic-waves"
      ref={canvasRef}
      className={className}
      style={{ width: '100%', height: '100%', display: 'block', background: 'transparent' }}
    />
  );
};
