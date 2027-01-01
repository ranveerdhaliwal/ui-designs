import { useEffect, useRef, useState } from 'react';
import { ArrowDownToLine } from 'lucide-react';
import { downloadCanvas } from '@/lib/download';
import { drafts, drawFabric, yarns, type Dye, type Weave } from './fabric';
import styles from './LoomRoom.module.css';

export function LoomRoom() {
  const [weave, setWeave] = useState<Weave>('Diamond');
  const [rows, setRows] = useState<readonly number[]>(drafts.Diamond);
  const [dye, setDye] = useState<Dye>('Madder');
  const [status, setStatus] = useState('');
  const canvas = useRef<HTMLCanvasElement>(null);
  const modified = rows.some((row, i) => row !== drafts[weave][i]);
  const sample = modified ? 'Custom' : weave;

  useEffect(() => {
    if (canvas.current) drawFabric(canvas.current, weave, rows, dye);
    setStatus('');
  }, [weave, rows, dye]);

  async function exportSample() {
    if (!canvas.current) return;
    try {
      await downloadCanvas(canvas.current, `loom-${sample.toLowerCase()}-${dye.toLowerCase()}.png`);
      setStatus('PNG exported.');
    } catch {
      setStatus('Export failed. Try again.');
    }
  }

  return (
    <main data-testid="loom-room" className={styles.room}>
      <header className={styles.heading}>
        <div>
          <p className={styles.kicker}>Four-shaft textile workshop</p>
          <h1>
            Loom Room<span>.</span>
          </h1>
        </div>
        <p>Design a woven sample, one crossing at a time.</p>
      </header>
      <div className={styles.bench}>
        <figure className={styles.board}>
          <div className={styles.mount}>
            <canvas
              data-testid="loom-cloth"
              ref={canvas}
              width={960}
              height={768}
              role="img"
              aria-label={`${dye} yarn woven in a ${sample.toLowerCase()} draft`}
            />
          </div>
          <figcaption>
            <strong>
              {dye} / {sample}
            </strong>
            <span>120 ends × 96 picks</span>
          </figcaption>
        </figure>
        <section className={styles.panel} aria-label="Draft editor">
          <fieldset>
            <legend>Weave structure</legend>
            <div className={styles.options}>
              {(Object.keys(drafts) as Weave[]).map((name) => (
                <button
                  data-testid="loom-room-button"
                  key={name}
                  aria-pressed={weave === name && !modified}
                  onClick={() => {
                    setWeave(name);
                    setRows(drafts[name]);
                  }}
                >
                  {name}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>Yarn palette</legend>
            <div className={styles.palettes}>
              {(Object.keys(yarns) as Dye[]).map((name) => (
                <button
                  data-testid="loom-room-set-dye"
                  key={name}
                  aria-pressed={dye === name}
                  onClick={() => setDye(name)}
                >
                  <span className={styles.chip} aria-hidden="true">
                    {yarns[name].map((color) => (
                      <i key={color} style={{ background: color }} />
                    ))}
                  </span>
                  {name}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>Shaft tie-up</legend>
            <p className={styles.hint}>Toggle a square to lift that shaft on a treadle.</p>
            <div className={styles.draft}>
              <span aria-hidden="true">↘</span>
              {[1, 2, 3, 4].map((n) => (
                <span key={n} aria-hidden="true">
                  {n}
                </span>
              ))}
              {rows.map((row, i) => (
                <div className={styles.draftRow} key={i}>
                  <span aria-hidden="true">{String.fromCharCode(65 + i)}</span>
                  {[0, 1, 2, 3].map((j) => (
                    <button
                      data-testid="loom-room-set-rows"
                      key={j}
                      aria-label={`Treadle ${String.fromCharCode(65 + i)}, shaft ${j + 1}`}
                      aria-pressed={Boolean(row & (1 << j))}
                      onClick={() =>
                        setRows((previous) =>
                          previous.map((value, r) => (r === i ? value ^ (1 << j) : value)),
                        )
                      }
                    />
                  ))}
                </div>
              ))}
            </div>
          </fieldset>
          <button
            data-testid="loom-room-export-sample"
            className={styles.export}
            onClick={exportSample}
          >
            <ArrowDownToLine size={17} /> Download swatch
          </button>
          <span role="status" className={styles.status}>
            {status}
          </span>
        </section>
      </div>
    </main>
  );
}
