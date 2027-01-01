import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, Pause, Play, RotateCcw, Gauge } from 'lucide-react';
import { mountViewport, type Viewport } from './viewport';
import type { SceneFactory } from './types';
import legacy from './Spatial.module.css';
import stage from './Stage.module.css';

export function SpatialCanvas<S>({
  factory,
  settings,
  name,
  kind,
  mode = 'classic',
}: {
  factory: SceneFactory<S>;
  settings: S;
  name: string;
  kind: string;
  mode?: 'classic' | 'orbit' | 'fixed';
}) {
  const styles = mode === 'classic' ? legacy : stage;
  const [economy, setEconomy] = useState(false);
  const host = useRef<HTMLDivElement>(null),
    current = useRef(settings),
    controls = useRef<Viewport | null>(null);
  const reduced = useReducedMotion(),
    [paused, setPaused] = useState(false),
    [status, setStatus] = useState('loading'),
    [retry, setRetry] = useState(0),
    [message, setMessage] = useState('');
  const still = !!reduced || paused;
  useEffect(() => {
    current.current = settings;
    controls.current?.paint();
  }, [settings]);
  useEffect(() => {
    const el = host.current;
    if (!el) return;

    setStatus('loading');
    try {
      const view = mountViewport(
        el,
        factory,
        () => current.current,
        name,
        kind,
        mode !== 'fixed',
        setStatus,
      );
      controls.current = view;
      setStatus('ready');
      return () => {
        view.dispose();
        controls.current = null;
      };
    } catch (error) {
      console.warn('Scene initialization failed', error);
      setStatus('unavailable');
    }
  }, [factory, kind, name, mode, retry]);
  useEffect(() => {
    if (status === 'ready') controls.current?.quality(economy);
  }, [economy, status, retry]);
  useEffect(() => {
    if (status === 'ready') controls.current?.sync(still);
  }, [still, status, retry]);
  const ready = status === 'ready';
  return (
    <div
      data-testid="spatial-canvas"
      className={styles.viewer}
      data-viewer={kind}
      data-status={status}
    >
      <div ref={host} className={styles.canvasHost} data-canvas-host aria-hidden={!ready} />
      {!ready && (
        <div className={styles.fallback} role="status">
          <svg viewBox="0 0 200 180" aria-hidden="true">
            <path
              d="M100 15 185 60v65l-85 45-85-45V60Z M15 60l85 45 85-45M100 105v65"
              fill="none"
              stroke="currentColor"
            />
            <circle cx="100" cy="85" r="34" fill="none" stroke="currentColor" />
          </svg>
          <p>
            {status === 'loading'
              ? 'Setting the scene…'
              : status === 'lost'
                ? 'The 3D view was interrupted.'
                : '3D isn’t available in this browser.'}
          </p>
          {status !== 'loading' && (
            <>
              {mode === 'classic' && <span>You can still explore the design details below.</span>}
              <button data-testid="spatial-canvas-set-retry" onClick={() => setRetry(retry + 1)}>
                Retry 3D view
              </button>
            </>
          )}
        </div>
      )}
      {mode === 'classic' && (
        <div className={styles.viewCaption}>
          <span>DRAG SIDEWAYS TO EXPLORE</span>
          <span>
            LIVE 3D /{' '}
            {kind === 'luma' ? 'OBJECT 01' : kind === 'archipelago' ? 'FIELD NOTES' : 'STUDY 034'}
          </span>
        </div>
      )}
      <div className={styles.viewTools} role="group" aria-label="3D view controls">
        {mode !== 'fixed' && (
          <>
            <button
              data-testid="spatial-canvas-rotate-left"
              disabled={!ready}
              aria-label="Rotate left"
              title="Rotate left"
              onClick={() => controls.current?.rotate(-0.35)}
            >
              <ChevronLeft size={16} />
            </button>
            <button
              data-testid="spatial-canvas-rotate-right"
              disabled={!ready}
              aria-label="Rotate right"
              title="Rotate right"
              onClick={() => controls.current?.rotate(0.35)}
            >
              <ChevronRight size={16} />
            </button>
            <button
              data-testid="spatial-canvas-reset-view"
              disabled={!ready}
              aria-label="Reset view"
              title="Reset view"
              onClick={() => controls.current?.reset()}
            >
              <RotateCcw size={14} />
            </button>
          </>
        )}
        {mode !== 'classic' && (
          <button
            data-testid="spatial-canvas-low-resolution"
            disabled={!ready}
            title="Low resolution"
            aria-label="Low resolution"
            aria-pressed={economy}
            onClick={() => setEconomy(!economy)}
          >
            <Gauge size={16} />
          </button>
        )}
        <button
          data-testid="spatial-canvas-set-paused"
          disabled={!ready || !!reduced}
          title={reduced ? 'Reduced motion' : paused ? 'Resume' : 'Pause'}
          aria-pressed={still}
          onClick={() => setPaused(!paused)}
        >
          {still ? <Play size={13} /> : <Pause size={13} />}
          <span>{reduced ? 'Reduced motion' : paused ? 'Resume' : 'Pause'}</span>
        </button>
        <button
          data-testid="spatial-canvas-button"
          disabled={!ready}
          title="Save view"
          onClick={async () => {
            try {
              await controls.current?.save();
              setMessage('View saved as PNG.');
            } catch {
              setMessage('Could not save this view. Please retry.');
            }
          }}
        >
          <Download size={14} />
          <span>Save view</span>
        </button>
      </div>
      <p className={styles.status} role="status">
        {message}
      </p>
    </div>
  );
}
