import { useEffect, useRef, useState } from 'react';
import { downloadCanvas } from '@/lib/download';
import { beat, drawPrint, inks, keys, maxNotes, motif, pluck, type Ink } from './score';
import styles from './Soundprint.module.css';

export function Soundprint() {
  const [phrase, setPhrase] = useState<number[]>(motif);
  const [ink, setInk] = useState<Ink>('Ember');
  const [frozen, setFrozen] = useState(false);
  const [cursor, setCursor] = useState<number | null>(null);
  const [status, setStatus] = useState('');
  const canvas = useRef<HTMLCanvasElement>(null);
  const audio = useRef<AudioContext | null>(null);
  const generation = useRef(0);
  const timers = useRef<number[]>([]);

  const voices = useRef(new Set<OscillatorNode>());
  function stopAudio() {
    generation.current++;
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
    for (const oscillator of voices.current) oscillator.stop();
    voices.current.clear();
  }
  useEffect(() => {
    function release() {
      stopAudio();
      const current = audio.current;
      audio.current = null;
      if (current && current.state !== 'closed') void current.close().catch(() => {});
    }
    function onVisibility() {
      if (document.hidden) {
        release();
        setCursor(null);
      }
    }
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      release();
    };
  }, []);
  const visible = cursor === null ? phrase.length : cursor + 1;
  useEffect(() => {
    if (canvas.current) drawPrint(canvas.current, phrase.slice(0, visible), ink);
  }, [phrase, visible, ink]);

  async function sound(notes: number[], sweep: boolean) {
    if (sweep) stopAudio();
    const run = generation.current;
    try {
      const ctx = audio.current ?? new AudioContext();
      audio.current = ctx;
      await ctx.resume();
      if (run !== generation.current) return;
      const start = ctx.currentTime;
      notes.forEach((key, i) => {
        for (const voice of pluck(ctx, key, start + beat * i)) {
          voices.current.add(voice);
          voice.addEventListener('ended', () => voices.current.delete(voice), { once: true });
        }
        if (sweep) timers.current.push(window.setTimeout(() => setCursor(i), beat * i * 1000));
      });
      if (sweep)
        timers.current.push(
          window.setTimeout(
            () => {
              setCursor(null);
              stopAudio();
            },
            (notes.length + 0.55) * beat * 1000,
          ),
        );
    } catch {
      if (run !== generation.current) return;
      stopAudio();
      setCursor(null);
      setStatus('Audio unavailable. You can still compose and export.');
    }
  }
  function playKey(i: number) {
    if (frozen || cursor !== null || phrase.length >= maxNotes) return;
    setStatus('');
    setPhrase((previous) => [...previous, i].slice(0, maxNotes));
    void sound([i], false);
  }
  function freeze() {
    if (!frozen && cursor !== null) setPhrase(phrase.slice(0, cursor + 1));
    stopAudio();
    setCursor(null);
    setFrozen(!frozen);
    setStatus('');
  }
  async function exportPrint() {
    if (!canvas.current) return;
    try {
      await downloadCanvas(canvas.current, 'soundprint-' + ink.toLowerCase() + '.png');
      setStatus('Print exported.');
    } catch {
      setStatus('Export failed. Try again.');
    }
  }
  return (
    <main data-testid="soundprint" className={styles.studio}>
      <header>
        <div>
          <p className={styles.label}>Harmonic print studio</p>
          <h1>
            Soundprint<span>✳</span>
          </h1>
        </div>
        <p className={styles.intro}>Play a phrase. Pull a print.</p>
      </header>
      <div className={styles.desk}>
        <figure className={styles.mount}>
          <canvas
            data-testid="soundprint-canvas"
            ref={canvas}
            width={1000}
            height={700}
            role="img"
            aria-label={ink + ' harmonic print, ' + visible + ' notes'}
          />
        </figure>
        <section className={styles.console} aria-label="Instrument controls">
          <div className={styles.sectionHead}>
            <h2>Phrase</h2>
            <span>
              {phrase.length} / {maxNotes}
            </span>
          </div>
          <div className={styles.sequence} aria-label="Recorded phrase">
            {Array.from({ length: maxNotes }, (_, i) => (
              <span key={i} data-active={i === cursor}>
                {phrase[i] === undefined ? '·' : keys[phrase[i]].name}
              </span>
            ))}
          </div>
          <div className={styles.actions}>
            <button
              data-testid="soundprint-button"
              disabled={!phrase.length}
              onClick={() => {
                if (cursor !== null) {
                  stopAudio();
                  setCursor(null);
                } else {
                  setCursor(0);
                  setStatus('');
                  void sound(phrase, true);
                }
              }}
            >
              {cursor === null ? '▶ Play phrase' : '■ Stop'}
            </button>
            <button data-testid="soundprint-freeze" disabled={!phrase.length} onClick={freeze}>
              {frozen ? 'Edit passage' : 'Freeze passage'}
            </button>
          </div>
          <h2>Play notes</h2>
          <p className={styles.hint}>
            {frozen
              ? 'Passage frozen. Edit it to record more notes.'
              : phrase.length === maxNotes
                ? 'Phrase full. Start a new phrase to record again.'
                : 'Tap the keys to add notes to the phrase.'}
          </p>
          <div className={styles.keys}>
            {keys.map((key, i) => (
              <button
                data-testid="soundprint-play-key"
                key={key.name}
                disabled={frozen || cursor !== null || phrase.length >= maxNotes}
                aria-label={'Play ' + key.name}
                onClick={() => playKey(i)}
              >
                {key.name}
              </button>
            ))}
          </div>
          <button
            data-testid="soundprint-new-phrase"
            className={styles.reset}
            onClick={() => {
              stopAudio();
              setCursor(null);
              setFrozen(false);
              setPhrase([]);
              setStatus('');
            }}
          >
            New phrase
          </button>
          <h2>Ink pair</h2>
          <div className={styles.inks}>
            {(Object.keys(inks) as Ink[]).map((name) => (
              <button
                data-testid="soundprint-set-ink"
                key={name}
                aria-pressed={ink === name}
                onClick={() => setInk(name)}
              >
                <i
                  style={{
                    background:
                      'linear-gradient(90deg,' + inks[name][0] + ' 50%,' + inks[name][1] + ' 50%)',
                  }}
                />
                {name}
              </button>
            ))}
          </div>
          <button
            data-testid="soundprint-export-print"
            className={styles.export}
            disabled={!phrase.length || cursor !== null}
            onClick={exportPrint}
          >
            Download print ↓
          </button>
          <p role="status" className={styles.status}>
            {status}
          </p>
        </section>
      </div>
    </main>
  );
}
