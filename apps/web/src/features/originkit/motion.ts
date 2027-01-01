// Values use seconds internally. Feed elapsed wall time multiplied by your playback rate.
export type Tuning = {
  stiffness: number;
  damping: number;
  mass: number;
  durationMs: number;
  curve: 'Linear' | 'Ease out' | 'Ease in-out';
};
export type Point = { x: number; velocity: number };
export const rest = (x: number): Point => ({ x, velocity: 0 });

// Unit step response of a spring, including the over-damped and critical cases.
export function spring(start: Point, target: number, t: number, s: Tuning): Point {
  const d = start.x - target,
    v = start.velocity,
    b = s.damping / (2 * s.mass),
    w2 = s.stiffness / s.mass,
    q = w2 - b * b;
  let a: number, u: number;
  if (Math.abs(q) < 1e-7) {
    a = Math.exp(-b * t);
    u = t * a;
  } else if (q > 0) {
    const w = Math.sqrt(q),
      decay = Math.exp(-b * t);
    a = decay * Math.cos(w * t);
    u = (decay * Math.sin(w * t)) / w;
  } else {
    const w = Math.sqrt(-q),
      slow = Math.exp((-b + w) * t),
      fast = Math.exp((-b - w) * t);
    a = (slow + fast) / 2;
    u = (slow - fast) / (2 * w);
  }
  return { x: target + d * a + (v + b * d) * u, velocity: v * a - (b * v + w2 * d) * u };
}
export function tween(from: number, to: number, t: number, s: Tuning) {
  const x = Math.min(1, Math.max(0, (t * 1000) / s.durationMs));
  const eased =
    s.curve === 'Linear' ? x : s.curve === 'Ease out' ? 1 - (1 - x) ** 3 : x * x * (3 - 2 * x);
  return from + (to - from) * eased;
}
export function playPair(render: (a: number, b: number) => void) {
  let a = rest(0),
    b = 0,
    request = 0;
  function stop() {
    cancelAnimationFrame(request);
    request = 0;
  }
  function seek(x: number) {
    stop();
    a = rest(x);
    b = x;
    render(x, x);
  }
  function move(to: number, settings: Tuning, rate = 1, still = false) {
    stop();
    if (still) {
      seek(to);
      return;
    }
    const first = a,
      second = b,
      start = performance.now();
    function frame(now: number) {
      const t = Math.max(0, (now - start) * 0.001 * rate);
      a = spring(first, to, t, settings);
      b = tween(second, to, t, settings);
      if (
        Math.abs(a.x - to) < 0.0005 &&
        Math.abs(a.velocity) < 0.003 &&
        t >= settings.durationMs / 1000
      )
        seek(to);
      else {
        render(a.x, b);
        request = requestAnimationFrame(frame);
      }
    }
    request = requestAnimationFrame(frame);
  }
  return { stop, move, seek };
}
