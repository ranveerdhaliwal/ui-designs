import { useState } from 'react';
import * as T from 'three';
import { Flashlight, ArrowDown, ArrowUp } from 'lucide-react';
import { SpatialCanvas } from '../spatial/SpatialCanvas';
import type { SceneFactory } from '../spatial/types';
import { useJourney } from './Controls';
import { ball, box, group, mesh, rand, tube, print } from './kit';
import css from './Abyss.module.css';

function jelly(parent: T.Group, scale: number, coral = false) {
  const body = group(parent);
  body.scale.setScalar(scale);
  const color = coral ? 0xff8ec9 : 0x57eaff;
  const shell = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
    uniforms: { tint: { value: new T.Color(color) } },
    vertexShader: `varying vec2 vUv;varying float edge;
 void main(){vUv=uv;vec4 v=modelViewMatrix*vec4(position,1.);
 edge=1.-abs(dot(normalize(normalMatrix*normal),normalize(-v.xyz)));
 gl_Position=projectionMatrix*v;}`,
    fragmentShader: `varying vec2 vUv;varying float edge;uniform vec3 tint;
 void main(){
 float rib=pow(abs(sin(vUv.x*50.265)),18.);
 float rim=smoothstep(.89,1.,1.-vUv.y);
 float vein=pow(abs(cos(vUv.x*251.327+sin(vUv.y*18.))),24.);
 float intensity=.12+.7*pow(edge,2.)+.19*rib+.06*vein+rim*.36;
 gl_FragColor=vec4(tint+vec3(.12,.16,.25)*rib,intensity);}`,
  });
  const bell = new T.SphereGeometry(1.35, 96, 32, 0, Math.PI * 2, 0, 1.83);
  const pos = bell.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const u = bell.attributes.uv.getX(i) * Math.PI * 2;
    pos.setY(
      i,
      pos.getY(i) * 0.71 + 0.055 * Math.sin(u * 24) * Math.pow(1 - bell.attributes.uv.getY(i), 8),
    );
  }
  bell.computeVertexNormals();
  mesh(bell, shell, body);
  const glow = new T.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.42,
    blending: T.AdditiveBlending,
    depthWrite: false,
  });
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    mesh(
      new T.TorusGeometry(0.255, 0.042, 6, 30),
      glow,
      body,
      0.34 * Math.sin(a),
      0.33,
      0.34 * Math.cos(a),
    ).rotation.x = 1.25;
  }
  const lines: number[] = [];
  for (let i = 0; i < 65; i++) {
    const a = i * 2.4,
      r = i < 18 ? 0.36 : 1.25,
      h = 0.68 + rand(i, 6) * (i < 18 ? 3.3 : 1.95);
    for (let j = 0; j < 44; j++)
      for (const k of [j, j + 1]) {
        const v = k / 44;
        lines.push(
          r * Math.sin(a) * (1 - 0.32 * v) + 0.11 * Math.sin(13 * v + i) + 0.46 * v * v,
          -0.21 - h * v,
          r * Math.cos(a) + 0.15 * Math.cos(9 * v + i),
        );
      }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(lines, 3));
  const tendrils = new T.LineSegments(
    g,
    new T.LineBasicMaterial({
      color,
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  body.add(tendrils);
  return { body, tendrils, scale };
}
const build: SceneFactory<{ progress: number; torch: boolean }> = ({ scene }) => {
  const root = new T.Group(),
    ocean = group(root);
  scene.fog = new T.FogExp2(0x02152b, 0.071);
  const bg = new T.ShaderMaterial({
    depthWrite: false,
    uniforms: {
      level: { value: 0 },
      time: { value: 0 },
      ratio: { value: 1 },
      torch: { value: 0 },
      mouse: { value: new T.Vector2(0.5, 0.5) },
    },
    vertexShader: `varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,.9999,1.);}`,
    fragmentShader: `varying vec2 st;uniform float level,time,ratio,torch;uniform vec2 mouse;
 void main(){
 vec2 uv=st;float a=uv.x*ratio-.32*uv.y;
 float wave=.5+.5*sin(a*31.+sin(a*13.+time*.34)+time*.21);
 float shaft=wave*wave*.44+.19*sin(a*93.-time*.2)+.08*cos(a*245.);
 float k=pow(uv.y,2.)*(.63+.37*sin(uv.x*3.14))*(1.+shaft*.32);
 vec3 c=mix(vec3(.004,.021,.072),vec3(.01,.4,.55),k*(1.-level*.96));
 c+=vec3(.39,.81,.9)*smoothstep(.88,1.12,k)*.44*(1.-level);
 c+=vec3(.11,.24,.35)*exp(-16.*pow(length((uv-mouse)*vec2(ratio,1.)),2.))*torch;
 gl_FragColor=vec4(c,1.);}`,
  });
  const backdrop = mesh(new T.PlaneGeometry(2, 2), bg, root);
  backdrop.frustumCulled = false;
  backdrop.renderOrder = -10;
  const plankton = new T.BufferGeometry();
  plankton.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      Array.from({ length: 2200 }, (_, i) => [
        (rand(i, 6) - 0.5) * 24,
        6 - rand(i, 5) * 37,
        rand(i, 10) * 13 - 8,
      ]).flat(),
      3,
    ),
  );
  ocean.add(
    new T.Points(
      plankton,
      new T.PointsMaterial({ color: 0xb9e9ff, transparent: true, opacity: 0.66, size: 0.026 }),
    ),
  );
  const bloom = [
    jelly(ocean, 1.3),
    jelly(ocean, 0.5, true),
    jelly(ocean, 0.42),
    jelly(ocean, 0.72, true),
  ];
  const halo = print(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, '#59edff83');
    g.addColorStop(1, '#005fff00');
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  const lamp = new T.Sprite(
    new T.SpriteMaterial({
      map: halo,
      blending: T.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    }),
  );
  lamp.scale.setScalar(6);
  bloom[0].body.add(lamp);
  const fish = new T.InstancedMesh(
    new T.OctahedronGeometry(),
    new T.MeshStandardMaterial({ color: 0x56bad5, metalness: 0.45 }),
    130,
  );
  const dummy = new T.Object3D();
  ocean.add(fish);
  const whale = group(ocean, 0, -12, 0),
    skin = new T.MeshStandardMaterial({ color: 0x438ba1, roughness: 0.5 });
  ball(whale, skin, 0, 0, 0, 3.4, 1.08, 1.12);
  ball(whale, '#87aeb1', 0.54, -0.41, 0, 2.82, 0.74, 0.95);
  ball(whale, skin, -3.23, 0.06, 0, 1.61, 0.45, 0.46).rotation.z = -0.18;
  for (const side of [-1, 1]) {
    ball(whale, skin, -4.56, 0.52, side * 0.77, 0.66, 0.13, 1.2).rotation.y = side * 0.39;
    ball(whale, skin, 0.15, -0.64, side * 1.4, 0.45, 0.15, 1.63).rotation.y = -side * 0.84;
    ball(whale, '#040d18', 2.33, -0.15, side * 0.795, 0.08);
  }
  const rim = new T.DirectionalLight(0x85eeff, 2.75);
  rim.position.set(1, 5, -2);
  root.add(rim);
  // Light ventral pleats and a swept dorsal fin break up the silhouette.
  const fin = mesh(new T.ConeGeometry(0.31, 0.76, 6), skin, whale, -1.92, 1, 0);
  fin.rotation.z = 0.46;
  fin.scale.z = 0.35;
  for (let i = 0; i < 7; i++) {
    const arc = new T.CatmullRomCurve3(
      Array.from({ length: 12 }, (_, k) => {
        const x = 0.55 + 0.227 * k,
          phi = 0.3 + i * 0.14;
        const r = Math.sqrt(1 - ((x - 0.54) / 2.82) ** 2);
        return new T.Vector3(x, -0.41 - 0.755 * r * Math.sin(phi), 0.965 * r * Math.cos(phi));
      }),
    );
    mesh(
      new T.TubeGeometry(arc, 18, 0.013, 4),
      new T.MeshStandardMaterial({ color: '#557985' }),
      whale,
    );
  }
  const ruins = group(ocean, 0, -26, 0);
  const rock = '#325b65';
  box(ruins, rock, 32, 0.3, 20, 0, 0, -2);
  const rubble = new T.InstancedMesh(
    new T.DodecahedronGeometry(),
    new T.MeshStandardMaterial({ color: rock, flatShading: true }),
    162,
  );
  ruins.add(rubble);
  for (let i = 0; i < 18; i++) {
    const x = ((i % 6) - 2.5) * 2.54,
      z = -Math.floor(i / 6) * 3.8,
      h = 1.7 + rand(i, 9) * 3;
    tube(ruins, rock, 0.42, h, x, h / 2, z, 0.32);
    box(ruins, rock, 1.1, 0.34, 1.12, x, h, z);
    tube(ruins, rock, 0.62, 0.38, x, 0.27, z, 0.54);
    tube(ruins, rock, 0.48, 0.16, x, h - 0.24, z, 0.51);
    for (let k = 0; k < 9; k++) {
      dummy.position.set(x + rand(k, i) * 2 - 1, 0.17, z + rand(k, i + 2) * 2);
      dummy.scale.setScalar(0.12 + rand(i, k) * 0.19);
      dummy.rotation.x = k;
      dummy.updateMatrix();
      rubble.setMatrixAt(i * 9 + k, dummy.matrix);
    }
    if (i % 3 === 0) box(ruins, rock, 3.4, 0.49, 0.9, x, 0.69, z + 1).rotation.z = 0.35;
  }
  dummy.rotation.x = 0;
  const torch = new T.SpotLight(0xb2faff, 0, 38, 0.4, 0.8, 1.4);
  torch.position.set(0, 1, 9);
  root.add(torch, torch.target, new T.HemisphereLight(0x77cef0, 0x13243b, 1.4));
  const cursor = bg.uniforms.mouse.value as T.Vector2;
  return {
    root,
    hover: true,
    shot() {
      return { eye: [0, 0, 10], at: [0, 0, 0], fov: 44 };
    },
    input(e) {
      cursor.set((e.x + 1) / 2, (e.y + 1) / 2);
    },
    update(t, s, f) {
      const p = s.progress,
        narrow = f.aspect < 0.92;
      ocean.position.y = p * 23;
      bg.uniforms.level.value = p;
      bg.uniforms.time.value = t;
      bg.uniforms.ratio.value = f.aspect;
      bg.uniforms.torch.value = s.torch ? 1 : 0;
      torch.intensity = s.torch ? 260 : 0;
      torch.target.position.set((cursor.x - 0.5) * 8 * f.aspect, (cursor.y - 0.5) * 8, 0);
      bloom.forEach(({ body, tendrils, scale }, i) => {
        const x = [0.17, -0.32, 0.377, -0.18][i] * 8 * f.aspect;
        body.position.set(
          narrow ? (i === 0 ? 0 : x * 0.89) : x,
          [1, -2.1, 3.05, -6.3][i] + 0.16 * Math.sin(t + i) - (narrow && i === 0 ? 0.9 : 0),
          [0, -2, -3, 0][i],
        );
        body.rotation.z = 0.32 * Math.cos(t * 0.36 + i) + 0.24 * (cursor.x - 0.5);
        body.scale.setScalar(
          scale * (narrow ? 0.65 : 1) * (1 + 0.044 * Math.sin(t * 2 + i) + (s.torch ? 0.08 : 0)),
        );
        tendrils.rotation.y = 0.21 * Math.sin(t + i);
      });
      whale.scale.setScalar(Math.min(1, f.aspect * 0.86));
      whale.rotation.y = 0.55 + 0.21 * Math.sin(t * 0.45);
      whale.position.x = (narrow ? 0.14 : 1.66) + 0.35 * Math.sin(t * 0.44);
      for (let i = 0; i < fish.count; i++) {
        dummy.position.set(
          ((rand(i, 7) * 23 + t * 0.6) % 23) - 11,
          -rand(i, 1) * 22 + 2 + Math.sin(t + i) * 0.19,
          rand(i, 8) * 6 - 6,
        );
        dummy.scale.set(0.16, 0.049, 0.043);
        dummy.rotation.y = 0.24 * Math.sin(t * 3 + i);
        dummy.updateMatrix();
        fish.setMatrixAt(i, dummy.matrix);
      }
      fish.instanceMatrix.needsUpdate = true;
      fish.frustumCulled = false;
    },
  };
};
const chapters = [
  ['Drifters', 'A bloom of moon jellies follows the surface current.'],
  ['The crossing', 'A lone whale moves through the last scattering of daylight.'],
  ['Lost city', 'Sweep the torch across a submerged colonnade.'],
];
export function Abyss() {
  const { ref, progress, go } = useJourney(),
    [torch, set] = useState(false);
  const part = Math.round(progress * 2);
  return (
    <main data-testid="abyss" ref={ref} className={css.track}>
      <div className={css.dive}>
        <SpatialCanvas
          name="An ocean descent with jellies, a whale and flooded ruins"
          mode="fixed"
          kind="abyss"
          factory={build}
          settings={{ progress, torch }}
        />
        <header>
          <span>PELAGIC / FIELD RECORDINGS</span>
          <button data-testid="abyss-set" aria-pressed={torch} onClick={() => set(!torch)}>
            <Flashlight size={17} />
            Torch {torch ? 'on' : 'off'}
          </button>
        </header>
        <section>
          <small>
            0{part + 1} / {chapters[part][0]}
          </small>
          <h1>{['Abyss', 'Twilight', 'Relics'][part]}</h1>
          <p>{chapters[part][1]}</p>
        </section>
        <nav aria-label="Depth">
          {[0, 500, 1000].map((n, i) => (
            <button
              data-testid="abyss-go"
              key={n}
              aria-pressed={part === i}
              onClick={() => go(i / 2)}
            >
              {n} m
            </button>
          ))}
        </nav>
        <button
          data-testid="abyss-go"
          className={css.next}
          onClick={() => go(part === 2 ? 0 : (part + 1) / 2)}
        >
          {part === 2 ? <ArrowUp /> : <ArrowDown />}
          {part === 2 ? 'Surface' : 'Descend'} / {Math.round(progress * 1000)} m
        </button>
      </div>
    </main>
  );
}
