import { useEffect, useRef, useState } from 'react';
import css from './Controls.module.css';

export function Options({
  label,
  items,
  value,
  change,
}: {
  label: string;
  items: readonly string[];
  value: number;
  change: (n: number) => void;
}) {
  return (
    <div data-testid="options" className={css.options} role="group" aria-label={label}>
      {items.map((item, i) => (
        <button
          data-testid="options-change"
          key={item}
          aria-pressed={value === i}
          onClick={() => change(i)}
        >
          {item}
        </button>
      ))}
    </div>
  );
}
export function Dial({
  label,
  min = 0,
  max = 100,
  value,
  change,
  unit = '',
  step = 1,
}: {
  label: string;
  min?: number;
  max?: number;
  value: number;
  change: (n: number) => void;
  unit?: string;
  step?: number;
}) {
  return (
    <label data-testid="dial" className={css.dial}>
      <span>{label}</span>
      <span aria-hidden>
        {value}
        {unit}
      </span>
      <input
        data-testid="dial-value"
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => change(e.target.valueAsNumber)}
      />
    </label>
  );
}
export function useJourney() {
  const ref = useRef<HTMLDivElement>(null);
  const [progress, set] = useState(0);
  useEffect(() => {
    const read = () => {
      const rect = ref.current!.getBoundingClientRect();
      set(
        Math.round(Math.min(1, Math.max(0, -rect.top / (rect.height - innerHeight))) * 1000) / 1000,
      );
    };
    read();
    window.addEventListener('scroll', read, { passive: true });
    window.addEventListener('resize', read);
    return () => {
      window.removeEventListener('scroll', read);
      window.removeEventListener('resize', read);
    };
  }, []);
  function go(amount: number) {
    const rect = ref.current!.getBoundingClientRect();
    window.scrollTo({
      top: scrollY + rect.top + amount * (rect.height - innerHeight),
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }
  return { ref, progress, go };
}
