import { useReducedMotion } from '@/hooks/useReducedMotion';
import { motion } from 'framer-motion';
import React, { useState, useRef } from 'react';

export function ClickEffects() {
  const [particles, setParticles] = useState<{ id: number; x: number; y: number }[]>([]);

  const next = useRef(0);
  const still = useReducedMotion();
  const handleClick = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.detail ? e.clientX - rect.left : rect.width / 2;
    const y = e.detail ? e.clientY - rect.top : rect.height / 2;
    const id = next.current++;
    setParticles((prev) => [...prev.slice(-7), { id, x, y }]);
  };
  return (
    <button
      type="button"
      aria-label="Create a ring"
      data-testid="click-effects"
      onClick={handleClick}
      style={{
        width: '100%',
        height: '100%',
        border: 0,
        background: '#050505',
        position: 'relative',
        overflow: 'hidden',
        cursor: 'crosshair',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <span style={{ color: 'rgba(255,255,255,0.8)' }}>Tap anywhere</span>

      {particles.map((p) => (
        <motion.span
          data-particle=""
          aria-hidden
          onAnimationComplete={() =>
            setParticles((prev) => prev.filter((item) => item.id !== p.id))
          }
          key={p.id}
          initial={{ scale: still ? 1 : 0, opacity: 1 }}
          animate={{ scale: still ? 1 : 4, opacity: 0 }}

          transition={{ duration: still ? 0.16 : 0.8, ease: 'easeOut' }}
          style={{
            position: 'absolute',
            left: p.x - 25,
            top: p.y - 25,
            width: '50px',
            height: '50px',
            border: '2px solid #7C3AED',
            borderRadius: '50%',
            pointerEvents: 'none',
          }}
        />
      ))}
    </button>
  );
}
