import { useState } from 'react';
import styles from './OriginKitLanding.module.css';

import { AxisCursor } from './components/AxisCursor';
import { ClickEffects } from './components/ClickEffects';
import { ComponentCard } from './components/ComponentCard';
import { CoverflowCarousel } from './components/CoverflowCarousel';
import { DirectionHover } from './components/DirectionHover';
import { DotMatrix } from './components/DotMatrix';
import { Globe } from './components/Globe';
import { ImageRipple } from './components/ImageRipple';
import { InfiniteGallery } from './components/InfiniteGallery';
import { KineticGrid } from './components/KineticGrid';
import { LiquidDistortion } from './components/LiquidDistortion';
import { MagneticCarousel } from './components/MagneticCarousel';
import { MeshHover } from './components/MeshHover';
import { ParticleSphere } from './components/ParticleSphere';
import { PixelCard } from './components/PixelCard';
import { PixelDrift } from './components/PixelDrift';
import { PixelUnfold } from './components/PixelUnfold';
import { PrismGrid } from './components/PrismGrid';
import { ReactiveGrid } from './components/ReactiveGrid';
import { Snowfall } from './components/Snowfall';
import { SpinImage } from './components/SpinImage';
import { SpiralImages } from './components/SpiralImages';
import { TextMorph } from './components/TextMorph';
import { UserCursor } from './components/UserCursor';

