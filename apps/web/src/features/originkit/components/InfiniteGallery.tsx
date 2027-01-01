import { useReducedMotion } from '@/hooks/useReducedMotion';
import { getAssetUrl } from '@/lib/assetUtils';
import { useRef, useEffect, useState } from 'react';

const images = ['oasis', 'haven', 'lumen'].map((name) =>
  getAssetUrl('/assets/' + name + '_bg.webp'),
);
export function InfiniteGallery() {
  const still = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [manual, takeControl] = useState(false);
  function pause() {
    takeControl(true);
  }
  useEffect(() => {
    const reel = ref.current;
    if (!reel || manual || still) return;
    // Use one coordinate space for both automatic and native scrolling.
    const cycle = reel.firstElementChild!.getBoundingClientRect().width;
    if (!cycle) return;
    let prev = performance.now(),
      x = reel.scrollLeft,
      frame = 0;
    function tick(now: number) {
      x = (x + (Math.min(64, Math.max(0, now - prev)) * cycle) / 10000) % cycle;
      prev = now;
      reel!.scrollLeft = x;
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [manual, still]);
  return (
    <div
      ref={ref}
      data-testid="infinite-gallery"
      tabIndex={0}
      role="region"
      aria-label="Landscape reel"
      onFocus={pause}
      onWheel={pause}
      onPointerDown={pause}
      style={{
        width: '100%',
        overflowX: 'auto',
        scrollbarWidth: 'thin',
        display: 'flex',
        paddingBlock: 16,
      }}
    >
      {[0, 1, 2].map((copy) => (
        <div key={copy} style={{ display: 'flex', gap: 16, paddingRight: 16, flexShrink: 0 }}>
          {images.map((src) => (
            <img
              key={src}
              src={src}
              alt=""
              draggable={false}
              style={{ width: 150, height: 200, objectFit: 'cover', borderRadius: 12 }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
