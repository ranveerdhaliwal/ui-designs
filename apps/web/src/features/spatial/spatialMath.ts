export type SculptureMode = 'wave' | 'ripple' | 'helix';
export const randomAt = (i: number, seed: number) => {
  const value = Math.sin(i * 127.1 + seed * 71.7) * 43758.5453;
  return value - Math.floor(value);
};
export function terrainHeight(x: number, z: number, seed: number) {
  const radius = Math.hypot(x / 3.3, z / 2.8);
  const angle = seed * 1.7;
  const peaks =
    Math.exp(-((x + Math.sin(angle) * 0.8) ** 2 + (z + 0.5) ** 2) / 1.8) * 2.1 +
    Math.exp(-((x - 1.3) ** 2 + (z - 0.4) ** 2) / 0.65) * 0.9;
  const detail =
    Math.sin(x * 3.3 + angle) * Math.cos(z * 3.1) * 0.13 + Math.sin(x * 7 + z * 5) * 0.04;
  return peaks + detail - 0.22 - Math.max(0, radius - 0.58) * 2.2;
}
export function columnHeight(
  x: number,
  z: number,
  time: number,
  mode: SculptureMode,
  energy: number,
) {
  const r = Math.hypot(x, z),
    a = Math.atan2(z, x);
  const wave =
    mode === 'wave'
      ? Math.sin(x * 0.9 + time) * Math.cos(z * 0.8 - time * 0.45)
      : mode === 'ripple'
        ? Math.sin(r * 1.7 - time * 1.7)
        : Math.sin(a * 3 + r - time);
  return 0.2 + (wave + 1) * (0.4 + energy * 0.014);
}
export function pixelRatio(width: number, deviceRatio: number) {
  return Math.max(1, Math.min(deviceRatio, width < 640 ? 1.25 : 1.75));
}
