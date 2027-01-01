import { it, expect } from 'vitest';
import { spring, tween, rest, type Tuning } from './motion';
const config: Tuning = { mass: 1, stiffness: 100, damping: 10, durationMs: 400, curve: 'Ease out' };
it.each([6, 20, 44])('preserves velocity on reversal at damping %i', (damping) => {
  const settings = { ...config, damping },
    before = spring(rest(0), 1, 0.18, settings),
    next = spring(before, 0, 0, settings);
  expect(next.x).toBeCloseTo(before.x, 9);
  expect(next.velocity).toBeCloseTo(before.velocity, 9);
  expect(spring(before, 0, 9, settings).x).toBeCloseTo(0, 6);
});
it('bounds the duration curve even when the frame runs late', () => {
  expect(tween(0, 1, 0.2, config)).toBeCloseTo(0.875);
  expect(tween(0.8, 0, 5, config)).toBe(0);
});
