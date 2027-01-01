import type { ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';
import styles from './Spatial.module.css';
export function SpatialHeader({
  brand,
  edition,
  children,
}: {
  brand: string;
  edition: string;
  children?: ReactNode;
}) {
  return (
    <header data-testid="spatial-header" className={styles.header}>
      <a data-testid="spatial-gallery" href="#/" className={styles.brand}>
        {brand}
        <span>®</span>
      </a>
      <span className={styles.edition}>{edition}</span>
      {children}
    </header>
  );
}
export function SpatialFooter({
  title,
  text,
  next,
  nextTitle,
  children,
}: {
  title: string;
  text: string;
  next: string;
  nextTitle: string;
  children?: ReactNode;
}) {
  return (
    <section data-testid="spatial-footer" className={styles.notes} id="design-notes">
      <div>
        <p className={styles.eyebrow}>THE IDEA, IN DETAIL</p>
        <h2>{title}</h2>
        <p>{text}</p>
      </div>
      <div className={styles.noteDetails}>
        {children}
        <a data-testid="spatial-next" href={`#/${next}`}>
          Next experiment: {nextTitle}
          <ArrowUpRight size={17} />
        </a>
      </div>
    </section>
  );
}
