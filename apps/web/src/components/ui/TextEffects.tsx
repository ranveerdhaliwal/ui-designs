import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useEffect, useState, type CSSProperties } from 'react';
interface ScrambleTextProps {
  text: string;
  className?: string;
  style?: CSSProperties;
  speed?: number;
  scrambleCharacters?: string;
}
export function ScrambleText({
  text,
  className,
  style,
  speed = 25,
  scrambleCharacters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789',
}: ScrambleTextProps) {
  const [display, setDisplay] = useState(text);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) {
      setDisplay(text);
      return;
    }
    let tick = 0;
    const chars = scrambleCharacters || '01';
    const letters = Array.from(text);
    const max = letters.length + 5;
    const timer = window.setInterval(
      () => {
        tick++;
        const resolved = Math.max(0, tick - 5);
        if (tick >= max) {
          setDisplay(text);
          clearInterval(timer);
          return;
        }
        setDisplay(
          letters
            .map((char, i) =>
              char === ' '
                ? ' '
                : i < resolved
                  ? char
                  : chars[Math.floor(Math.random() * chars.length)],
            )
            .join(''),
        );
      },
      Math.max(10, speed),
    );
    return () => clearInterval(timer);
  }, [text, speed, scrambleCharacters, reduced]);
  return (
    <span data-testid="scramble-text" className={className} style={style}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{display}</span>
    </span>
  );
}
