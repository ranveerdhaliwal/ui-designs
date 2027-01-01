import { useState } from 'react';
import * as T from 'three';
import { SpatialCanvas } from '../spatial/SpatialCanvas';
import type { SceneFactory } from '../spatial/types';
import { ball, group, mesh, orbit, rand, lights, ink } from './kit';
import { Dial, Options } from './Controls';
import css from './Strata.module.css';

const beds = [
  '#424039',
  '#9d4326',
  '#713020',
  '#4c3530',
  '#cd7540',
  '#f3b759',
  '#ac5530',
  '#e5b569',
  '#855433',
  '#413923',
  '#7f9b49',
];
const river = (z: number) => 0.59 * Math.sin(z * 1.59) - 0.26;
function relief(x: number, z: number, age: number) {
  const d = Math.abs(x - river(z));
  const ridges = Math.max(
    0,
    2.54 - Math.hypot(x + 1.64, z + 1.49) * 1.47,
    1.83 - Math.hypot(x - 1.7, z + 1) * 1.28,
  );
  return (
    1.25 +
    Math.min(1, Math.max(0, (d - 0.21) * 3.6)) *
      (0.24 +
        (0.1 * Math.sin(x * 8 + z * 5) + 0.09 * Math.cos(z * 4 - x * 2) + ridges) *
          (1 - 0.0085 * age))
  );
}
const build: SceneFactory<{
  cut: number;
  age: number;
  focus: number;
  move: (n: number) => void;
}> = ({ scene }) => {
  const root = new T.Group();
  scene.background = new T.Color('#d9e3df');
  const { sun } = lights(root, true, [4, 8, 6]);
  sun.shadow.camera.far = 26;
  const material = new T.MeshStandardMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    flatShading: true,
  });
  const skin = mesh(new T.BufferGeometry(), material, root);
  skin.receiveShadow = skin.castShadow = true;
  const slice = group(root);
  const water = ink('#55cbdb'),
    lava = ink('#ff8527');
  ball(slice, '#251e23', -1.34, -0.14, 0.01, 1.01, 0.43, 0.05);
  ball(slice, water, -1.36, -0.32, 0.029, 0.89, 0.22, 0.048);
  for (let i = 0; i < 9; i++)
    ball(
      slice,
      lava,
      -2.34 + i * 0.585,
      -1.61 + 0.12 * Math.sin(i),
      0,
      0.64,
      0.11 + rand(i, 2) * 0.21,
      0.055,
    );
  for (let i = 0; i < 7; i++) {
    const rock = mesh(
      new T.OctahedronGeometry(0.126),
      new T.MeshStandardMaterial({ color: '#93cfe0', flatShading: true }),
      slice,
      -0.2 + i * 0.14,
      -0.95 + 0.12 * Math.cos(i),
      0.085,
    );
    rock.scale.y = 1 + rand(i, 5);
    rock.rotation.z = rand(i, 4) - 0.5;
  }
  const spiral = new T.CatmullRomCurve3(
    Array.from(
      { length: 67 },
      (_, i) =>
        new T.Vector3(
          1.69 + i * 0.006 * Math.sin(i * 0.32),
          0.28 + i * 0.006 * Math.cos(i * 0.32),
          0.045,
        ),
    ),
  );
  mesh(
    new T.TubeGeometry(spiral, 90, 0.039, 6, false),
    new T.MeshStandardMaterial({ color: '#fee4a3' }),
    slice,
  );
  const fir = new T.InstancedMesh(
    new T.ConeGeometry(1, 1, 7),
    new T.MeshStandardMaterial({ flatShading: true }),
    420,
  );
  root.add(fir);
  fir.castShadow = fir.receiveShadow = true;
  const dummy = new T.Object3D();
  let last = '';
  function terrain(cut: number, age: number) {
    const vertices: number[] = [],
      colors: number[] = [],
      indices: number[] = [];
    function vertex(x: number, y: number, z: number, c: string) {
      vertices.push(x, y, z);
      const color = new T.Color(c).multiplyScalar(0.85 + 0.23 * rand(vertices.length, 5));
      colors.push(color.r, color.g, color.b);
    }
    function grid(cols: number, rows: number, point: (i: number, j: number) => void) {
      const offset = vertices.length / 3;
      for (let j = 0; j <= rows; j++)
        for (let i = 0; i <= cols; i++) {
          point(i, j);
          if (i && j) {
            const n = offset + j * (cols + 1) + i;
            indices.push(n - cols - 2, n - 1, n, n - cols - 2, n, n - cols - 1);
          }
        }
    }
    grid(66, 54, (i, j) => {
      const x = i / 11 - 3,
        z = -3 + ((cut + 3) * j) / 54,
        y = relief(x, z, age);
      vertex(
        x,
        y,
        z,
        Math.abs(x - river(z)) < 0.24
          ? '#2496b8'
          : y > 3.05
            ? '#fffcef'
            : y > 2.36
              ? '#8d8070'
              : y > 1.7
                ? '#80973b'
                : '#a8b955',
      );
    });
    // Each band has distinct faces so its boundary stays sharp across the section.
    for (let k = 0; k < beds.length; k++)
      for (let edge = 0; edge < 4; edge++)
        grid(66, 1, (i, j) => {
          const t = i / 66;
          const x = edge < 2 ? 6 * t - 3 : edge === 2 ? -3 : 3,
            z = edge < 2 ? (edge === 0 ? cut : -3) : t * (cut + 3) - 3;
          const level = k + j;
          const ripple =
            0.17 * Math.sin(x * 1.84 + z + 0.23 * level) + 0.076 * Math.cos(3 * z - 3.7 * x);
          const y =
            level === 11
              ? relief(x, z, age)
              : level === 10
                ? relief(x, z, age) - 0.135
                : level === 0
                  ? -2.25
                  : -2.25 + 0.339 * level + ripple;
          vertex(x, y, z, beds[k]);
        });
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    g.setIndex(indices);
    g.computeVertexNormals();
    skin.geometry.dispose();
    skin.geometry = g;
    let n = 0;
    for (let i = 0; i < 210; i++) {
      const x = rand(i, 5) * 5.86 - 2.93,
        z = rand(i, 6) * 5.86 - 2.93,
        y = relief(x, z, age);
      if (z > cut - 0.12 || Math.abs(x - river(z)) < 0.42 || y > 2.49) continue;
      const h = 0.32 + rand(i, 8) * 0.56;
      for (let j = 0; j < 2; j++) {
        dummy.position.set(x, y + h * (0.24 + 0.26 * j), z);
        dummy.scale.set(0.22 * h, h * 0.82, 0.22 * h);
        dummy.updateMatrix();
        fir.setMatrixAt(n, dummy.matrix);
        fir.setColorAt(n++, new T.Color(i % 3 === 0 ? '#336042' : j ? '#44662d' : '#183c30'));
      }
    }
    fir.count = n;
    fir.instanceMatrix.needsUpdate = true;
    if (fir.instanceColor) fir.instanceColor.needsUpdate = true;
    fir.computeBoundingSphere();
  }
  return {
    root,
    animated: false,
    shot(s, f) {
      return s.focus
        ? orbit(f, [0, -0.04, s.cut * 0.04 - 1.1], 10.2, 0.035, 0.12, 1.27)
        : orbit(f, [0, 0.44, -0.44], 17.8, 0.62, 0.46, 1.08);
    },
    input(e, s) {
      if (e.dragging) s.move(Math.round(T.MathUtils.clamp(50 - e.x * 50, 0, 100)));
    },
    update(_, s) {
      const key = s.cut + '/' + s.age;
      if (last === key) return;
      last = key;
      slice.position.z = s.cut * 0.04 - 1.1;
      terrain(slice.position.z, s.age);
      slice.children[0].scale.x = 0.7 + rand(Math.floor(s.cut / 10), 7) * 0.43;
      slice.children[1].scale.x = slice.children[0].scale.x * 0.84;
    },
  };
};
export function Strata() {
  const [cut, move] = useState(83),
    [age, erode] = useState(14),
    [focus, inspect] = useState(0);
  return (
    <main data-testid="strata" className={css.page}>
      <header>
        <strong>Field Atlas</strong>
        <span>PLATE 08 / EARTH</span>
      </header>
      <section>
        <h1>Strata</h1>
        <p>Drag through the valley to uncover a fossil, a flooded cave and a seam of crystal.</p>
        <Options items={['Landscape', 'Section']} value={focus} change={inspect} label="Camera" />
        <Dial label="Slice position" value={cut} change={move} unit="%" />
        <Dial label="Erosion" value={age} change={erode} unit="%" />
      </section>
      <div className={css.stage}>
        <SpatialCanvas
          settings={{ cut, age, focus, move }}
          mode="fixed"
          name="Mountain section with forest, river and buried strata"
          kind="strata"
          factory={build}
        />
      </div>
      <footer>
        {['Forest', 'Sandstone', 'Aquifer', 'Magma'].map((s, i) => (
          <span key={s}>
            <i style={{ background: ['#365639', '#b64e28', '#219dbb', '#ff8527'][i] }} />
            {s}
          </span>
        ))}
      </footer>
    </main>
  );
}
