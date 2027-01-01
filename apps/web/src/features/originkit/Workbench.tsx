import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, ArrowLeftRight, Braces } from 'lucide-react';
import { Dialog } from '@/components/ui/Dialog';
import { playPair, spring, tween, rest, type Tuning } from './motion';
import source from './motion.ts?raw';
import { SourcePanel } from './SourcePanel';
import css from './Workbench.module.css';

const initial: Tuning = {
  stiffness: 170,
  damping: 12,
  mass: 1,
  durationMs: 640,
  curve: 'Ease in-out',
};
const fields = [
  ['stiffness', 'Stiffness', 40, 500, 5],
  ['damping', 'Damping', 4, 54, 1],
  ['mass', 'Mass', 0.5, 2, 0.1],
  ['durationMs', 'Duration', 100, 1600, 20],
] as const;
const curves = ['Linear', 'Ease out', 'Ease in-out'] as const;

function trace(tuning: Tuning, physical: boolean) {
  return Array.from({ length: 181 }, (_, i) => {
    const t = i * 0.01;
    const y = physical ? spring(rest(0), 1, t, tuning).x : tween(0, 1, t, tuning);
    return (i ? 'L' : 'M') + i * 3 + ' ' + (183 - y * 84).toFixed(2);
  }).join(' ');
}
export function Workbench() {
  const [settings, tune] = useState(initial),
    [rate, speed] = useState(1),
    [quiet, reduce] = useState(false),
    [code, open] = useState(false);
  const preference = useReducedMotion(),
    still = !!preference || quiet;
  const pair = useRef<ReturnType<typeof playPair> | null>(null),
    board = useRef<HTMLDivElement>(null),
    target = useRef(1);
  const first = useRef<HTMLDivElement>(null),
    second = useRef<HTMLDivElement>(null);
  const [direction, setDirection] = useState(1);
  useEffect(() => {
    const host = board.current!;
    const player = playPair((a, b) => {
      first.current!.style.left = Math.max(6, Math.min(94, 25 + a * 50)) + '%';
      second.current!.style.left = 25 + b * 50 + '%';
    });
    pair.current = player;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) player.seek(target.current);
    });
    observer.observe(host);
    return () => {
      observer.disconnect();
      player.stop();
      pair.current = null;
    };
  }, []);
  useEffect(() => {
    pair.current?.move(target.current, settings, rate, still);
  }, [settings, rate, still]);
  function go(to: number, restart = false) {
    if (restart) pair.current?.seek(1 - to);
    target.current = to;
    setDirection(to);
    pair.current?.move(to, settings, rate, still);
  }
  const snippet = `// Add two absolutely positioned elements inside a relative track.
// Give them the data attributes shown below. Their centers travel from 25% to 75%.
const settings: Tuning = ${JSON.stringify(settings, null, 2)};
const a=document.querySelector<HTMLElement>('[data-motion="spring"]')!;
const b=document.querySelector<HTMLElement>('[data-motion="tween"]')!;
const player=playPair((x,y)=>{
 a.style.left=(Math.max(6,Math.min(94,25+x*50)))+'%';
 b.style.left=(25+y*50)+'%';
});
const move=(end:number)=>player.move(end,settings,${rate},${quiet ? 'true' : "matchMedia('(prefers-reduced-motion: reduce)').matches"});
move(1);
// Call move(0) anytime to reverse. Call player.stop() when unmounting.
`;
  return (
    <section aria-label="Motion playground" data-testid="motion-workbench" className={css.layout}>
      <div className={css.lab} ref={board}>
        <div className={css.plot}>
          <div className={css.legend}>
            <b>Response</b>
            <span>0 — 1.8 s</span>
          </div>
          <svg
            data-testid="motion-curves"
            viewBox="0 0 540 220"
            role="img"
            aria-label="Position over time for a spring and timed easing"
            preserveAspectRatio="none"
          >
            {Array.from({ length: 13 }, (_, i) => (
              <path key={i} d={'M' + i * 45 + ' 0v220'} stroke="#343933" />
            ))}
            {[15, 57, 99, 141, 183].map((n) => (
              <path
                key={n}
                d={'M0 ' + n + 'h540'}
                stroke={n === 99 ? '#778270' : '#343933'}
                strokeDasharray={n === 99 ? '4 4' : undefined}
              />
            ))}
            {[false, true].map((physical) => (
              <path
                key={String(physical)}
                d={trace(settings, physical)}
                stroke={physical ? '#d0fc74' : '#ff986e'}
                vectorEffect="non-scaling-stroke"
                fill="none"
                strokeWidth="3"
              />
            ))}
          </svg>
        </div>
        <div className={css.rows}>
          {['Spring', 'Easing'].map((label, i) => (
            <div className={css.row} key={label}>
              <b>{label}</b>
              <div className={css.rail}>
                <div
                  ref={i ? second : first}
                  data-testid={i ? 'tween-marker' : 'spring-marker'}
                  data-motion={i ? 'tween' : 'spring'}
                />
              </div>
            </div>
          ))}
        </div>
        <div className={css.footer}>
          <button data-testid="motion-replay" className={css.play} onClick={() => go(1, true)}>
            <Play size={15} fill="currentColor" />
            Replay
          </button>
          <button data-testid="motion-reverse" onClick={() => go(1 - direction)}>
            <ArrowLeftRight size={16} />
            Reverse
          </button>
          <div role="group" aria-label="Playback speed">
            {[0.25, 0.5, 1].map((n) => (
              <button
                key={n}
                data-testid={'motion-rate-' + n}
                aria-pressed={rate === n}
                onClick={() => speed(n)}
              >
                {n}×
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className={css.controls}>
        <div className={css.top}>
          <strong>Tune motion</strong>
          <button
            data-testid="motion-reset"
            onClick={() => {
              tune(initial);
              speed(1);
              reduce(false);
              go(1, true);
            }}
          >
            <RotateCcw size={14} />
            Reset
          </button>
        </div>
        {fields.map(([key, label, min, max, step]) => (
          <label key={key} className={css.field}>
            {label}
            <output aria-hidden>
              {settings[key]}
              {key === 'durationMs' ? ' ms' : ''}
            </output>
            <input
              data-testid={'motion-' + key}
              type="range"
              value={settings[key]}
              min={min}
              max={max}
              step={step}
              onChange={(e) => tune({ ...settings, [key]: e.target.valueAsNumber })}
            />
          </label>
        ))}
        <div className={css.choices} role="group" aria-label="Easing curve">
          {curves.map((c) => (
            <button
              key={c}
              data-testid={'curve-' + c.toLowerCase().replaceAll(' ', '-')}
              aria-pressed={settings.curve === c}
              onClick={() => tune({ ...settings, curve: c })}
            >
              {c}
            </button>
          ))}
        </div>
        <div className={css.actions}>
          <label>
            <input
              data-testid="motion-quiet"
              type="checkbox"
              checked={still}
              disabled={!!preference}
              onChange={(e) => reduce(e.target.checked)}
            />
            {preference ? 'System reduced motion' : 'Reduced motion'}
          </label>
          <button data-testid="motion-source" onClick={() => open(true)}>
            <Braces size={16} />
            Live code
          </button>
        </div>
      </div>
      <Dialog
        open={code}
        onOpenChange={open}
        title="Motion recipe"
        description="The current values and the same TypeScript solver used by this preview. No framework required."
        wide
      >
        <SourcePanel name="motion.ts" code={source + '\n' + snippet} />
      </Dialog>
    </section>
  );
}
