import { DraftRecovery } from '@/components/ui/DraftRecovery';
import styles from '@/components/gallery/Gallery.module.css';
import { GalleryCard } from '@/components/gallery/GalleryCard';
import { initialFilters, useGallery } from '@/components/gallery/GalleryState';
import { categories, filterDemos, intents, type Intent } from '@/data/demos';
import {
  ArrowUpRight,
  ArrowUp,
  Bookmark,
  ChevronDown,
  Grid2X2,
  List,
  Search,
  Shuffle,
  X,
} from 'lucide-react';
import { useNavigate } from '@tanstack/react-router';
import { useRef, useLayoutEffect } from 'react';

export function HomePage() {
  const { filters, setFilters, list, setList, saved, persisted, recovery } = useGallery();
  const { query, category, intent, savedOnly } = filters;
  const navigate = useNavigate();
  const search = useRef<HTMLInputElement>(null);
  const matches = filterDemos(query, 'All', intent).filter(
    (demo) => !savedOnly || saved.includes(demo.id),
  );
  const results =
    category === 'All' ? matches : matches.filter((demo) => demo.category === category);
  const removed = useRef<number | null>(null);
  const listing = useRef<HTMLElement>(null);
  const showAll = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    if (removed.current === null) return;
    const index = Math.min(removed.current, results.length - 1);
    removed.current = null;
    const next = listing.current?.querySelectorAll<HTMLButtonElement>(
      '[data-testid="gallery-card-toggle-saved"]',
    )[index];
    (next ?? showAll.current)?.focus();
  }, [results]);
  const noSaved = savedOnly && saved.length === 0;
  const reset = () => setFilters(initialFilters);

  return (
    <div data-testid="home-page" className={styles.gallery}>
      <header className={styles.topbar}>
        <a data-testid="gallery-home" href="#/" className={styles.wordmark} onClick={reset}>
          <span aria-hidden="true" className={styles.mark} />
          Browser Designs
        </a>
        <nav aria-label="Collection">
          <button
            data-testid="home-page-set-filters"
            aria-pressed={savedOnly}
            onClick={() => setFilters({ ...initialFilters, savedOnly: !savedOnly })}
          >
            <Bookmark size={17} fill={savedOnly ? 'currentColor' : 'none'} />
            Saved <span>{saved.length}</span>
          </button>
          <button
            data-testid="home-page-navigate"
            className={styles.random}
            disabled={!results.length}
            title="Open a random result"
            onClick={() =>
              navigate({ to: results[Math.floor(Math.random() * results.length)]!.path })
            }
          >
            <Shuffle size={16} /> <span>Surprise me</span>
          </button>
        </nav>
      </header>
      <main>
        <div className={styles.intro}>
          <div>
            <h1>
              {savedOnly ? 'Saved designs' : 'Design index'}
              <sup aria-hidden="true">{results.length}</sup>
            </h1>
            <p>
              {savedOnly
                ? 'Your shortlist on this device.'
                : 'A collection of interactive websites, tools and motion studies.'}
            </p>
            <nav aria-label="Resources" className={styles.resources}>
              <a href="#/components" data-testid="gallery-components">
                Component library <ArrowUpRight size={15} />
              </a>
              <a href="#/review" data-testid="gallery-review">
                Design review <ArrowUpRight size={15} />
              </a>
            </nav>
          </div>
          <div className={styles.search}>
            <Search size={18} />
            <input
              data-testid="home-page-search-designs"
              ref={search}
              value={query}
              onChange={(e) => setFilters({ ...filters, query: e.target.value })}
              aria-label="Search designs"
              placeholder="Search designs"
              type="search"
            />
            {query && (
              <button
                data-testid="home-page-clear-search"
                aria-label="Clear search"
                onClick={() => {
                  setFilters({ ...filters, query: '' });
                  search.current?.focus();
                }}
              >
                <X size={17} />
              </button>
            )}
          </div>
        </div>
        <div className={styles.toolbar}>
          <div className={styles.filters} role="group" aria-label="Filter by category">
            {categories.map((item) => (
              <button
                data-testid="home-page-set-filters"
                key={item}
                aria-pressed={category === item}
                onClick={() => setFilters({ ...filters, category: item })}
              >
                {item}
                <span>
                  {item === 'All'
                    ? matches.length
                    : matches.filter((d) => d.category === item).length}
                </span>
              </button>
            ))}
          </div>
          <div className={styles.options}>
            <label className={styles.intent}>
              <select
                data-testid="home-page-what-would-you-like-to-do"
                aria-label="What would you like to do?"
                value={intent}
                onChange={(e) => setFilters({ ...filters, intent: e.target.value as Intent })}
              >
                {intents.map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
              <ChevronDown size={15} />
            </label>
            <div className={styles.views} role="group" aria-label="Layout">
              <button
                data-testid="home-page-grid-view"
                aria-label="Grid view"
                aria-pressed={!list}
                onClick={() => setList(false)}
              >
                <Grid2X2 size={17} />
              </button>
              <button
                data-testid="home-page-list-view"
                aria-label="List view"
                aria-pressed={list}
                onClick={() => setList(true)}
              >
                <List size={19} />
              </button>
            </div>
          </div>
        </div>
        <section ref={listing} aria-label="Designs">
          <h2 className="sr-only">Designs</h2>
          <p className="sr-only" role="status">
            {results.length} designs
          </p>
          {!persisted && (
            <div className={styles.storage}>
              {recovery.dirty ? (
                <DraftRecovery
                  name="bookmarks"
                  label="Saved designs"
                  value={saved}
                  includes="all bookmarked study IDs"
                  onDiscard={recovery.discard}
                />
              ) : (
                <p role="status" data-testid="gallery-storage">
                  Saved designs could not be loaded. Changes may only last in this tab.
                </p>
              )}
            </div>
          )}
          <div className={list ? styles.list : styles.grid}>
            {results.map((demo, i) => (
              <GalleryCard
                key={demo.id}
                demo={demo}
                priority={i === 0}
                onRemove={() => {
                  if (savedOnly) removed.current = i;
                }}
              />
            ))}
          </div>
          {!results.length && (
            <div className={styles.empty}>
              <h3>{noSaved ? 'No saved designs yet' : 'No designs found'}</h3>
              <p>
                {noSaved
                  ? 'Use the bookmark beside a design to keep it here.'
                  : 'Try a different search or clear your filters.'}
              </p>
              <button ref={showAll} data-testid="home-page-reset" onClick={reset}>
                Show all designs
              </button>
            </div>
          )}
        </section>
      </main>
      <footer className={styles.footer}>
        <span>Browser Designs</span>
        <button
          data-testid="home-page-back-to-top"
          onClick={() => {
            document.getElementById('demo-content')?.focus({ preventScroll: true });
            window.scrollTo({ top: 0 });
          }}
        >
          Back to top <ArrowUp size={16} />
        </button>
      </footer>
    </div>
  );
}
