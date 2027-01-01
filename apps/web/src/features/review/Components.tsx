import { useEffect, useState } from 'react';
import { Example } from './Example';
import { SourcePanel } from '../originkit/SourcePanel';
import { downloadBlob } from '@/lib/download';
import { collectSource, dependencies, files, group, groups, readFile } from './catalog';
import { ResourceNav } from './Review';
import page from './Review.module.css';
import css from './Components.module.css';
const suggestions: Record<string, string> = {
  UI: 'Start with the component and its CSS module. Check design tokens, focus and disabled states in the destination app.',
  Motion:
    'Keep pointer coordinates local. Test an interruption, offscreen cleanup and the reduced-motion frame.',
  Gallery:
    'Adapt the catalogue, routes and storage keys together. Check bookmarks and keyboard focus after filtering.',
  Illustration:
    'Replace illustration assets with yours. Keep the crop, alternative text and mobile layout together.',
  'Hooks & utilities':
    'Adapt validators and storage keys before use. Exercise failure and conflicting writes in the destination app.',
  Studies:
    'Follow imports into the UI and rendering helpers. Replace brand copy and art. Test a narrow layout and a slow device.',
  Styles:
    'Keep CSS module names aligned with the importing component. Review global resets, variables and font licenses.',
};
function SourceBundle({ file }: { file: string }) {
  const [message, status] = useState(''),
    [busy, setBusy] = useState(false);
  async function save() {
    setBusy(true);
    status('');
    try {
      const bundle = await collectSource(file);
      downloadBlob(
        new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' }),
        file.split('/').pop() + '-source.json',
      );
      status(
        Object.keys(bundle.files).length +
          ' source files in JSON. Review runtime assets separately.',
      );
    } catch {
      status('Could not collect all imports. Retry or download individual files.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <div data-testid="source-bundle">
      <button data-testid="source-bundle-save" disabled={busy} onClick={save}>
        {busy ? 'Collecting files…' : 'Download with local imports (JSON)'}
      </button>
      <small role="status">{message}</small>
    </div>
  );
}

export function Components() {
  const [query, search] = useState(''),
    [filter, choose] = useState<string>('UI');
  const [file, select] = useState('components/ui/Button.tsx'),
    [result, show] = useState<{ file: string; code: string } | null>(null),
    [retry, refresh] = useState(0);
  const [history, remember] = useState<string[]>([]);
  const matches = files.filter(
    (f) => (!filter || group(f) === filter) && f.toLowerCase().includes(query.toLowerCase().trim()),
  );
  useEffect(() => {
    let active = true;
    readFile(file)
      .then((code) => {
        if (active) show({ file, code });
      })
      .catch(() => {
        if (active) show({ file, code: '' });
      });
    return () => {
      active = false;
    };
  }, [file, retry]);
  const source = result?.file === file ? result.code : undefined;
  const deps = dependencies(file, source ?? '');
  return (
    <main data-testid="component-library" className={page.page}>
      <ResourceNav active="Components" />
      <div className={page.title}>
        <h1>Components</h1>
        <span>{files.length} source files · React & TypeScript</span>
      </div>
      <div className={css.browser}>
        <section aria-label="Files" className={css.list}>
          <input
            data-testid="files-query"
            type="search"
            aria-label="Find source files"
            placeholder="Search all files…"
            value={query}
            onChange={(e) => {
              search(e.target.value);
              choose('');
            }}
          />
          <select
            data-testid="files-group"
            aria-label="Source group"
            value={filter}
            onChange={(e) => {
              choose(e.target.value);
              search('');
            }}
          >
            <option value="">All files</option>
            {groups.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
          <div>
            {matches.map((f) => (
              <button
                key={f}
                data-testid="source-file"
                data-file={f}
                aria-pressed={file === f}
                onClick={() => {
                  remember([]);
                  select(f);
                }}
              >
                {f.split('/').pop()}
                <small>{f.slice(0, f.lastIndexOf('/'))}</small>
              </button>
            ))}
            {!matches.length && <p role="status">No matching files</p>}
          </div>
        </section>
        <section aria-label="Source" className={css.detail}>
          <div className={css.path}>
            {history.length > 0 && (
              <button
                data-testid="files-back"
                onClick={() => {
                  select(history.at(-1)!);
                  remember(history.slice(0, -1));
                }}
              >
                ← Back
              </button>
            )}
            <strong>src/{file}</strong>
          </div>
          {group(file) === 'UI' && <Example key={file} file={file} />}
          <p>{suggestions[group(file)]} Resolve @/ to src/ or use relative imports.</p>
          {source === undefined ? (
            <p role="status">Loading source…</p>
          ) : source === '' ? (
            <button
              data-testid="files-retry"
              onClick={() => {
                show(null);
                refresh(retry + 1);
              }}
            >
              Retry loading
            </button>
          ) : (
            <>
              {deps.external.length > 0 && <p>Packages · {deps.external.join(', ')}</p>}
              {deps.local.length > 0 && (
                <div className={css.links}>
                  <b>Local imports</b>
                  {deps.local.map((path) => (
                    <button
                      key={path}
                      title={path}
                      data-testid="source-import"
                      onClick={() => {
                        remember([...history, file]);
                        select(path);
                      }}
                    >
                      {path.split('/').pop()}
                    </button>
                  ))}
                </div>
              )}
              {deps.assets.length > 0 && (
                <details>
                  <summary data-testid="source-assets">
                    Asset references ({deps.assets.length})
                  </summary>
                  {deps.assets.map((path) => (
                    <p key={path}>{path}</p>
                  ))}
                </details>
              )}
              {deps.unresolved.length > 0 && (
                <p>Check in repository · {deps.unresolved.join(', ')}</p>
              )}
              <SourceBundle key={file + '-bundle'} file={file} />
              <div id="component-source">
                <SourcePanel key={file} name={file.split('/').pop()!} code={source} />
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
