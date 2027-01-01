import { SourcePanel } from '../SourcePanel';
import { Dialog } from '@/components/ui/Dialog';
import { Code2, Pause, Play, RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import styles from '../OriginKitLanding.module.css';
const sources = import.meta.glob('./*.tsx', { query: '?raw', import: 'default' });
export function ComponentCard({
  title,
  tag,
  hint,
  children,
}: {
  title: string;
  tag: string;
  hint: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const [code, setCode] = useState('');
  const [open, setOpen] = useState(false);
  const [failed, fail] = useState(false);
  const name = title.replaceAll(' ', '') + '.tsx';
  const showCode = async () => {
    setOpen(true);
    fail(false);
    try {
      const load = sources['./' + name];
      if (!load) throw Error();
      setCode(String(await load()));
    } catch {
      fail(true);
    }
  };
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [version, setVersion] = useState(0);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry?.isIntersecting ?? false),
      { rootMargin: '120px' },
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return (
    <article data-testid="component-card" data-experiment={title} ref={ref} className={styles.card}>
      <header className={styles.cardHeader}>
        <h2>{title}</h2>
        <span>{tag}</span>
      </header>
      <div className={styles.preview} key={version}>
        {visible && !paused ? (
          children
        ) : (
          <button
            data-testid="component-card-resume"
            disabled={!paused}
            className={styles.resume}
            onClick={() => setPaused(false)}
          >
            {paused ? 'Resume this experiment' : 'Experiment loads as you approach'}
          </button>
        )}
      </div>
      <footer className={styles.cardFooter}>
        <span>{hint}</span>
        <div>
          <button
            data-testid="component-card-show-code"
            aria-label={`View ${title} source`}
            onClick={showCode}
          >
            <Code2 size={13} />
          </button>
          <button
            data-testid="component-card-set-paused"
            aria-label={`${paused ? 'Resume' : 'Pause'} ${title}`}
            onClick={() => setPaused(!paused)}
          >
            {paused ? <Play size={13} /> : <Pause size={13} />}
          </button>
          <button
            data-testid="component-card-button"
            aria-label={`Replay ${title}`}
            onClick={() => {
              setVersion((v) => v + 1);
              setPaused(false);
            }}
          >
            <RotateCcw size={13} />
          </button>
        </div>
      </footer>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title={`${title} / source`}
        description="The implementation used in this demo. Imports and stylesheet dependencies are shown in the source."
        wide
      >
        {code ? (
          <SourcePanel code={code} name={name} />
        ) : (
          <p role="status">
            {failed ? 'Could not load the source. Reopen to retry.' : 'Loading source…'}
          </p>
        )}
      </Dialog>
    </article>
  );
}
