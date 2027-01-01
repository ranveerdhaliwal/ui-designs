import * as T from 'three';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { demos } from '@/data/demos';
import { SpatialCanvas } from '../spatial/SpatialCanvas';
import type { SceneFactory, Shot } from '../spatial/types';
import { ball, Blocks, group, ink, mesh, print, rand } from './kit';
import { Options } from './Controls';
import css from './City.module.css';

const districts = ['Templates', 'Effects', 'Tools', 'Components'] as const;
const signs = ['#ff6489', '#36edff', '#ffbc42', '#b192ff'];
export const build: SceneFactory<{ view: number; weather: number; enter: (i: number) => void }> = ({
  scene,
  texture,
}) => {
  const root = new T.Group(),
    walls = new Blocks(),
    windows = new Blocks();
  const fog = new T.FogExp2('#271948', 0.029);
  scene.fog = fog;
  scene.background = fog.color;
  const moon = new T.DirectionalLight('#d0c3ff', 2.2);
  moon.position.set(4, 10, -5);
  root.add(moon, new T.HemisphereLight('#b2c4ff', '#cf569a', 1.24));
  const billboard = ['the-apartment', 'abyss', 'chroma-glass', 'originkit'];
  const towers: T.Mesh[] = [],
    glows: T.Sprite[] = [];
  const aura = print(96, 96, (p) => {
    const g = p.createRadialGradient(48, 48, 1, 48, 48, 47);
    g.addColorStop(0, '#fff');
    g.addColorStop(0.28, '#ffffff58');
    g.addColorStop(1, '#ffffff00');
    p.fillStyle = g;
    p.fillRect(0, 0, 96, 96);
  });
  function glow(x: number, y: number, z: number, color: string, size: number) {
    const s = new T.Sprite(
      new T.SpriteMaterial({
        map: aura,
        color,
        blending: T.AdditiveBlending,
        transparent: true,
        depthWrite: false,
      }),
    );
    s.position.set(x, y, z);
    s.scale.set(size, size, 1);
    root.add(s);
    glows.push(s);
  }
  const garden = group(root, 2, 4.9, -2);
  const plants = new Blocks();
  for (const n of [-1, 1]) {
    plants.add('#613450', 0.57, 0.23, 2.15, 0.82 * n, 0.18, 0);
    plants.add('#7e8295', 0.59, 0.04, 2.17, 0.82 * n, 0.31, 0);
    for (let i = 0; i < 4; i++) {
      const x = 0.82 * n,
        z = i * 0.51 - 0.74;
      plants.add('#744937', 0.06, 0.48, 0.06, x, 0.58, z);
      ball(garden, i % 2 ? '#42b88e' : '#74bd60', x, 0.87 + rand(i, n) * 0.13, z, 0.23, 0.42, 0.23);
      for (let j = 0; j < 7; j++)
        plants.add(
          j % 2 ? '#cb729b' : '#f7ecdc',
          0.07,
          0.11,
          0.064,
          x + rand(j, i) * 0.4 - 0.2,
          0.38,
          z + rand(i, j) * 0.36 - 0.18,
        );
    }
  }
  for (let j = 0; j < 9; j++) plants.add('#c3ad94', 0.73, 0.03, 0.19, 0, 0.07, j * 0.244 - 1);
  for (const x of [-0.48, 0.48]) {
    for (const z of [-0.8, 0.81]) {
      plants.add('#2e1f54', 0.055, 0.82, 0.055, x, 0.44, z);
      windows.add('#ffde7c', 0.11, 0.16, 0.11, x + 2, 5.77, z - 2);
      glow(x + 2, 5.77, z - 2, '#ffb85a', 0.64);
    }
  }
  plants.build(garden);
  const lantern = new T.PointLight(0xffaf6a, 3.6, 3);
  lantern.position.y = 1.4;
  garden.add(lantern);
  const skyline = new Blocks(),
    districtIds: number[] = [];
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 7; j++) {
      const x = i * 4 - 14,
        z = j * 4 - 14,
        n = i + 8 * j,
        d = (i + 3 * j) % 4,
        neon = signs[d];
      if (j === 4 && i > 1 && i < 7) continue;
      const h = i === 4 && j === 3 ? 4.9 : (z > 0 ? 1.2 : 2) + rand(n, 5) * (z > 0 ? 2.9 : 8);
      const w = 2.23 + rand(n, 14) * 0.56;
      skyline.add(['#312343', '#173151', '#33234f', '#202c47'][n % 4], w, h, 2.52, x, h / 2, z);
      districtIds.push(d);
      walls.add('#5c557a', w + 0.1, 0.1, 2.62, x, h, z);
      walls.add('#4c4b69', 3.25, 0.16, 3.2, x, 0.11, z);
      if (i !== 4 || j !== 3) {
        walls.add('#343549', w * 0.51, 0.45, 1.14, x + 0.2, h + 0.23, z);
        walls.add('#a58eac', 0.043, 1.4, 0.045, x - 0.33, h + 0.76, z);
        windows.add('#ff3355', 0.083, 0.095, 0.084, x - 0.33, h + 1.48, z);
      }
      for (let level = 0.48; level < h - 0.14; level += 0.48) {
        for (let a = 0; a < 5; a++) {
          const color = rand(a + n, level) > 0.62 ? '#ffdda0' : neon;
          if (rand(a + 22, level + n) > 0.44)
            windows.add(color, 0.23, 0.15, 0.028, x + (a - 2) * 0.407, level, z + 1.263);
          if (rand(a + 71, level + n) > 0.52)
            windows.add(color, 0.026, 0.18, 0.28, x + w * 0.5, level, z + (a - 2) * 0.44);
        }
      }
      windows.add(neon, w, 0.052, 0.052, x, h - 0.14, z + 1.285);
      windows.add(neon, 0.044, h - 0.23, 0.056, x + w * 0.5, 0.12 + h * 0.5, z + 1.23);
      if (i > 1 && i < 7 && j >= 2 && j < 5 && (i + j) % 3 !== 0) {
        const y = h - 0.94;
        const panel = mesh(
          new T.PlaneGeometry(1.92, 1.19),
          new T.MeshBasicMaterial({
            map: texture('/previews/' + billboard[d] + '.webp'),
            toneMapped: false,
          }),
          root,
          x,
          y,
          z + 1.29,
        );
        panel.userData.district = d;
        towers.push(panel);
        glow(x + 0.72, h - 0.14, z + 1.38, neon, 2.66);
      }
    }
  for (let i = -15; i <= 15; i++) {
    for (const z of [-8, -4, 0, 4, 8]) windows.add('#c4b468', 0.38, 0.015, 0.044, i, 0.019, z);
    if (i % 3 === 0) walls.add('#505882', 0.26, 1.53, 0.34, i, 0.76, 0.16);
    windows.add('#ff719a', 0.52, 0.016, 0.076, 0, 0.021, i);
  }
  walls.add('#364562', 34, 0.25, 1.12, 0, 1.63, 0.19);
  windows.add('#56c8ec', 34, 0.055, 0.07, 0, 1.69, 0.77);
  walls.add('#161834', 56, 0.17, 52, 0, -0.086, 0);
  // Lower platform and platform strip lights.
  walls.add('#323251', 32, 0.24, 7, 0, -3.52, 0);
  for (let i = -15; i < 16; i += 2) {
    walls.add('#404265', 0.28, 3.3, 0.28, i, -1.78, -1.43);
    windows.add('#ffad3f', 1.88, 0.12, 0.16, i, -0.29, -1.34);
    windows.add('#ffe9aa', 1.6, 0.07, 0.1, i, -0.43, 1.5);
  }
  // Indexing by instance keeps every district pickable in one draw call.
  towers.push(skyline.build(root));
  walls.add('#302553', 32, 3.4, 0.1, 0, -1.7, -2.24);
  walls.add('#494559', 32, 0.3, 2, 0, -3.29, 1.88);
  windows.add('#f4ad33', 32, 0.02, 0.085, 0, -3.13, 1.02);
  for (const side of [-1, 1]) walls.add('#a09ab2', 32, 0.05, 0.07, 0, -3.36, 0.17 + side * 0.27);
  for (let j = -24; j <= 24; j++) {
    walls.add('#98929b', 0.14, 0.04, 1.02, j * 0.64, -3.39, 0.17);
    windows.add('#d9dffd', 0.42, 0.015, 0.07, j * 0.64, -3.128, 1.28);
  }
  const platform = print(768, 144, (p) => {
    p.fillStyle = '#181632';
    p.fillRect(0, 0, 768, 144);
    p.fillStyle = '#ed5081';
    p.fillRect(0, 130, 768, 14);
    p.fillStyle = '#faffd2';
    p.font = 'bold 69px sans-serif';
    p.fillText('04   NIGHT LINE   →', 31, 92);
  });
  const board = new T.MeshBasicMaterial({ map: platform, toneMapped: false });
  for (let j = -2; j <= 2; j++)
    mesh(new T.PlaneGeometry(3.6, 0.68), board, root, 6 * j, -1.02, -1.24);
  walls.build(root);
  windows.build(root, false);
  function makeTrain() {
    const train = group(root),
      body = new Blocks();
    for (let i = -1; i <= 1; i++) {
      const x = 2.3 * i;
      body.add('#f5dfd5', 2.18, 0.67, 0.77, x, 0.37, 0);
      body.add('#c52648', 2.17, 0.09, 0.78, x, 0.16, 0);
      body.add('#343357', 2.19, 0.32, 0.79, x, 0.46, 0);
      body.add('#444966', 2.04, 0.075, 0.64, x, 0.715, 0);
      body.add('#403858', 2.21, 0.09, 0.72, x, 0.04, 0);
      for (let j = -2; j <= 2; j++) {
        if (Math.abs(j) === 1) {
          body.add('#9f9fb6', 0.32, 0.51, 0.805, x + 0.38 * j, 0.345, 0);
          body.add('#312c43', 0.018, 0.51, 0.83, x + 0.38 * j, 0.345, 0);
        }
        body.add('#ffca6b', 0.275, 0.19, 0.81, x + 0.38 * j, 0.46, 0);
      }
    }
    body.build(train, false);
    const head = ball(train, ink('#ffffa8'), 3.4, 0.39, 0.21, 0.1);
    return { train, head };
  }
  const elevated = makeTrain(),
    metro = makeTrain();
  const cars = new T.InstancedMesh(
    new T.BoxGeometry(0.27, 0.23, 0.54),
    new T.MeshStandardMaterial(),
    26,
  );
  const headlights = new T.InstancedMesh(
    new T.BoxGeometry(0.25, 0.084, 0.05),
    ink('#ffdf91'),
    cars.count,
  );
  for (let i = 0; i < cars.count; i++)
    cars.setColorAt(i, new T.Color(i % 3 ? '#9f274a' : '#4187bc'));
  cars.frustumCulled = headlights.frustumCulled = false;
  root.add(cars, headlights);
  const offset = new T.Matrix4();
  const rain = new T.BufferGeometry();
  rain.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      Array.from({ length: 3400 }, (_, i) => {
        const x = rand(i, 6) * 34 - 17,
          y = rand(i, 7) * 24,
          z = rand(i, 8) * 28 - 14;
        return [x, y, z, x - 0.034, y - 0.28, z];
      }).flat(),
      3,
    ),
  );
  const drops = new T.LineSegments(
    rain,
    new T.LineBasicMaterial({
      color: '#b7c4ff',
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
    }),
  );
  root.add(drops);
  let pos = 0;
  const views: Shot[] = [
    { eye: [11, 14.5, 16], at: [-0.6, 2, -0.9], fov: 43 },
    { eye: [0.06, 1, 6.9], at: [0, 2, -4], fov: 65 },
    { eye: [0, 3.36, 3.4], at: [0, 2, 0], fov: 50 },
    { eye: [2.72, 7.65, 1.42], at: [2, 5.23, -2], fov: 39 },
    { eye: [6, -1.94, 2.4], at: [0, -2.67, 0], fov: 51 },
  ];
  return {
    root,
    shot(s, f) {
      const v = views[s.view];
      if (s.view === 2) return { ...v, eye: [pos + 4.5, 3.26, 3.28], at: [pos, 2.08, 0] };
      if (f.aspect < 0.8 && s.view === 3) return { ...v, fov: 66 };
      if (f.aspect < 0.8 && s.view === 0) return { ...v, fov: 55 };
      return v;
    },
    input(e, s) {
      if (e.type === 'tap') {
        const hit = e.ray.intersectObjects(towers)[0];
        if (hit)
          s.enter(
            hit.instanceId === undefined
              ? hit.object.userData.district
              : districtIds[hit.instanceId],
          );
      }
    },
    update(t, s) {
      fog.density = s.weather === 2 ? 0.062 : s.weather === 1 ? 0.016 : 0.026;
      fog.color.set(s.weather === 1 ? '#381843' : '#19143c');
      drops.visible = !s.weather && s.view !== 4;
      drops.position.y = -((t * 8) % 10);
      pos = 10.5 * Math.sin(t * 0.31);
      elevated.train.position.set(pos, 1.77, 0.17);
      elevated.head.position.x = Math.cos(t * 0.31) > 0 ? 3.4 : -3.4;
      metro.train.position.set(-10.5 * Math.sin(t * 0.39), -3.37, 0.17);
      metro.head.position.x = Math.cos(t * 0.39) > 0 ? -3.4 : 3.4;
      for (let i = 0; i < cars.count; i++) {
        const side = i % 2 ? 1 : -1,
          x = ((i % 7) - 3) * 4 + 0.37 * side,
          z = side * (((rand(i, 9) * 30 + t * 2.35) % 30) - 15);
        cars.setMatrixAt(i, offset.makeTranslation(x, 0.14, z));
        headlights.setMatrixAt(i, offset.makeTranslation(x, 0.14, z + side * 0.273));
      }
      cars.instanceMatrix.needsUpdate = headlights.instanceMatrix.needsUpdate = true;
      glows.forEach((s, i) => (s.material.opacity = 0.72 + 0.23 * Math.cos(i + t * 2)));
    },
  };
};
export function City() {
  const [weather, set] = useState(0),
    [view, travel] = useState(0),
    [district, enter] = useState(-1);
  return (
    <main data-testid="city" className={css.night}>
      <SpatialCanvas
        kind="after-hours"
        mode="fixed"
        name="Neon city with clickable galleries, rain and a moving train"
        factory={build}
        settings={{ weather, view, enter }}
      />
      <header>
        <h1>
          After <i>Hours</i>
        </h1>
        <Options items={['Rain', 'Clear', 'Haze']} value={weather} change={set} label="Weather" />
      </header>
      <div className={css.stops}>
        <p>Tap a building or pick a district</p>
        <nav aria-label="Gallery districts">
          {districts.map((d, i) => (
            <button data-testid="city-enter" key={d} onClick={() => enter(i)}>
              <b style={{ background: signs[i] }} />
              {d} ↗
            </button>
          ))}
        </nav>
        <Options
          label="Camera"
          items={['Aerial', 'Street', 'Train', 'Garden', 'Metro']}
          value={view}
          change={travel}
        />
      </div>
      <Dialog
        open={district >= 0}
        onOpenChange={(open) => {
          if (!open) enter(-1);
        }}
        title={districts[district] ?? 'Gallery'}
      >
        <div className={css.list}>
          {demos
            .filter((d) => d.category === districts[district] && d.id !== 'after-hours')
            .map((d) => (
              <Link data-testid="city-project" to={d.path} key={d.id}>
                {d.title} ↗
              </Link>
            ))}
        </div>
      </Dialog>
    </main>
  );
}