import { Workbench } from './Workbench';
const triggers = ['All', 'Hover', 'Click', 'Drag', 'Scroll', 'Entrance', 'Loop'];
const experiments = [
  {
    title: 'Mesh Hover',
    category: 'Interactive',
    Component: MeshHover,
    triggers: ['Hover'],
    hint: 'Move across the mesh',
  },
  {
    title: 'Infinite Gallery',
    category: 'Carousel',
    Component: InfiniteGallery,
    triggers: ['Scroll', 'Loop'],
    hint: 'Scroll through the reel',
  },
  {
    title: 'Kinetic Grid',
    category: 'Layout',
    Component: KineticGrid,
    triggers: ['Hover'],
    hint: 'Sweep over the tiles',
  },
  {
    title: 'Text Morph',
    category: 'Typography',
    Component: TextMorph,
    triggers: ['Entrance', 'Loop'],
    hint: 'Watch words enter',
  },
  {
    title: 'Spiral Images',
    category: '3D',
    Component: SpiralImages,
    triggers: ['Loop'],
    hint: 'Watch the orbit',
  },
  {
    title: 'Particle Sphere',
    category: 'WebGL',
    Component: ParticleSphere,
    triggers: ['Loop'],
    hint: 'Watch the sphere',
  },
  {
    title: 'User Cursor',
    category: 'Interaction',
    Component: UserCursor,
    triggers: ['Hover'],
    hint: 'Move inside the frame',
  },
  {
    title: 'Pixel Drift',
    category: 'Framer Motion',
    Component: PixelDrift,
    triggers: ['Hover', 'Loop'],
    hint: 'Trace over the pixels',
  },
  {
    title: 'Globe',
    category: 'WebGL',
    Component: Globe,
    triggers: ['Loop'],
    hint: 'Watch the globe',
  },
  {
    title: 'Coverflow Carousel',
    category: 'Carousel',
    Component: CoverflowCarousel,
    triggers: ['Click', 'Drag'],
    hint: 'Drag or use arrow keys',
  },
  {
    title: 'Spin Image',
    category: 'Hover',
    Component: SpinImage,
    triggers: ['Hover'],
    hint: 'Move over the image',
  },
  {
    title: 'Magnetic Carousel',
    category: 'Physics',
    Component: MagneticCarousel,
    triggers: ['Hover'],
    hint: 'Hover across the strip',
  },
  {
    title: 'Pixel Card',
    category: 'Reveal',
    Component: PixelCard,
    triggers: ['Hover'],
    hint: 'Hover to reveal',
  },
  {
    title: 'Direction Hover',
    category: 'Button',
    Component: DirectionHover,
    triggers: ['Hover'],
    hint: 'Enter from any edge',
  },
  {
    title: 'Click Effects',
    category: 'Interaction',
    Component: ClickEffects,
    triggers: ['Click'],
    hint: 'Tap in the frame',
  },
  {
    title: 'Dot Matrix',
    category: 'Hover',
    Component: DotMatrix,
    triggers: ['Hover'],
    hint: 'Move over the dots',
  },
  {
    title: 'Snowfall',
    category: 'Particles',
    Component: Snowfall,
    triggers: ['Loop'],
    hint: 'Watch the flakes fall',
  },
  {
    title: 'Reactive Grid',
    category: 'Layout',
    Component: ReactiveGrid,
    triggers: ['Hover'],
    hint: 'Brush across the grid',
  },
  {
    title: 'Axis Cursor',
    category: 'Interaction',
    Component: AxisCursor,
    triggers: ['Hover'],
    hint: 'Move along either axis',
  },
  {
    title: 'Prism Grid',
    category: 'Glassmorphism',
    Component: PrismGrid,
    triggers: ['Hover'],
    hint: 'Move over the panes',
  },
  {
    title: 'Liquid Distortion',
    category: 'SVG Filters',
    Component: LiquidDistortion,
    triggers: ['Hover'],
    hint: 'Trace over the image',
  },
  {
    title: 'Pixel Unfold',
    category: 'Framer Motion',
    Component: PixelUnfold,
    triggers: ['Hover'],
    hint: 'Hover to unfold',
  },
  {
    title: 'Image Ripple',
    category: 'Interaction',
    Component: ImageRipple,
    triggers: ['Click'],
    hint: 'Tap to send a wave',
  },
];
function CompareExperiments() {
  const [pair, choose] = useState([0, 2]);
  const [version, restart] = useState(0);
  return (
    <section
      className={styles.pairs}
      data-testid="experiment-pair"
      aria-label="Compare two experiments"
    >
      <div className={styles.grid} key={version}>
        {pair.map((index, i) => {
          const { title, hint, Component, triggers } = experiments[index]!;
          return (
            <div key={i}>
              <label>
                {i === 0 ? 'A' : 'B'}
                <select
                  data-testid={'compare-choice-' + i}
                  value={index}
                  onChange={(e) =>
                    choose(pair.map((v, j) => (j === i ? Number(e.target.value) : v)))
                  }
                >
                  {experiments.map((option, n) => (
                    <option key={option.title} value={n}>
                      {option.title}
                    </option>
                  ))}
                </select>
              </label>
              <ComponentCard key={title} title={title} hint={hint} tag={triggers.join(' / ')}>
                <Component />
              </ComponentCard>
            </div>
          );
        })}
      </div>
      <button data-testid="replay-both" onClick={() => restart((v) => v + 1)}>
        Replay both
      </button>
    </section>
  );
}
export function OriginKitLanding() {
  const [comparing, compare] = useState(false);
  const [query, search] = useState(''),
    [trigger, filter] = useState('All');
  const filtered = experiments.filter(
    (item) =>
      (trigger === 'All' || item.triggers.includes(trigger)) &&
      [item.title, item.category, ...item.triggers]
        .join(' ')
        .toLowerCase()
        .includes(query.toLowerCase().trim()),
  );
  return (
    <main data-testid="origin-kit-landing" className={styles.container}>
      <header className={styles.header}>
        <h1>
          Motion Library <sup>2.0</sup>
        </h1>
        <p>
          Compare a spring with a timed curve. Reverse mid-flight to see how each handles momentum.
        </p>
      </header>
      <Workbench />
      <section aria-label="Motion experiments" className={styles.catalog}>
        <div className={styles.line}>
          <h2>
            Experiments{' '}
            <span aria-live="polite">
              {comparing ? '2' : filtered.length} / {experiments.length}
            </span>
          </h2>
          {!comparing && (
            <input
              aria-label="Search motion experiments"
              data-testid="origin-kit-landing-query"
              type="search"
              placeholder="Find an interaction…"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
          )}
          <button
            data-testid="compare-experiments"
            aria-pressed={comparing}
            onClick={() => compare(!comparing)}
          >
            {comparing ? 'Back to all experiments' : 'Compare two'}
          </button>
        </div>
        {comparing ? (
          <CompareExperiments />
        ) : (
          <>
            {' '}
            <div role="group" aria-label="Trigger" className={styles.filters}>
              {triggers.map((t) => (
                <button
                  key={t}
                  data-testid={'trigger-' + t.toLowerCase()}
                  aria-pressed={trigger === t}
                  onClick={() => filter(t)}
                >
                  {t}
                </button>
              ))}
            </div>
            <div className={styles.grid}>
              {filtered.map(({ title, hint, Component, triggers }) => (
                <ComponentCard key={title} title={title} hint={hint} tag={triggers.join(' / ')}>
                  <Component />
                </ComponentCard>
              ))}
            </div>
            {!filtered.length && (
              <p role="status">
                No experiments match.{' '}
                <button
                  data-testid="motion-clear"
                  onClick={() => {
                    search('');
                    filter('All');
                  }}
                >
                  Clear filters
                </button>
              </p>
            )}
          </>
        )}{' '}
      </section>
    </main>
  );
}
