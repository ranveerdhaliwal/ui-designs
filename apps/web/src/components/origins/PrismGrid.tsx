import { useRef, type PointerEvent } from 'react';

export interface PrismGridProps {
  rows?: number;
  cols?: number;
  className?: string;
  gridColor?: string;
}

export function PrismGrid({
  rows = 10,
  cols = 10,
  className = '',
  gridColor = 'rgba(255,255,255,0.05)',
}: PrismGridProps) {
  const lens = useRef<HTMLDivElement>(null);
  function move(event: PointerEvent<HTMLDivElement>) {
    if (!lens.current || !event.isPrimary) return;
    const rect = event.currentTarget.getBoundingClientRect();
    lens.current.style.transform = `translate(${event.clientX - rect.left}px,${event.clientY - rect.top}px) translate(-50%, -50%)`;
  }
  return (
    <div
      data-testid="prism-grid"
      className={className}
      onPointerDown={move}
      onPointerMove={move}
      style={{
        position: 'relative',
        containerType: 'size',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        backgroundColor: '#06090e',
        backgroundImage: `linear-gradient(to right, ${gridColor} 1px, transparent 1px), linear-gradient(to bottom, ${gridColor} 1px, transparent 1px)`,
        backgroundSize: `${100 / cols}% ${100 / rows}%`,
      }}
    >
      <div
        ref={lens}
        style={{
          position: 'absolute',
          width: 560,
          height: 560,
          pointerEvents: 'none',
          transform: 'translate(calc(50cqw - 50%),calc(42cqh - 50%))',
          background: 'conic-gradient(#55dcfc99, #8773ff99, #ff7ab899, #f9dc7599, #55dcfc99)',
          maskImage: 'radial-gradient(circle, black 0%, #0009 30%, transparent 70%)',
          backdropFilter: 'hue-rotate(90deg) blur(1px)',
        }}
      />
    </div>
  );
}
