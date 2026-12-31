import * as T from 'three';
import { useState } from 'react';
import { SpatialCanvas } from '../spatial/SpatialCanvas';
import type { SceneFactory } from '../spatial/types';
import { studioEnvironment } from '../spatial/sceneHelpers';
import { Dial, Options } from './Controls';
import { mesh, rand, orbit } from './kit';
import css from './Shadowplay.module.css';

function stencil(index: number, text: string) {
  const c = document.createElement('canvas');
  c.width = 112;
  c.height = 88;
  const p = c.getContext('2d')!;
  if (index === 2) {
    p.font = '900 57px sans-serif';
    p.textAlign = 'center';
    p.textBaseline = 'middle';
    p.fillText(text.trim() || 'HI', 56, 47, 106);
  } else if (index === 1) {
    p.fill(
      new Path2D(
        'M 3 42 Q 22 31 44 37 Q 17 28 12 6 Q 48 11 64 34 Q 77 31 81 37 L 111 34 L 84 41 Q 77 50 63 52 Q 52 73 25 84 Q 23 68 44 49 Q 18 51 3 42',
      ),
    );
  } else {
    for (const sign of [1, -1]) {
      p.setTransform(sign, 0, 0, 1, 56, 0);
      p.fill(
        new Path2D(
          'M 0 44 C 10 15 54 -5 52 12 Q 51 44 26 46 C 57 52 23 88 13 80 L 10 87 L 9 73 Q 5 63 0 55 Z M -2 22 L 2 22 L 3 59 L 0 74 L -2 56Z',
        ),
      );
      p.lineWidth = 1.5;
      p.stroke(new Path2D('M 1 31 Q 1 14 13 10'));
    }
  }
  const data = p.getImageData(0, 0, c.width, c.height).data,
    points = [];
  for (let y = 0; y < 88; y += 2)
    for (let x = 0; x < 112; x += 2)
      if (data[(112 * y + x) * 4 + 3] > 64) points.push([(x - 56) * 0.039, (44 - y) * 0.039]);
  return points;
}
type Projection = {
  index: number;
  text: string;
  angle: number;
  spread: number;
  paper: number;
  steer: (v: number) => void;
};
const build: SceneFactory<Projection> = (ctx) => {
  const { scene, onDispose } = ctx,
    root = new T.Group();
  onDispose(studioEnvironment(ctx));
  scene.environmentIntensity = 0.028;
  const plaster = new T.MeshStandardMaterial();
  const screen = mesh(new T.PlaneGeometry(100, 80), plaster, root);
  screen.receiveShadow = true;
  const key = new T.DirectionalLight(0xfff1db, 3.9);
  root.add(key);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 4, bottom: -4, near: 1, far: 38 });
  key.shadow.radius = 1.6;
  key.shadow.bias = -0.0004;
  const shards = new T.InstancedMesh(
    new T.OctahedronGeometry(1),
    new T.MeshStandardMaterial({
      envMap: scene.environment,
      envMapIntensity: 0.66,
      metalness: 0.88,
      roughness: 0.25,
    }),
    2464,
  );
  root.add(shards);
  shards.castShadow = true;
  const obj = new T.Object3D();
  let id = '',
    extent = -1,
    points: number[][] = [];
  return {
    root,
    animated: false,
    shot(_, f) {
      return orbit(f, [0, 0, 0], 26, 0, 0, 2.3, 12);
    },
    input(e, s) {
      if (e.dragging) s.steer(Math.round(T.MathUtils.clamp(45 + e.x * 32, 15, 65)));
    },
    update(_, s) {
      key.position.set(-10 * Math.tan((s.angle * Math.PI) / 180), 0, 10);
      plaster.color.set(['#dbcdb9', '#94aec2', '#eba960'][s.paper]);
      const next = s.index + s.text;
      if (id !== next) {
        id = next;
        points = stencil(s.index, s.text);
        extent = -1;
      }
      if (extent === s.spread) return;
      extent = s.spread;
      // Back-project the stencil along the aligned beam. Every facet has a different depth.
      points.forEach(([x, y], i) => {
        const depth = 5.24 + ((rand(i, 2) - 0.5) * 1.74 * extent) / 100;
        obj.position.set(3.03 + x - depth, y, depth);
        obj.scale.set(0.076, 0.092, 0.081);
        obj.rotation.set(rand(i, 3) * 6, rand(i, 4) * 6, rand(i, 5) * 6);
        obj.updateMatrix();
        shards.setMatrixAt(i, obj.matrix);
        shards.setColorAt(i, new T.Color(['#f8b63d', '#bc5e24', '#ffde85', '#c49b5a'][i % 4]));
      });
      shards.count = points.length;
      shards.instanceMatrix.needsUpdate = true;
      if (shards.instanceColor) shards.instanceColor.needsUpdate = true;
      shards.computeBoundingSphere();
    },
  };
};
export function Shadowplay() {
  const [index, choose] = useState(0),
    [text, type] = useState('SUN'),
    [angle, steer] = useState(45),
    [spread, scatter] = useState(100),
    [paper, tint] = useState(0);
  return (
    <main data-testid="shadowplay" className={css.page}>
      <header>
        <h1>
          Shadowplay<span>.</span>
        </h1>
        <p>
          DRAG THE LIGHT
          <br />
          TO FIND THE IMAGE
        </p>
      </header>
      <div className={css.stage}>
        <SpatialCanvas
          factory={build}
          settings={{ index, text, angle, spread, paper, steer }}
          name="Brass fragments casting a silhouette"
          kind="shadowplay"
          mode="fixed"
        />
      </div>
      <div className={css.controls}>
        <section>
          <small>01 / STENCIL</small>
          <Options
            items={['Morpho', 'Swift', 'Type']}
            label="Stencil"
            value={index}
            change={choose}
          />
          {index === 2 && (
            <input
              data-testid="shadowplay-shadow-text"
              aria-label="Shadow text"
              value={text}
              maxLength={5}
              onChange={(e) => type(e.target.value.toUpperCase())}
            />
          )}
        </section>
        <section>
          <small>02 / PROJECTION</small>
          <Dial label="Light angle" value={angle} min={15} max={65} change={steer} unit="°" />
          <Dial label="Scatter" value={spread} change={scatter} unit="%" />
        </section>
        <section>
          <small>03 / WALL</small>
          <Options
            label="Wall finish"
            items={['Linen', 'Steel', 'Amber']}
            value={paper}
            change={tint}
          />
        </section>
        <button
          data-testid="shadowplay-button"
          onClick={() => {
            steer(45);
            scatter(100);
          }}
        >
          Align beam ↗
        </button>
      </div>
    </main>
  );
}
