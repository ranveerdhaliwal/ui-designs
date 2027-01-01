import { demos } from '@/data/demos';
import { Link, Outlet, useLocation } from '@tanstack/react-router';
import { ArrowLeft, ArrowRight, Grid2X2 } from 'lucide-react';
import { useEffect } from 'react';
import { GalleryProvider } from './GalleryState';
import styles from './Gallery.module.css';
export function DemoShell() {
  const { pathname } = useLocation();
  const index = demos.findIndex((demo) => demo.path === pathname);
  const demo = demos[index];
  useEffect(() => {
    document.title = demo
      ? `${demo.title} / Browser Designs`
      : pathname === '/review'
        ? 'Design review / Browser Designs'
        : pathname === '/components'
          ? 'Components / Browser Designs'
          : 'Browser Designs / An independent interface collection';
  }, [demo, pathname]);
  return (
    <>
      <a
        data-testid="demo-shell"
        className="skip-link"
        href="#demo-content"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById('demo-content')?.focus();
        }}
      >
        Skip to content
      </a>
      {demo && (
        <header className={styles.demoBar}>
          <Link data-testid="demo-home" to="/" className={styles.homeLink}>
            <Grid2X2 size={15} /> <span>Browser Designs</span>
          </Link>
          <span className={styles.demoName}>{demo.title}</span>
          <nav aria-label="Browse demos">
            <Link
              to={demos[(index - 1 + demos.length) % demos.length]!.path}
              data-testid="demo-prev"
              aria-label="Previous demo"
            >
              <ArrowLeft size={16} />
            </Link>
            <span>
              {String(index + 1).padStart(2, '0')} / {demos.length}
            </span>
            <Link
              to={demos[(index + 1) % demos.length]!.path}
              data-testid="demo-next"
              aria-label="Next demo"
            >
              <ArrowRight size={16} />
            </Link>
          </nav>
        </header>
      )}
      <div
        data-testid="demo-content"
        id="demo-content"
        tabIndex={-1}
        className={demo ? styles.demoContent : undefined}
      >
        <GalleryProvider>
          <Outlet />
        </GalleryProvider>
      </div>
    </>
  );
}
export function RouteError({ reset }: { reset?: () => void }) {
  return (
    <main data-testid="route-error" className="route-message">
      <h1>This study couldn’t open.</h1>
      <p>Try again, or explore another design.</p>
      <button data-testid="route-error-reset" type="button" onClick={reset}>
        Try again
      </button>
      <Link data-testid="route-error-home" to="/">
        Return to gallery
      </Link>
    </main>
  );
}
export function RouteNotFound() {
  return (
    <main data-testid="route-not-found" className="route-message">
      <h1>That study isn’t in the collection.</h1>
      <Link data-testid="route-missing-home" to="/">
        Browse all designs
      </Link>
    </main>
  );
}
