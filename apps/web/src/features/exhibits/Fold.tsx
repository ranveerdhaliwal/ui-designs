import { useState } from 'react';
import * as T from 'three';
import { SpatialCanvas } from '../spatial/SpatialCanvas';
import type { SceneFactory } from '../spatial/types';
import { group, lights, mesh, orbit, print, type XYZ } from './kit';
import { Dial, useJourney } from './Controls';
import { downloadBlob } from '@/lib/download';
import css from './Fold.module.css';

function facet(parent: T.Group, color: string, a: XYZ, b: XYZ, c: XYZ) {
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute([...a, ...b, ...c], 3));
  geo.computeVertexNormals();
  return mesh(geo, new T.MeshStandardMaterial({ color, side: T.DoubleSide }), parent);
}
const build: SceneFactory<{ progress: number; bend: number; sealed: boolean }> = ({ scene }) => {
  scene.background = new T.Color('#cb2415');
  const root = new T.Group(),
    sheet = group(root),
    bird = group(root),
    letter = group(root);
  const { sun, fill } = lights(root, false, [-8, 4, 3]);
  sun.intensity = 3.6;
  fill.intensity = 1.12;
  const paper = '#fffbeb',
    shadow = '#dec9ae';
  const map = print(1200, 1300, (c) => {
    c.fillStyle = paper;
    c.fillRect(0, 0, 1200, 1300);
    c.fillStyle = '#d52212';
    c.font = 'bold 428px serif';
    c.fillText('Fold', 82, 450);
    c.lineWidth = 5;
    c.strokeStyle = c.fillStyle;
    for (let i = 0; i < 23; i++) {
      c.beginPath();
      c.ellipse(600, 817, 479 - i * 13, 275, i * 0.048, 0, 2 * Math.PI);
      c.stroke();
    }
    c.font = '32px monospace';
    c.fillText('PAPER STUDIES     /     01          HAND FOLDED', 110, 1220);
  });
  const surface = new T.MeshStandardMaterial({ map, side: T.DoubleSide });
  const panels = Array.from({ length: 8 }, (_, i) => {
    const g = new T.PlaneGeometry(0.64, 5.55);
    const uv = g.attributes.uv;
    for (let j = 0; j < 4; j++) uv.setX(j, (uv.getX(j) + i) / 8);
    return mesh(g, surface, sheet);
  });
  // A folded keel, two creased wing planes and an articulated neck.
  const wings = [-1, 1].map((n) => {
    const wing = group(bird);
    const base: XYZ = [-1, 0, 0],
      tip: XYZ = [-0.77, 0.32, n * 3.56],
      front: XYZ = [1, 0, 0],
      ridge: XYZ = [0.12, 0.35, n * 1.31];
    facet(wing, paper, base, ridge, tip);
    facet(wing, '#f4e8ce', tip, ridge, front);
    facet(wing, shadow, base, front, ridge);
    const knee: XYZ = [0, -0.88, n * 0.11],
      peak: XYZ = [0, 0.62, 0],
      back: XYZ = [0, -0.05, n * 0.55];
    facet(bird, shadow, base, knee, back);
    facet(bird, paper, knee, front, back);
    facet(bird, paper, base, back, peak);
    facet(bird, shadow, peak, front, back);
    facet(bird, paper, base, [-3.4, 1.19, 0], [-0.29, -0.53, n * 0.23]);
    facet(bird, shadow, [0.31, -0.53, n * 0.18], [2.14, 2.1, 0], front);
    facet(bird, paper, front, [2.14, 2.1, 0], [2.27, 1.7, n * 0.15]);
    facet(bird, shadow, [2.14, 2.1, 0], [2.27, 1.7, n * 0.15], [2.96, 1.45, 0]);
    return wing;
  });
  const flap = group(letter, 0, 1.58, 0.05);
  mesh(
    new T.PlaneGeometry(5.2, 3.16),
    new T.MeshStandardMaterial({ color: shadow, side: T.DoubleSide }),
    letter,
  );
  facet(flap, paper, [-2.6, 0, 0], [2.6, 0, 0], [0, 2.09, 0]);
  for (const n of [-1, 1])
    facet(letter, '#e8d7c2', [n * 2.6, -1.58, 0.02], [n * 2.6, 1.58, 0.02], [0, 0, 0.03]);
  facet(letter, paper, [-2.6, -1.58, 0.04], [2.6, -1.58, 0.04], [0, 0.29, 0.04]);
  const seal = mesh(
    new T.CircleGeometry(0.27, 36),
    new T.MeshStandardMaterial({ color: '#b42313' }),
    letter,
    0,
    -0.48,
    0.13,
  );
  return {
    root,
    animated: false,
    shot(s, f) {
      return orbit(f, [0, 0, 0], 13.6, 0, 0.06, 1.04, 34);
    },
    update(_, s) {
      const p = s.progress,
        fold = s.bend / 100;
      sheet.visible = p < 0.28;
      bird.visible = p >= 0.28 && p < 0.75;
      letter.visible = p >= 0.75;
      const a = fold * 0.84 + Math.min(1, p / 0.28) * (1.53 - fold * 0.84);
      panels.forEach((panel, i) => {
        panel.rotation.y = i % 2 ? -a : a;
        panel.position.x = (i - 3.5) * 0.64 * Math.cos(a);
      });
      sheet.rotation.set(-0.21, -0.46 + p * 1.8, 0.2);
      bird.rotation.set(0.39, -0.74 + (p - 0.5) * 3.5, -0.2);
      wings.forEach(
        (wing, i) =>
          (wing.rotation.x =
            (i === 1 ? -1 : 1) * (0.17 + 0.91 * fold + 0.24 * Math.sin((p - 0.28) * 14))),
      );
      bird.scale.setScalar(0.15 + 0.99 * Math.min(1, (p - 0.28) * 6, (0.75 - p) * 7));
      letter.rotation.set(0.14, 0.29, -0.12);
      letter.scale.setScalar(0.18 + 0.82 * Math.min(1, (p - 0.75) * 6));
      flap.rotation.x = s.sealed ? Math.PI - 0.017 : Math.min(2.9, (p - 0.75) * 6.8 + 0.75 * fold);
      seal.visible = s.sealed;
    },
  };
};
export function Fold() {
  const { ref, progress, go } = useJourney(),
    [bend, set] = useState(55),
    [sealed, seal] = useState(false),
    [note, write] = useState(''),
    [from, sign] = useState('');
  const i = progress < 0.28 ? 0 : progress < 0.75 ? 1 : 2;
  return (
    <main data-testid="fold" ref={ref} className={css.book}>
      <div className={css.page}>
        <header>
          <b>Fold</b>
          <nav aria-label="Paper models">
            {['Sheet', 'Crane', 'Letter'].map((t, j) => (
              <button
                data-testid="fold-go"
                key={t}
                aria-pressed={i === j}
                onClick={() => go(j / 2)}
              >
                {t}
              </button>
            ))}
          </nav>
        </header>
        <section>
          <div className={css.copy}>
            <small>STUDY 0{i + 1} / 03</small>
            <h1>{['A single sheet.', 'Take flight.', 'Write a note.'][i]}</h1>
            {i !== 2 ? (
              <>
                <p>
                  {i === 0
                    ? 'Scroll to pleat the page and lift a crane from the folds.'
                    : 'Adjust the wings, then scroll to fold an envelope.'}
                </p>
                <Dial label={i ? 'Wing lift' : 'Crease'} value={bend} change={set} unit="%" />
              </>
            ) : sealed ? (
              <div className={css.form}>
                <p>Sealed on this device.</p>
                <button
                  data-testid="fold-download-blob"
                  onClick={() =>
                    downloadBlob(
                      new Blob([note + '\n\n— ' + from], { type: 'text/plain' }),
                      'fold-note.txt',
                    )
                  }
                >
                  Save note
                </button>
                <button data-testid="fold-seal" onClick={() => seal(false)}>
                  Edit
                </button>
              </div>
            ) : (
              <form
                className={css.form}
                onSubmit={(e) => {
                  e.preventDefault();
                  seal(true);
                }}
              >
                <input
                  data-testid="fold-your-name"
                  aria-label="Your name"
                  placeholder="Your name"
                  required
                  maxLength={70}
                  value={from}
                  onChange={(e) => sign(e.target.value)}
                />
                <textarea
                  data-testid="fold-note"
                  aria-label="Note"
                  placeholder="A few words…"
                  required
                  maxLength={600}
                  value={note}
                  onChange={(e) => write(e.target.value)}
                />
                <button data-testid="fold-seal-note-locally">Seal note locally</button>
              </form>
            )}
          </div>
          <div className={css.art}>
            <SpatialCanvas
              name="Printed folding paper, crane and envelope"
              mode="orbit"
              kind="fold"
              factory={build}
              settings={{ progress, bend, sealed }}
            />
          </div>
        </section>
      </div>
    </main>
  );
}
