import { expect, it } from 'vitest';
import { status, criteria, validReviews } from './model';
import { demos } from '@/data/demos';
import { observation } from './observations';
it('distinguishes inspection notes from completed reviews', () => {
  expect(demos.every((d) => observation[d.id].length > 40)).toBe(true);
  expect(status()).toBe('Unreviewed');
  const checks = Object.fromEntries(criteria.map((c) => [c, 'Pass']));
  expect(status({ note: '', checks })).toBe('Reviewed');
  expect(status({ note: '', checks: { interaction: 'Revise' } })).toBe('Needs work');
  expect(status({ note: '', checks: { interaction: 'N/A' } })).toBe('In progress');
});
it('rejects malformed reviews without discarding data', () => {
  expect(validReviews({ fold: { note: 'crease', checks: { hierarchy: 'Pass' } } })).toBe(true);
  for (const value of [
    [],
    null,
    { fold: null },
    { missing: { note: '', checks: {} } },
    { fold: { note: '', checks: { bad: 'Pass' } } },
    { fold: { note: '', checks: { performance: 1 } } },
  ])
    expect(validReviews(value)).toBe(false);
});
