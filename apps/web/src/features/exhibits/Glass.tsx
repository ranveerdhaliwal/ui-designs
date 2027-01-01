import { useState } from 'react';
import * as T from 'three';
import { SpatialCanvas } from '../spatial/SpatialCanvas';
import { studioEnvironment } from '../spatial/sceneHelpers';
import type { SceneFactory } from '../spatial/types';
import { mesh, group, orbit, lights, print, ball, tube, box } from './kit';
import { Dial, Options } from './Controls';
import css from './Glass.module.css';
const inks = [
  ['#ff5829', '#ffb421', '#5268fe'],
  ['#1627f3', '#47cffd', '#cd65ff'],
  ['#04bb90', '#b0ea22', '#fca1cc'],
];
type Recipe = {
  form: number;
  palette: number;
  ior: number;
  frost: number;
  thick: number;
  angle: number;
  prism: number;
  turn: (v: number) => void;
};
const build: SceneFactory<Recipe> = (ctx) => {
  const { renderer, scene, onDispose } = ctx;
  onDispose(studioEnvironment(ctx));
  const root = new T.Group(),
    objects = group(root);
  scene.environmentIntensity = 1.16;
  const { sun, fill } = lights(root);
  fill.intensity = 0.62;
  const materials = inks[0].map(
    () =>
      new T.MeshPhysicalMaterial({
        transmission: 0.96,
        transparent: false,
        clearcoat: 1,
        clearcoatRoughness: 0.06,
        attenuationDistance: 2.2,
      }),
  );
  const [a, b, c] = materials;
  const backdrop = print(1024, 1024, (p) => {
    const grad = p.createLinearGradient(0, 0, 120, 1024);
    grad.addColorStop(0.27, '#b9c1fa');
    grad.addColorStop(0.51, '#faf2ff');
    grad.addColorStop(0.68, '#ffc3ba');
    p.fillStyle = grad;
    p.fillRect(0, 0, 1024, 1024);
    p.fillStyle = '#fff8ed';
    p.beginPath();
    p.arc(738, 488, 168, 0, 7);
    p.fill();
    p.fillStyle = '#f4eafc';
    p.fillRect(236, 0, 132, 1024);
    p.fillStyle = '#7766c8';
    for (let i = 0; i < 6; i++) p.fillRect(385 + i * 39, 511, 25, 165);
  });
  mesh(
    new T.PlaneGeometry(26, 20),
    new T.MeshBasicMaterial({ map: backdrop, toneMapped: false }),
    root,
    0,
    2.5,
    -4,
  );
  mesh(
    new T.PlaneGeometry(60, 60),
    new T.MeshStandardMaterial({ color: '#ecddea' }),
    root,
  ).rotation.x = -Math.PI / 2;
  const stack = group(objects),
    vessel = group(objects),
    totem = group(objects);
  for (let i = 0; i < 5; i++) {
    const ring = mesh(
      new T.TorusGeometry(1.2 - i * 0.07, 0.44, 32, 88),
      materials[[2, 0, 0, 1, 2][i]],
      stack,
      0.32 * Math.sin(i * 1.71),
      i * 0.878 + 0.44,
      0,
    );
    ring.rotation.x = Math.PI / 2;
  }
  ball(stack, b, 0.2, 4.83, 0, 0.49);
  const profile = [
    [0, 0],
    [1.29, 0],
    [1.38, 0.12],
    [1.38, 2.55],
    [1.34, 2.67],
    [0.69, 3.37],
    [0.66, 4.21],
    [0.78, 4.26],
    [0.78, 4.43],
    [0.54, 4.43],
    [0.54, 3.26],
    [1.23, 2.5],
    [1.23, 0.2],
    [0, 0.2],
  ];
  const geo = new T.LatheGeometry(
    profile.map(([x, y]) => new T.Vector2(x, y)),
    180,
  );
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const r = 1 + 0.026 * Math.cos((Math.floor(i / profile.length) * Math.PI) / 3);
    if (pos.getY(i) < 2.7) pos.setXYZ(i, pos.getX(i) * r, pos.getY(i), pos.getZ(i) * r);
  }
  geo.computeVertexNormals();
  mesh(geo, c, vessel);
  const liquid = new T.MeshStandardMaterial({ color: '#fb713b', metalness: 0.32, roughness: 0.2 });
  tube(vessel, liquid, 1.21, 1.8, 0, 1.07, 0);
  ball(vessel, a, 0, 4.96, 0, 0.7);
  box(totem, c, 3.4, 0.64, 2.13, 0, 0.32, 0, 0.16);
  box(totem, a, 2.42, 2.24, 1.9, 0, 1.78, 0, 0.38).rotation.y = 0.31;
  ball(totem, b, 0, 4.1, 0, 1.2);
  const glow = print(512, 512, (p) => {
    const g = p.createRadialGradient(256, 256, 0, 256, 256, 255);
    g.addColorStop(0, '#fff9');
    g.addColorStop(0.52, '#fffc');
    g.addColorStop(0.66, '#fff5');
    g.addColorStop(1, '#fff0');
    p.fillStyle = g;
    p.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 9; i++) {
      p.lineWidth = 1.5 + i;
      p.strokeStyle = '#fff8';
      p.beginPath();
      p.ellipse(258 + i * 3, 256, 148 - i * 4, 127 + i * 4, i * 0.14, 0.65, 3.9);
      p.stroke();
    }
  });
  const caustic = mesh(
    new T.PlaneGeometry(5.7, 4.25),
    new T.MeshBasicMaterial({ map: glow, transparent: true, depthWrite: false, opacity: 0.78 }),
    root,
    0,
    0.008,
    0,
  );
  caustic.rotation.x = -Math.PI / 2;
  const pool = mesh(
    new T.PlaneGeometry(4.9, 4.3),
    new T.MeshBasicMaterial({
      map: glow,
      transparent: true,
      depthWrite: false,
      color: 0x391333,
      opacity: 0.34,
    }),
    root,
    0,
    0.004,
    0,
  );
  pool.rotation.x = -Math.PI / 2;
  return {
    root,
    animated: false,
    shot(_, f) {
      return orbit(f, [0, 2.49, 0], 12.1, 0, 0.22, 0.85, 33);
    },
    input(e, s) {
      if (e.dragging) s.turn(Math.round(T.MathUtils.clamp(e.x * 90, -90, 90)));
    },
    update(_, s, f) {
      renderer.transmissionResolutionScale = f.economy ? 0.34 : 0.78;
      objects.children.forEach((o, i) => (o.visible = i === s.form));
      materials.forEach((m, i) => {
        m.color.set(inks[s.palette][i]);
        m.attenuationColor.copy(m.color);
        m.thickness = s.thick;
        m.ior = s.ior;
        m.roughness = s.frost / 100;
        m.dispersion = s.prism / 10;
      });
      liquid.color.copy(a.color);
      const theta = (s.angle * Math.PI) / 180;
      sun.position.set(7 * Math.sin(theta), 6, 6 * Math.cos(theta));
      caustic.position.x = -Math.sin(theta) * 1.64;
      caustic.position.z = -Math.cos(theta) * 0.53;
      caustic.rotation.z = -theta;
      caustic.material.color.copy(c.color);
      caustic.material.opacity = 0.85 - 0.006 * s.frost;
    },
  };
};
const defaults = { form: 0, palette: 0, ior: 1.58, frost: 7, thick: 1.6, angle: -40, prism: 28 };
export function Glass() {
  const [v, set] = useState(defaults);
  const change = (k: keyof typeof v) => (n: number) => set((prev) => ({ ...prev, [k]: n }));
  return (
    <main data-testid="glass" className={css.lab}>
      <div className={css.studio}>
        <SpatialCanvas
          factory={build}
          name="Transmissive blown glass in a pastel daylight studio"
          mode="fixed"
          kind="chroma-glass"
          settings={{ ...v, turn: change('angle') }}
        />
        <small>Drag to move the light</small>
      </div>
      <section>
        <h1>
          Chroma
          <br />
          <i>Glass</i>
        </h1>
        <Options
          items={['Stack', 'Decanter', 'Totem']}
          label="Object"
          change={change('form')}
          value={v.form}
        />
        <div className={css.swatches}>
          {inks.map((set, i) => (
            <button
              data-testid="glass-change"
              aria-pressed={v.palette === i}
              key={i}
              onClick={() => change('palette')(i)}
            >
              <span>
                {set.map((color) => (
                  <b key={color} style={{ background: color }} />
                ))}
              </span>
              {['Flare', 'Iris', 'Mint'][i]}
            </button>
          ))}
        </div>
        <Dial
          label="Refraction index"
          value={v.ior}
          min={1.01}
          max={2.4}
          step={0.01}
          change={change('ior')}
        />
        <Dial
          label="Thickness"
          value={v.thick}
          min={0.1}
          max={4}
          step={0.1}
          change={change('thick')}
        />
        <Dial label="Frost" value={v.frost} change={change('frost')} unit="%" />
        <Dial label="Dispersion" value={v.prism} change={change('prism')} />
        <Dial
          label="Key light"
          value={v.angle}
          min={-90}
          max={90}
          change={change('angle')}
          unit="°"
        />
        <button data-testid="glass-set" className={css.reset} onClick={() => set(defaults)}>
          Restore defaults
        </button>
      </section>
    </main>
  );
}
