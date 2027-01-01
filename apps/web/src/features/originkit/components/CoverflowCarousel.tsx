import { useReducedMotion } from '@/hooks/useReducedMotion';
import { motion } from 'framer-motion';
import { useState, useRef } from 'react';
const colors = ['#f7a081', '#e4cd88', '#c3e986', '#90d1da', '#cfb2ff'];
export function CoverflowCarousel() {
  const [index, setIndex] = useState(2);
  const still = useReducedMotion();
  const start = useRef<number | null>(null);
  const choose = (i: number) => setIndex(Math.max(0, Math.min(i, colors.length - 1)));
  return (
    <div
      data-testid="coverflow-carousel"
      role="group"
      aria-label="Swatches"
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        perspective: 900,
        touchAction: 'pan-y',
        userSelect: 'none',
      }}
      onPointerDown={(e) => {
        if (!e.isPrimary) return;
        start.current = e.clientX;
        (e.target as HTMLElement).setPointerCapture(e.pointerId);
      }}
      onPointerCancel={() => {
        start.current = null;
      }}
      onPointerUp={(e) => {
        if (!e.isPrimary || start.current === null) return;
        const dx = e.clientX - start.current;
        start.current = null;
        if (Math.abs(dx) > 24) choose(index - Math.sign(dx));
        else {
          const n = (e.target as HTMLElement).dataset.index;
          if (n) choose(Number(n));
        }
      }}
      onKeyDown={(e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        const next = Math.max(
          0,
          Math.min(colors.length - 1, index + (e.key === 'ArrowRight' ? 1 : -1)),
        );
        choose(next);
        e.currentTarget.querySelectorAll('button')[next]?.focus({ preventScroll: true });
      }}
    >
      {colors.map((background, i) => {
        const offset = i - index,
          distance = Math.abs(offset);
        return (
          <motion.button
            key={background}
            data-index={i}
            data-testid={'swatch-' + i}
            aria-label={'Swatch ' + (i + 1)}
            aria-pressed={!offset}
            tabIndex={offset ? -1 : 0}
            onClick={(e) => {
              if (!e.detail) choose(i);
            }}
            initial={false}
            animate={{
              x: offset * 94,
              rotateY: offset * -23,
              scale: offset ? 0.86 : 1,
              opacity: distance > 2 ? 0 : 1 - distance * 0.24,
            }}
            transition={still ? { duration: 0 } : { type: 'spring', stiffness: 300, damping: 30 }}
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              margin: '-88px 0 0 -64px',
              width: 128,
              height: 176,
              border: 0,
              color: '#1b231e',
              background,
              borderRadius: 12,
              zIndex: 5 - distance,
              font: '500 32px monospace',
              boxShadow: '0 12px 32px #0005',
              cursor: 'grab',
            }}
          >
            0{i + 1}
          </motion.button>
        );
      })}
    </div>
  );
}
