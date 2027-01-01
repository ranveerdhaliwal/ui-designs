import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import * as T from 'three';
import { ArrowUpRight, Sun, Moon, MoveHorizontal } from 'lucide-react';
import { SpatialCanvas } from '../spatial/SpatialCanvas';
import type { SceneFactory } from '../spatial/types';
import { ball, box, Blocks, group, ink, lights, mesh, orbit, rand, tube, type XYZ } from './kit';
import css from './Apartment.module.css';

const rooms = ['Floor plan', 'Living room', 'Kitchen', 'Bedroom'];
const projects = ['luma-objects', 'loom-room', 'paper-worlds'] as const;
const titles = ['Luma Objects', 'Loom Room', 'Paper Worlds'];
type Home = {
  room: number;
  night: boolean;
  walls: boolean;
  drawer: boolean;
  pick: (i: number) => void;
};
// Bake the fixed, uniformly rough pieces per room. Moving parts and maps stay independent.
function furnish(parent: T.Group) {
  const pieces: T.BufferGeometry[] = [];
  for (const obj of [...parent.children]) {
    if (
      !(obj instanceof T.Mesh) ||
      obj instanceof T.InstancedMesh ||
      !(obj.material instanceof T.MeshStandardMaterial) ||
      obj.material.map
    )
      continue;
    const g = obj.geometry.index ? obj.geometry.toNonIndexed() : obj.geometry;
    obj.updateMatrix();
    g.applyMatrix4(obj.matrix);
    const colors = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < colors.length; i += 3) obj.material.color.toArray(colors, i);
    g.setAttribute('color', new T.BufferAttribute(colors, 3));
    pieces.push(g);
    parent.remove(obj);
    obj.geometry.dispose();
    obj.material.dispose();
  }
  if (!pieces.length) return;
  const furniture = mesh(
    mergeGeometries(pieces),
    new T.MeshStandardMaterial({ vertexColors: true }),
    parent,
  );
  furniture.castShadow = furniture.receiveShadow = true;
}
const build: SceneFactory<Home> = ({ texture }) => {
  const root = new T.Group(),
    walls = group(root),
    living = group(root),
    kitchen = group(root),
    bed = group(root);
  const cream = '#f3e7d3',
    oak = '#a76540',
    deep = '#412b21',
    sage = '#69735c',
    rust = '#bf4d23';
  const { sun, fill } = lights(root, true, [4, 7, 2]);
  const planks = new Blocks();
  box(root, cream, 8.32, 0.36, 6.32, 0, -0.225, 0, 0.06);
  for (let i = 0; i < 25; i++)
    for (let j = 0; j < 5; j++) {
      const start = Math.max(-4, j * 2 - 4 - (i % 2)),
        end = Math.min(4, j * 2 - 2 - (i % 2));
      if (end > start)
        planks.add(
          ['#b77850', '#cd9060', '#c78b60', '#d19a6a'][Math.floor(rand(i, j) * 4)],
          end - start - 0.012,
          0.05,
          0.231,
          (end + start) / 2,
          -0.025,
          i * 0.24 - 2.88,
        );
    }
  planks.build(root);
  box(walls, cream, 8.3, 3.24, 0.19, 0, 1.6, -3.08);
  for (const z of [-2.56, 2.56]) box(walls, cream, 0.19, 3.24, 1.04, -4.06, 1.6, z);
  for (const y of [0.4, 2.99]) box(walls, cream, 0.19, y < 1 ? 0.8 : 0.46, 4.1, -4.06, y, 0);
  const windowLight = ink('#fff8db');
  box(walls, windowLight, 0.02, 2, 4.07, -4.13, 1.8, 0).castShadow = false;
  for (let i = -2; i <= 2; i++) box(walls, oak, 0.12, 2, 0.055, -4, 1.8, i);
  box(walls, oak, 0.38, 0.07, 4.22, -3.91, 0.8, 0);
  const drapes = group(walls, -3.8, 2.98, 0);
  for (let i = 0; i < 12; i++)
    tube(
      drapes,
      '#fcf7ed',
      0.11,
      2.72,
      0.05 * Math.sin(i * 3),
      -1.36,
      (i < 6 ? -2.3 : 1.53) + (i % 6) * 0.15,
      0.085,
    );
  box(walls, cream, 0.18, 3.2, 3.85, 1.03, 1.6, -1.115);
  box(walls, oak, 0.21, 0.05, 3.89, 1.03, 3.2, -1.115);
  // Lounge, woven rug, low shelving and reading light.
  const woven = new Blocks();
  box(living, '#dfc593', 3.61, 0.035, 2.82, -1.46, 0.025, 1.24);
  for (let i = 0; i < 36; i++)
    for (let j = 0; j < 14; j++) {
      const k = Math.abs(i - 17.5) + Math.abs(j - 6.5) * 2;
      woven.add(
        k % 9 < 2 ? rust : k % 9 < 4 ? deep : '#efdfbf',
        0.095,
        0.01,
        0.196,
        -3.21 + i * 0.1,
        0.05,
        -0.06 + j * 0.2,
      );
    }
  woven.build(living);
  box(living, sage, 0.98, 0.47, 3.1, -3.06, 0.33, 1.06, 0.12);
  box(living, sage, 0.28, 1, 3.08, -3.48, 0.66, 1.06, 0.13);
  for (let i = 0; i < 3; i++) {
    box(living, '#a1a882', 0.84, 0.23, 0.92, -2.9, 0.63, 0.1 + i * 0.96, 0.1);
    box(
      living,
      i === 1 ? rust : cream,
      0.25,
      0.53,
      0.55,
      -3.12,
      0.94,
      0.05 + i * 0.97,
      0.1,
    ).rotation.z = 0.28;
  }
  for (const z of [-0.44, 2.59]) box(living, sage, 1.14, 0.69, 0.21, -3.05, 0.54, z, 0.09);
  tube(living, deep, 0.44, 0.48, -1.4, 0.26, 1.39, 0.32);
  tube(living, oak, 0.76, 0.1, -1.4, 0.54, 1.39);
  box(living, cream, 0.46, 0.055, 0.58, -1.2, 0.62, 1.37).rotation.y = 0.24;
  tube(living, rust, 0.11, 0.2, -1.7, 0.69, 1.41, 0.09);
  const books = new Blocks();
  for (let i = 0; i < 3; i++) {
    books.add(oak, 0.49, 0.06, 2.2, 0.53, i * 0.48 + 0.1, 1.64);
    for (let j = 0; j < 2 && i < 2; j++)
      for (let k = 0; k < 9; k++) {
        const h = 0.23 + rand(k, j + i) * 0.17;
        books.add(
          [rust, sage, cream, deep][(i + j + k) % 4],
          0.33,
          h,
          0.097,
          0.52,
          0.13 + i * 0.48 + h / 2,
          0.66 + j + k * 0.105,
        );
      }
  }
  for (const z of [0.56, 1.64, 2.72]) books.add(oak, 0.5, 1, 0.055, 0.53, 0.56, z);
  books.build(living);
  // Tile backsplash, cabinetry, taps and breakfast table.
  const tiles = new Blocks();
  for (let i = 0; i < 19; i++)
    for (let j = 0; j < 6; j++)
      tiles.add(
        (i + j) % 5 ? '#9aa891' : '#7a9182',
        0.234,
        0.231,
        0.04,
        -3.7 + i * 0.24,
        1.11 + j * 0.24,
        -2.96,
      );
  tiles.build(kitchen);
  for (let i = 0; i < 6; i++) {
    const x = -3.44 + i * 0.744;
    box(kitchen, sage, 0.72, 0.95, 0.8, x, 0.48, -2.55);
    box(kitchen, deep, 0.27, 0.036, 0.055, x, 0.82, -2.13);
    if (i < 3) box(kitchen, oak, 0.725, 0.74, 0.42, x, 2.59, -2.74);
  }
  box(kitchen, cream, 4.56, 0.1, 0.96, -1.6, 1, -2.49);
  box(kitchen, deep, 1, 0.03, 0.57, -2.6, 1.06, -2.54);
  for (const x of [-2.85, -2.4]) tube(kitchen, '#696562', 0.18, 0.02, x, 1.09, -2.54);
  tube(kitchen, deep, 0.32, 0.04, -0.41, 1.05, -2.54);
  tube(kitchen, deep, 0.031, 0.52, -0.42, 1.3, -2.86);
  box(kitchen, deep, 0.06, 0.06, 0.32, -0.42, 1.55, -2.73);
  box(kitchen, oak, 2.34, 0.1, 0.88, -1.38, 0.96, -0.9, 0.04);
  for (const x of [-2.34, -0.42]) box(kitchen, oak, 0.11, 0.92, 0.77, x, 0.47, -0.9);
  for (const x of [-1.93, -0.92]) {
    tube(kitchen, deep, 0.16, 0.59, x, 0.3, -0.24, 0.09);
    tube(kitchen, rust, 0.29, 0.09, x, 0.62, -0.24);
  }
  const bulbs: T.PointLight[] = [];
  function glow(g: T.Group, x: number, y: number, z: number) {
    const b = new T.PointLight(0xffab51, 1, 4, 1.6);
    b.position.set(x, y, z);
    g.add(b);
    bulbs.push(b);
  }
  tube(kitchen, deep, 0.014, 1.02, -1.4, 2.8, -0.9);
  tube(kitchen, rust, 0.45, 0.34, -1.4, 2.25, -0.9, 0.08);
  ball(kitchen, windowLight, -1.4, 2.06, -0.9, 0.13);
  glow(kitchen, -1.4, 1.89, -0.9);
  // Bed, walnut nightstand and framed gallery prints.
  box(bed, '#c59f70', 2.79, 0.035, 4, 2.6, 0.025, -0.63);
  box(bed, deep, 2.18, 0.38, 3.25, 2.75, 0.28, -0.95, 0.06);
  box(bed, oak, 2.24, 1.41, 0.14, 2.75, 0.73, -2.69, 0.05);
  box(bed, cream, 2.17, 0.27, 3.15, 2.75, 0.58, -0.95, 0.12);
  box(bed, '#e7d6b6', 2.29, 0.36, 2.25, 2.75, 0.787, -0.4, 0.14);
  for (const x of [2.21, 3.26]) box(bed, '#fff5dc', 0.95, 0.32, 0.65, x, 0.85, -2.08, 0.15);
  box(bed, rust, 2.33, 0.12, 0.74, 2.75, 0.974, 0.24, 0.055);
  for (let i = 0; i < 5; i++) box(bed, cream, 2.32, 0.01, 0.024, 2.75, 1.036, 0.06 + 0.09 * i);
  const drawers = [living, kitchen, bed].map((g, i) => {
    const [x, z] = [
      [-3.19, -0.96],
      [0.48, -1.56],
      [2.79, 2.1],
    ][i];
    const chest = group(g, x, 0, z);
    box(chest, oak, i === 2 ? 1.85 : 0.75, 0.74, 0.61, 0, 0.38, 0, 0.03);
    const drawer = group(chest, 0, 0.48, 0.3);
    box(drawer, deep, 0.62, 0.32, 0.44, 0, 0, -0.18);
    ball(drawer, '#e4b55a', 0, 0, 0.07, 0.06);
    const art = new T.MeshBasicMaterial({
      map: texture('/previews/' + projects[i] + '.webp'),
      toneMapped: false,
    });
    mesh(new T.PlaneGeometry(0.52, 0.31), art, drawer, 0, 0.17, -0.18).rotation.x = -Math.PI / 2;
    if (i === 1) return drawer;
    tube(chest, deep, 0.035, 0.67, 0, 1.07, 0);
    tube(chest, windowLight, 0.31, 0.37, 0, 1.45, 0, 0.16);
    glow(chest, 0, 1.22, 0.06);
    return drawer;
  });
  box(walls, deep, 1.77, 1.14, 0.07, 2.61, 2.15, -2.92);
  mesh(
    new T.PlaneGeometry(1.63, 1),
    new T.MeshStandardMaterial({ map: texture('/previews/paper-worlds.webp') }),
    walls,
    2.61,
    2.15,
    -2.875,
  );
  for (const [g, x, y, z] of [
    [bed, 1.53, 0, 2.17],
    [living, 0.52, 1.1, 1.1],
    [kitchen, -3.27, 1.04, -2.34],
  ] as const) {
    tube(g, rust, 0.16, 0.42, x, y + 0.21, z, 0.24);
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4;
      const leaf = ball(
        g,
        i % 2 ? '#385736' : '#678342',
        x + 0.19 * Math.sin(a),
        y + 0.72 + rand(i, 2) * 0.32,
        z + 0.19 * Math.cos(a),
        0.09,
        0.41,
        0.13,
      );
      leaf.rotation.order = 'YXZ';
      leaf.rotation.y = a;
      leaf.rotation.x = 0.64;
    }
  }
  const groups = [living, kitchen, bed];
  [walls, drapes, ...groups].forEach(furnish);
  groups.forEach((g, i) => g.traverse((o) => (o.userData.room = i + 1)));
  drawers.forEach((d) => d.traverse((o) => (o.userData.handle = true)));
  const targets: XYZ[] = [
    [0, 0.93, 0],
    [-1.62, 0.62, 1.13],
    [-1.43, 1.27, -1.81],
    [2.68, 0.86, -0.22],
  ];
  return {
    root,
    shot(s, f) {
      return orbit(
        f,
        targets[s.room],
        s.room === 3 ? 10.8 : s.room ? 9.4 : 19.4,
        [0.62, 0.48, 0.12, 0.31][s.room],
        s.room ? 0.49 : 0.65,
        1.14,
        30,
      );
    },
    input(e, s) {
      if (e.type === 'tap') {
        const hit = e.ray.intersectObjects(groups)[0]?.object;
        if (hit)
          s.pick(hit.userData.handle && s.room === hit.userData.room ? -1 : hit.userData.room);
      }
    },
    update(t, s, f) {
      drapes.rotation.z = 0.019 * Math.sin(t * 1.4);
      sun.intensity = s.night ? 0.23 : 2.85;
      fill.intensity = s.night ? 0.38 : 1.46;
      fill.color.set(s.night ? '#829ae9' : '#fff3de');
      bulbs.forEach((b) => (b.intensity = s.night ? 3.5 : 0.32));
      windowLight.color.set(s.night ? '#ffe3a1' : '#fff8df');
      walls.visible = s.walls;
      drawers.forEach((d, i) => {
        const z = s.drawer && s.room === i + 1 ? 0.73 : 0.3;
        d.position.z = f.still ? z : T.MathUtils.damp(d.position.z, z, 9, f.delta);
      });
    },
  };
};
export function Apartment() {
  const [room, setRoom] = useState(0),
    [night, light] = useState(false),
    [walls, show] = useState(true),
    [drawer, open] = useState(false);
  function pick(i: number) {
    if (i === -1) open(!drawer);
    else {
      setRoom(i);
      open(false);
    }
  }
  return (
    <main data-testid="apartment" className={css.home} data-night={night}>
      <header>
        <b>Maison 04</b>
        <button data-testid="apartment-light" aria-pressed={night} onClick={() => light(!night)}>
          {night ? <Moon size={17} /> : <Sun size={17} />}
          {night ? 'Night' : 'Daylight'}
        </button>
      </header>
      <section>
        <div className={css.copy}>
          <small>INTERIORS / 01—03</small>
          <h1>
            The
            <br />
            <i>Apartment</i>
          </h1>
          <nav aria-label="Rooms">
            {rooms.map((r, i) => (
              <button
                data-testid="apartment-pick"
                key={r}
                aria-pressed={room === i}
                onClick={() => pick(i)}
              >
                <small>0{i}</small>
                {r}
              </button>
            ))}
          </nav>
          {room > 0 && (
            <div className={css.actions}>
              <button
                data-testid="apartment-open"
                onClick={() => open(!drawer)}
                aria-expanded={drawer}
              >
                {drawer ? 'Close' : 'Open'} project drawer
              </button>
              {drawer && (
                <Link data-testid="apartment-project" to={'/' + projects[room - 1]}>
                  {titles[room - 1]} <ArrowUpRight size={16} />
                </Link>
              )}
            </div>
          )}
        </div>
        <div className={css.stage}>
          <SpatialCanvas
            factory={build}
            settings={{ room, night, walls, drawer, pick }}
            kind="the-apartment"
            name="Three-room apartment with terracotta lamps and oak floors"
            mode="orbit"
          />
        </div>
      </section>
      <footer>
        <span>
          <MoveHorizontal size={18} /> Drag to turn · Tap a room to enter
        </span>
        <button data-testid="apartment-show" aria-pressed={walls} onClick={() => show(!walls)}>
          {walls ? 'Remove' : 'Restore'} walls
        </button>
      </footer>
    </main>
  );
}
