import { useReducedMotion } from '@/hooks/useReducedMotion';
import { motion } from 'framer-motion';

export function Snowfall() {
  const still = useReducedMotion();
  const flakes = Array.from({ length: 50 });

  return (
    <div
      data-testid="snowfall"
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
        background: '#050505',
      }}
    >
      {flakes.map((_, i) => {
        const startX = (i * 37) % 100;
        const size = (i % 4) + 2;
        const duration = (i % 5) + 5;
        const delay = -((i * 17) % 50) / 10;

        return (
          <motion.div
            key={i}
            initial={still ? false : { x: -12, y: -12, opacity: 0 }}
            animate={
              still
                ? { x: 0, y: 0, opacity: 0.85 }
                : {
                    y: [-12, 312],
                    x: [-12, 12],
                    opacity: [0, 1, 1, 0],
                  }
            }
            transition={
              still
                ? { duration: 0 }
                : {
                    duration,
                    repeat: Infinity,
                    delay,
                    ease: 'linear',
                  }
            }
            style={{
              position: 'absolute',
              left: startX + '%',
              top: still ? ((i * 23) % 100) + '%' : 0,
              width: size,
              height: size,
              backgroundColor: '#FFF',
              borderRadius: '50%',
              boxShadow: '0 0 10px rgba(255,255,255,0.8)',
            }}
          />
        );
      })}
    </div>
  );
}
