import { useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Download } from 'lucide-react';
import { demos, type Demo } from '@/data/demos';
import { getAssetUrl } from '@/lib/assetUtils';
import { downloadBlob } from '@/lib/download';
import { readInitial, usePersistence, type Initial } from '@/hooks/useStoredState';
import { observation } from './observations';
import {
  criteria,
  empty,
  marks,
  rubric,
  status,
  validReviews,
  type Reviews,
  type Entry,
} from './model';
import css from './Review.module.css';

export function ResourceNav({ active }: { active: 'Components' | 'Design review' }) {
  return (
    <nav aria-label="Resources" className={css.nav} data-testid="resource-nav">
      <a data-testid="resource-home" href="#/">
        <ArrowLeft size={16} />
        Gallery
      </a>
      {(['Components', 'Design review'] as const).map((item) => (
        <a
          key={item}
          data-testid={item === 'Components' ? 'resource-components' : 'resource-review'}
          href={item === 'Components' ? '#/components' : '#/review'}
          aria-current={item === active ? 'page' : undefined}
        >
          {item}
        </a>
      ))}
    </nav>
  );
}
const sizes = [1440, 768, 390] as const;
function Comparison({ study, width }: { study: Demo; width: number }) {
  const [split, set] = useState(50),
    [both, compare] = useState(false),
    [missing, fail] = useState(false);
  const shot = (side: 'before' | 'after') => (
    <img
      data-testid={'shot-' + side}
      alt={study.title + ' ' + side + ' at ' + width + ' pixels'}
      src={getAssetUrl('/review/' + side + '/' + study.id + '-' + width + '.webp')}
      onError={() => fail(true)}
      style={!both && side === 'after' ? { clipPath: 'inset(0 0 0 ' + split + '%)' } : undefined}
    />
  );
  return (
    <div data-testid="comparison">
      <div className={css.legend}>
        <span>Before · 6b45242</span>
        <button data-testid="review-side" aria-pressed={both} onClick={() => compare(!both)}>
          Side by side
        </button>
        <span>After · local</span>
      </div>
      {missing ? (
        <p role="alert">Capture unavailable. Open the live study to inspect this view.</p>
      ) : (
        <div
          className={both ? css.pair : css.wipe}
          style={{ maxWidth: both ? width * 2 + 8 : width }}
        >
          {shot('before')}
          {shot('after')}
          {!both && (
            <>
              <i style={{ left: split + '%' }} aria-hidden />
              <input
                data-testid="review-wipe"
                aria-label="Before and after divider"
                type="range"
                min="0"
                max="100"
                value={split}
                onChange={(e) => set(e.target.valueAsNumber)}
              />
            </>
          )}
        </div>
      )}
    </div>
  );
}
// One review per tab. Keep only failed edits across hash-route changes.
const storageKey = 'browser-designs:reviews:v1';
let pending: { draft: Initial<Reviews>; index: number } | undefined;
function warnOnExit(event: BeforeUnloadEvent) {
  event.preventDefault();
  event.returnValue = true;
}
function remember(draft: Initial<Reviews> | undefined, index: number) {
  pending = draft ? { draft, index } : undefined;
  if (pending) window.addEventListener('beforeunload', warnOnExit);
  else window.removeEventListener('beforeunload', warnOnExit);
}

export function Review() {
  const [version, reset] = useState(0);
  return <ReviewEditor key={version} discard={() => reset((n) => n + 1)} />;
}

