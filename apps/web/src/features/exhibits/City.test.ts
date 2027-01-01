import { expect, it, vi } from 'vitest';
import * as T from 'three';
import { build } from './City';

vi.mock('./kit', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./kit')>()),
  print: () => new T.Texture(),
}));

it('keeps each train on its own track during interrupted camera moves', () => {
  const city = build({
    scene: new T.Scene(),
    camera: new T.PerspectiveCamera(),
    renderer: {} as T.WebGLRenderer,
    texture: () => new T.Texture(),
    onDispose: () => {},
  });
  function pose(view: number) {
    city.update(
      1,
      { weather: 0, view, enter: () => {} },
      { still: false, aspect: 1.4, angle: 0, delta: 0.016, economy: false },
    );
    return city.root.children
      .filter((child) => child instanceof T.Group)
      .map((child) => child.position.y);
  }
  const surface = pose(2);
  expect(surface).toContain(1.77);
  expect(pose(4)).toEqual(surface);
  expect(pose(3)).toContain(-3.37);
});
