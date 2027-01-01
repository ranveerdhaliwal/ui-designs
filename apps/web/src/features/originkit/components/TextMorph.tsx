import { useReducedMotion } from '@/hooks/useReducedMotion';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';

const words = ['Create.', 'Animate.', 'Innovate.', 'Inspire.'];
export function TextMorph() {
  const still = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (still) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % words.length), 2000);
    return () => clearInterval(timer);
  }, [still]);

  return (
    <div
      data-testid="text-morph"
      style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}
    >
      <AnimatePresence mode="wait">
        <motion.h2
          key={words[index]}
          initial={still ? false : { opacity: 0, y: 20, filter: 'blur(10px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -20, filter: 'blur(10px)' }}
          transition={{ duration: 0.5 }}
          style={{ fontSize: '3rem', fontWeight: 800, margin: 0, color: '#FFF' }}
        >
          {words[index]}
        </motion.h2>
      </AnimatePresence>
    </div>
  );
}
