import type { Demo } from '@/data/demos';
import { getAssetUrl } from '@/lib/assetUtils';
import { Link } from '@tanstack/react-router';
import { Bookmark, ArrowUpRight } from 'lucide-react';
import { useGallery } from './GalleryState';
import styles from './Gallery.module.css';

export function GalleryCard({
  demo,
  priority,
  onRemove,
}: {
  demo: Demo;
  priority: boolean;
  onRemove: () => void;
}) {
  const { saved, toggleSaved, list } = useGallery();
  const selected = saved.includes(demo.id);
  const preview = getAssetUrl(demo.preview);
  return (
    <article data-demo={demo.id} data-testid="gallery-card" className={styles.card}>
      <Link
        data-testid="gallery-card-link"
        to={demo.path}
        className={styles.cardLink}
        aria-label={demo.title}
      >
        <div className={styles.preview}>
          <img
            src={preview}
            alt=""
            loading={priority ? 'eager' : 'lazy'}
            srcSet={`${getAssetUrl('/previews/small/' + demo.id + '.webp')} 480w, ${preview} 960w`}
            sizes={
              list
                ? '112px'
                : '(max-width: 640px) 94vw, (max-width: 1000px) 46vw, (max-width: 1600px) 30vw, 480px'
            }
            decoding="async"
            width={960}
            height={635}
          />
          <span className={styles.open}>
            <ArrowUpRight size={22} />
          </span>
        </div>
        <div className={styles.caption}>
          <h3>{demo.title}</h3>
          <span>{demo.medium}</span>
        </div>
        <p>{demo.description}</p>
      </Link>
      <button
        data-testid="gallery-card-toggle-saved"
        aria-pressed={selected}
        aria-label={`Save ${demo.title}`}
        title={selected ? 'Remove from saved' : 'Save design'}
        onClick={() => {
          if (selected) onRemove();
          toggleSaved(demo.id);
        }}
        className={styles.bookmark}
      >
        <Bookmark size={19} fill={selected ? 'currentColor' : 'none'} />
      </button>
    </article>
  );
}
