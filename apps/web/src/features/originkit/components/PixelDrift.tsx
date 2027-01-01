import { useReducedMotion } from '@/hooks/useReducedMotion';
import { motion } from 'framer-motion';

export function PixelDrift() {
  const still = useReducedMotion();
  const pixels = Array.from({ length: 400 });

  return (
    <div
      data-testid="pixel-drift"
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(20, 1fr)',
        width: '200px',
        height: '200px',
        gap: '1px',
      }}
    >
      {pixels.map((_, i) => (
        <motion.div
          key={i}
          initial={still ? false : { opacity: 0 }}
          whileHover={{
            opacity: 1,
            scale: 1.5,
            backgroundColor: '#FFF',
          }}
          animate={
            still
              ? { opacity: 0.2 + ((i * 37) % 10) / 20 }
              : {
                  opacity: [0.08, 0.85, 0.08],
                }
          }
          transition={
            still
              ? { duration: 0 }
              : {
                  duration: 2 + (i % 16) / 8,
                  repeat: Infinity,
                  delay: -((i * 17) % 50) / 10,
                }
          }
          style={{
            backgroundColor: '#7C3AED',
            width: '100%',
            height: '100%',
          }}
        />
      ))}
    </div>
  );
}
