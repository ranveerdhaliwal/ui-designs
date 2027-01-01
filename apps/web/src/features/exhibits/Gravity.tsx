import RAPIER from '@dimforge/rapier3d-compat';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import * as T from 'three';
import { SpatialCanvas } from '../spatial/SpatialCanvas';
import type { SceneFactory } from '../spatial/types';
import { group, mesh, lights, box, rand } from './kit';
import { Options, Dial } from './Controls';
import css from './Gravity.module.css';

let ready: Promise<void> | undefined;
export function prepare() {
  return (ready ??= RAPIER.init());
}
const parcels = ['botlab', 'chroma-glass', 'paper-worlds'] as const;
const names = ['Botlab', 'Chroma Glass', 'Paper Worlds'];
const glyphs = [
  '',
  'M0 0H53L77 19V45L59 59L80 88H50L32 62H25V88H0Z M25 20V42H48L53 37V26L47 20Z',
  'M0 88L29 0H58L87 88H59L55 71H31L26 88Z M36 51H50L43 24Z',
  'M0 0H27L44 55L60 0H87L58 88H29Z',
  'M0 0H29V88H0Z',
  'M0 0H78V24H52V88H26V24H0Z',
  'M0 0H30L43 28L58 0H87L56 53V88H30V53Z',
];
function letter(index: number) {
  const shape = new T.Shape();
  // The outlines are drawn in a common 88-unit cap height.
  if (index === 0) {
    shape.moveTo(85, 28);
    shape.lineTo(60, 28);
    shape.bezierCurveTo(46, 11, 23, 22, 23, 44);
    shape.bezierCurveTo(23, 70, 54, 74, 62, 57);
    shape.lineTo(43, 57);
    shape.lineTo(43, 39);
    shape.lineTo(87, 39);
    shape.bezierCurveTo(92, 100, 1, 107, 0, 44);
    shape.bezierCurveTo(-1, -10, 74, -17, 85, 28);
  } else {
    let path: T.Path = shape,
      x = 0,
      y = 0;
    for (const m of glyphs[index].matchAll(/([MLVHZ])(\d+)?(?: (\d+))?/g)) {
      const cmd = m[1];
      if (cmd === 'Z') {
        path.closePath();
        path = new T.Path();
        continue;
      }
      if (cmd !== 'V') x = Number(m[2]);
      if (cmd !== 'H') y = Number(cmd === 'V' ? m[2] : m[3]);
      if (cmd === 'M') {
        if (path !== shape) shape.holes.push(path);
        path.moveTo(x, y);
      } else path.lineTo(x, y);
    }
  }
  const g = new T.ExtrudeGeometry(shape, {
    depth: 23,
    bevelThickness: 2,
    bevelSize: 1.3,
    bevelSegments: 3,
  });
  g.center();
  g.scale(0.022, 0.022, 0.022);
  g.rotateX(Math.PI);
  return g;
}
type Settings = {
  power: number;
  direction: number;
  reset: number;
  kick: number;
  select: (i: number) => void;
};
const build: SceneFactory<Settings> = ({ texture, onDispose, scene }) => {
  const root = new T.Group();
  scene.background = new T.Color('#e3dece');
  const world = new RAPIER.World({ x: 0, y: 0, z: 0 });
  onDispose(() => world.free());
  lights(root, true, [-3, 6, 8]);
  const wall = new T.MeshStandardMaterial({ color: '#fff7dd' });
  mesh(new T.PlaneGeometry(26, 22), wall, root, 0, 0, -0.65).receiveShadow = true;
  const props = Array.from({ length: 10 }, (_, i) => {
    const g = group(root);
    let width = 2.32,
      height = 1.64;
    if (i < 7) {
      const geo = letter(i);
      geo.computeBoundingBox();
      const size = geo.boundingBox!.getSize(new T.Vector3());
      width = size.x;
      height = size.y;
      const m = mesh(
        geo,
        new T.MeshStandardMaterial({
          color: ['#ff3c08', '#2f41ef', '#ffae00', '#14171c', '#ff471a', '#3748f0', '#ffaf05'][i],
          roughness: 0.32,
        }),
        g,
      );
      m.castShadow = m.receiveShadow = true;
    } else {
      box(g, '#b17e4c', width, height, 0.64, 0, 0, 0, 0.075);
      box(g, '#edd7b7', width - 0.11, height - 0.11, 0.03, 0, 0, 0.32);
      mesh(
        new T.PlaneGeometry(width - 0.24, height - 0.24),
        new T.MeshBasicMaterial({
          map: texture('/previews/' + parcels[i - 7] + '.webp'),
          toneMapped: false,
        }),
        g,
        0,
        0,
        0.34,
      );
      box(g, '#f2be37', 0.53, 0.19, 0.025, 0, 0.72, 0.365);
    }
    const body = world.createRigidBody(
      RAPIER.RigidBodyDesc.dynamic()
        .setLinearDamping(0.19)
        .setAngularDamping(0.28)
        .setCcdEnabled(true),
    );
    body.setEnabledRotations(false, false, true, true);
    body.setEnabledTranslations(true, true, false, true);
    world.createCollider(
      RAPIER.ColliderDesc.cuboid(width / 2, height / 2, 0.31)
        .setRestitution(0.58)
        .setFriction(0.64),
      body,
    );
    g.traverse((o) => (o.userData.index = i));
    return { body, g };
  });
  const boundary = Array.from({ length: 4 }, () =>
    world.createCollider(RAPIER.ColliderDesc.cuboid(18, 0.5, 1)),
  );
  const mouse = new T.Vector3(),
    plane = new T.Plane(new T.Vector3(0, 0, 1), 0);
  let held = -1,
    tapped = -1,
    aspect = 0,
    reset = -1,
    kick = 0,
    acc = 0,
    extent = 0,
    high = 0,
    direction = -1,
    power = -1;
  function arrange() {
    const wide = aspect >= 1.5;
    props.forEach(({ body }, i) => {
      const x = wide
        ? i < 7
          ? (i - 3) * 2.21
          : (i - 8) * 3.8
        : i === 9
          ? 0
          : ((i % 3) - 1) * 2.65;
      const y = wide ? (i < 7 ? 1.04 : -1.53) : 3.75 - Math.floor(i / 3) * 2.52;
      const a = (rand(i, 19) - 0.5) * 0.36;
      body.setTranslation({ x, y, z: 0 }, true);
      body.setRotation({ x: 0, y: 0, z: Math.sin(a / 2), w: Math.cos(a / 2) }, true);
      body.setLinvel({ x: 0, y: 0, z: 0 }, true);
      body.setAngvel({ x: 0, y: 0, z: 0 }, true);
    });
    boundary.forEach((b, i) => {
      const sign = i % 2 === 0 ? -1 : 1;
      b.setTranslation({
        x: i < 2 ? 0 : sign * (extent + 0.5),
        y: i < 2 ? sign * (high + 0.5) : 0,
        z: 0,
      });
      b.setRotation({ x: 0, y: 0, z: i < 2 ? 0 : Math.SQRT1_2, w: i < 2 ? 1 : Math.SQRT1_2 });
    });
  }
  return {
    root,
    shot(_, f) {
      const h = f.aspect >= 1.5 ? Math.max(3.54, 8.54 / f.aspect) : Math.max(5.42, 4.21 / f.aspect);
      return { eye: [0, 0, h / Math.tan(Math.PI / 12)], at: [0, 0, 0], fov: 30, immediate: true };
    },
    input(e, s) {
      e.ray.ray.intersectPlane(plane, mouse);
      if (e.type === 'down') {
        held = tapped =
          e.ray.intersectObjects(props.map((p) => p.g))[0]?.object.userData.index ?? -1;
      }
      if (e.type === 'tap' && tapped >= 7) s.select(tapped - 7);
      if (e.type === 'up' || e.type === 'cancel') held = -1;
    },
    update(_, s, f) {
      let manual = 0;
      if (aspect !== f.aspect || reset !== s.reset) {
        aspect = f.aspect;
        reset = s.reset;
        high = aspect >= 1.5 ? Math.max(3.54, 8.54 / aspect) : Math.max(5.42, 4.21 / aspect);
        extent = high * aspect;
        high -= 0.2;
        extent -= 0.2;
        arrange();
      }
      if (power !== s.power || direction !== s.direction) {
        if (direction !== -1) manual = 36;
        power = s.power;
        direction = s.direction;
        world.gravity = {
          x: [0, -1, 0, 1, 0][direction] * power,
          y: [-1, 0, 1, 0, 0][direction] * power,
          z: 0,
        };
        props.forEach(({ body }) => body.wakeUp());
      }
      if (kick !== s.kick) {
        kick = s.kick;
        manual = 17;
        props.forEach(({ body }, i) => {
          body.setLinvel({ x: 18 * rand(i, kick) - 9, y: 18 * rand(i, kick + 20) - 9, z: 0 }, true);
          body.setAngvel({ x: 0, y: 0, z: 5 * rand(i, 61) - 2.5 }, true);
        });
      }
      if (held >= 0) {
        const b = props[held].body,
          pos = b.translation();
        const x = T.MathUtils.clamp(mouse.x, 1.32 - extent, extent - 1.32),
          y = T.MathUtils.clamp(mouse.y, 1.32 - high, high - 1.32);
        if (f.still) b.setTranslation({ x, y, z: 0 }, true);
        else b.setLinvel({ x: (x - pos.x) * 13, y: (y - pos.y) * 13, z: 0 }, true);
      }
      acc += f.delta + (f.still ? manual / 60 : 0);
      while (acc >= 1 / 60) {
        world.step();
        acc -= 1 / 60;
      }
      props.forEach(({ g, body }) => {
        g.position.copy(body.translation());
        g.quaternion.copy(body.rotation());
      });
    },
  };
};
export function Gravity() {
  const [direction, set] = useState(0),
    [power, dial] = useState(12),
    [reset, resetScene] = useState(0),
    [kick, launch] = useState(0),
    [project, select] = useState(0);
  return (
    <main data-testid="gravity" className={css.page}>
      <header>
        <h1>Gravity Dept.</h1>
        <span>Drag the type. Toss a parcel.</span>
        <button data-testid="gravity-launch" onClick={() => launch(kick + 1)}>
          Launch ↗
        </button>
        <button data-testid="gravity-reset-scene" onClick={() => resetScene(reset + 1)}>
          Reset
        </button>
      </header>
      <div className={css.stage}>
        <SpatialCanvas
          settings={{ direction, power, reset, kick, select }}
          name="Seven dynamic letters and three draggable project parcels"
          kind="gravity-department"
          mode="fixed"
          factory={build}
        />
      </div>
      <footer>
        <Options
          items={['Down', 'Left', 'Up', 'Right', 'Zero G']}
          label="Gravity direction"
          value={direction}
          change={set}
        />
        <Dial label="Gravity" unit=" m/s²" max={30} value={power} change={dial} />
        <div>
          <select
            data-testid="gravity-project-parcel"
            aria-label="Project parcel"
            value={project}
            onChange={(e) => select(+e.target.value)}
          >
            {names.map((n, i) => (
              <option key={n} value={i}>
                {n}
              </option>
            ))}
          </select>
          <Link data-testid="gravity-project" to={'/' + parcels[project]}>
            Visit ↗
          </Link>
        </div>
      </footer>
    </main>
  );
}
