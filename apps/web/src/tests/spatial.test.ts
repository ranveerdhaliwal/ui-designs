import { describe, expect, it } from 'vitest';
import { columnHeight, pixelRatio, terrainHeight } from '@/features/spatial/spatialMath';
describe('procedural 3D scene bounds', () => {
  it('keeps the generated island above its shoreline across seeds', () => {
    for (let seed = 1; seed <= 100; seed++) {
      expect(terrainHeight(0, 0, seed)).toBeGreaterThan(0.5);
      expect(terrainHeight(3.4, 3.4, seed)).toBeLessThan(-0.8);
    }
    expect(Math.abs(terrainHeight(0.8, 1, 7) - terrainHeight(0.8, 1, 8))).toBeGreaterThan(0.1);
  });
  it('keeps every kinetic pose positive and inside the camera bounds', () => {
    for (const mode of ['wave', 'ripple', 'helix'] as const)
      for (const energy of [0, 50, 100])
        for (const time of [0, 1, 5, 100])
          for (let i = 0; i < 625; i++) {
            const h = columnHeight(
              ((i % 25) - 12) * 0.3,
              (Math.floor(i / 25) - 12) * 0.3,
              time,
              mode,
              energy,
            );
            expect(h).toBeGreaterThanOrEqual(0.199);
            expect(h).toBeLessThanOrEqual(3.801);
          }
  });
  it('caps render resolution independently of very high device pixel ratios', () => {
    expect(pixelRatio(390, 3)).toBe(1.25);
    expect(pixelRatio(1440, 4)).toBe(1.75);
    expect(pixelRatio(390, 1)).toBe(1);
  });
});