function ReviewEditor({ discard }: { discard: () => void }) {
  const [start] = useState(
    () => pending?.draft ?? readInitial<Reviews>(storageKey, {}, validReviews),
  );
  const [items, update] = useState(start.value);
  const [index, select] = useState(pending?.index ?? 0),
    [width, size] = useState<number>(1440),
    [error, fail] = useState(false);
  const demo = demos[index]!,
    entry = items[demo.id] ?? empty;
  const edit = (patch: Partial<Entry>) =>
    update((prev) => ({ ...prev, [demo.id]: { ...entry, ...patch } }));
  const done = demos.filter((d) => status(items[d.id]) === 'Reviewed').length;
  const saved = usePersistence(storageKey, start, items, (draft) => remember(draft, index));
  function exportNotes() {
    try {
      downloadBlob(
        new Blob(
          [
            JSON.stringify(
              { version: 1, baseline: '6b452421796cf2eec6091df4ae731dd366f3d9bb', reviews: items },
              null,
              2,
            ),
          ],
          { type: 'application/json' },
        ),
        'design-review.json',
      );
      fail(false);
    } catch {
      fail(true);
    }
  }
  return (
    <main data-testid="design-review" className={css.page}>
      <ResourceNav active="Design review" />
      <div className={css.title}>
        <h1>Design review</h1>
        <span>
          {done} / {demos.length} reviewed
        </span>
        <button data-testid="review-export" onClick={exportNotes}>
          <Download size={16} />
          Export JSON
        </button>
      </div>
      {error && <p role="alert">Export failed. Copy your notes before leaving.</p>}
      {!saved && (
        <div role="alert" data-testid="review-warning">
          Local storage is unavailable or changed elsewhere. Export your reviews before reloading.
          {(start.unsaved || items !== start.value) && (
            <button
              type="button"
              data-testid="review-discard"
              onClick={() => {
                if (!window.confirm('Discard unsaved reviews and reload the stored version?'))
                  return;
                remember(undefined, index);
                discard();
              }}
            >
              Discard draft and reload
            </button>
          )}
        </div>
      )}
      <div className={css.layout} data-testid="review-layout">
        <section aria-label="Study comparison" className={css.study}>
          <div className={css.switcher}>
            <select
              data-testid="review-study"
              aria-label="Study"
              value={index}
              onChange={(e) => select(Number(e.target.value))}
            >
              {demos.map((d, i) => (
                <option key={d.id} value={i}>
                  {String(i + 1).padStart(2, '0')} · {d.title}
                  {items[d.id] ? ' · ' + status(items[d.id]) : ''}
                </option>
              ))}
            </select>
            {[-1, 1].map((d) => (
              <button
                key={d}
                aria-label={d < 0 ? 'Previous study' : 'Next study'}
                data-testid={d < 0 ? 'review-prev' : 'review-next'}
                onClick={() => select((index + d + demos.length) % demos.length)}
              >
                {d < 0 ? <ArrowLeft size={16} /> : <ArrowRight size={16} />}
              </button>
            ))}
          </div>
          <div className={css.devices}>
            <div role="group" aria-label="Capture width">
              {sizes.map((n) => (
                <button
                  data-testid={'review-width-' + n}
                  key={n}
                  aria-pressed={n === width}
                  onClick={() => size(n)}
                >
                  {n} px
                </button>
              ))}
            </div>
            <a data-testid="review-live" href={'#' + demo.path} target="_blank" rel="noreferrer">
              Open study <ArrowUpRight size={16} />
            </a>
          </div>
          <Comparison key={demo.id + width} study={demo} width={width} />
          <p className={css.caption}>
            Reduced motion · First viewport · Artwork and live data can vary between captures.
          </p>
        </section>
        <section aria-label="Assessment" className={css.panel}>
          <h2>{demo.title}</h2>
          <p className={css.note}>{observation[demo.id]}</p>
          <div className={css.state}>
            <strong>Your review</strong>
            <span data-testid="review-status">{status(entry)}</span>
          </div>
          {criteria.map((c) => (
            <label key={c} className={css.row}>
              <span>
                {c}
                <small>{rubric[c]}</small>
              </span>
              <select
                data-testid={'review-' + c}
                value={entry.checks[c] ?? marks[0]}
                onChange={(e) =>
                  edit({ checks: { ...entry.checks, [c]: marks[e.currentTarget.selectedIndex]! } })
                }
              >
                {marks.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </label>
          ))}
          <label className={css.notes}>
            Notes
            <textarea
              data-testid="review-note"
              rows={3}
              value={entry.note}
              placeholder="What to keep or change…"
              onChange={(e) => edit({ note: e.target.value })}
            />
          </label>
          <small role="status">{saved ? 'Stored in this browser' : 'Unsaved changes'}</small>
        </section>
      </div>
    </main>
  );
}
