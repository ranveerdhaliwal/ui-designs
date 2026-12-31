import { useState } from 'react';
import { Shuffle } from 'lucide-react';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Slider } from '@/components/ui/Slider';
import { SpatialCanvas } from './SpatialCanvas';
import { SpatialHeader, SpatialFooter } from './SpatialChrome';
import { createIsland } from './islandScene';
import { defaultSettings } from './types';
import styles from './Spatial.module.css';
export function Archipelago() {
  const [seed, setSeed] = useState(7),
    [tide, setTide] = useState(25),
    [light, setLight] = useState('day');
  return (
    <main
      data-testid="archipelago"
      className={`${styles.page} ${styles.island}`}
      data-spatial-page="archipelago"
    >
      <SpatialHeader brand="Archipelago" edition="FIELD NOTES FROM NOWHERE">
        <span className={styles.headerTag}>EXPEDITION {String(seed).padStart(3, '0')}</span>
      </SpatialHeader>
      <section className={styles.islandHero}>
        <div className={styles.islandCopy}>
          <p className={styles.eyebrow}>A SMALL ESCAPE / NO TICKET REQUIRED</p>
          <h1>
            Nowhere
            <br />
            to <em>be.</em>
          </h1>
          <p className={styles.intro}>
            A whole little world, with nothing on the itinerary. Find a shoreline. Watch the water.
            Stay a while.
          </p>
          <span className={styles.coordinates}>
            IMAGINARY COORDINATES
            <br />
            NOT ON ANY MAP
          </span>
        </div>
        <SpatialCanvas
          factory={createIsland}
          settings={{ ...defaultSettings, seed, tide, night: light === 'evening' }}
          name="A miniature forested island with mountains, a cabin, moving clouds and animated turquoise water"
          kind="archipelago"
        />
      </section>
      <section className={styles.islandControls} aria-label="Shape your island">
        <div>
          <p className={styles.eyebrow}>FIND YOUR OWN NOWHERE</p>
          <button
            data-testid="archipelago-set-seed"
            className={styles.primary}
            onClick={() => setSeed(seed + 1)}
          >
            <Shuffle size={16} />
            Discover another island
          </button>
          <p role="status">
            Expedition {String(seed).padStart(3, '0')} · a new terrain, the same quiet.
          </p>
        </div>
        <div>
          <p className={styles.controlTitle}>TIME OF DAY</p>
          <SegmentedControl
            label="Island lighting"
            value={light}
            onChange={setLight}
            options={[
              { value: 'day', label: 'Daylight' },
              { value: 'evening', label: 'Evening' },
            ]}
          />
        </div>
        <Slider
          label="Tide level"
          min={0}
          max={100}
          value={tide}
          onChange={setTide}
          formatValue={(v) => `${v}%`}
          className={styles.slider}
        />
      </section>
      <SpatialFooter
        title="The world can wait."
        text="Every expedition rearranges the mountains and forest. Let the tide reach the shore, switch to evening, or turn the island to find its tiny cabin. No two expeditions share quite the same terrain."
        next="resonance"
        nextTitle="Resonance"
      >
        <dl>
          <div>
            <dt>Destination</dt>
            <dd>Somewhere imagined</dd>
          </div>
          <div>
            <dt>Weather</dt>
            <dd>A passing cloud or two</dd>
          </div>
          <div>
            <dt>Plans</dt>
            <dd>Absolutely none</dd>
          </div>
        </dl>
      </SpatialFooter>
    </main>
  );
}
