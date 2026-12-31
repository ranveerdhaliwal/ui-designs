import { mountField } from './fieldCanvas';
import React, { useEffect, useRef } from 'react';

export interface ReactiveLinesProps {
  color?: string;
  lineCount?: number;
  className?: string;
}

export const ReactiveLines: React.FC<ReactiveLinesProps> = ({
  color = 'rgba(255, 255, 255, 0.2)',
  lineCount = 40,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    return mountField(
      canvas,
      (ctx, mouse) => {
        const { width, height } = mouse;
        const widthStep = width / lineCount,
          heightStep = height / lineCount;
        const radius = Math.min(320, width * 0.62);
        function bend(value: number, target: number) {
          const distance = target - value;
          return value + distance * Math.max(0, 1 - Math.abs(distance) / radius) * 1.68;
        }
        ctx.strokeStyle = color;
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        for (let i = 0; i < lineCount; i++) {
          const x = i * widthStep,
            y = i * heightStep;
          ctx.moveTo(x, 0);
          ctx.quadraticCurveTo(bend(x, mouse.x), mouse.y, x, height);
          ctx.moveTo(0, y);
          ctx.quadraticCurveTo(mouse.x, bend(y, mouse.y), width, y);
        }
        ctx.stroke();
      },
      false,
    );
  }, [color, lineCount]);

  return (
    <canvas
      data-testid="reactive-lines"
      ref={canvasRef}
      className={className}
      style={{ width: '100%', height: '100%', display: 'block', background: 'transparent' }}
    />
  );
};
