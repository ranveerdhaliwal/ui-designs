import { useState } from 'react';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Slider } from '@/components/ui/Slider';
import { SpatialCanvas } from './SpatialCanvas';
import { SpatialHeader, SpatialFooter } from './SpatialChrome';
import { createResonance } from './resonanceScene';
import { defaultSettings } from './types';
import type { SculptureMode } from './spatialMath';
import styles from './Spatial.module.css';
export function Resonance() {
  const [mode, setMode] = useState<SculptureMode>('wave'),
    [energy, setEnergy] = useState(55);
  return (
    <main
      data-testid="resonance"
      className={`${styles.page} ${styles.resonance}`}
      data-spatial-page="resonance"
    >
      <SpatialHeader brand="R / RESONANCE" edition="A KINETIC EXHIBITION">
        <span className={styles.headerTag}>625 PARTS. ONE MOVEMENT.</span>
      </SpatialHeader>
      <section className={styles.resonanceHero}>
        <div className={styles.resonanceCopy}>
          <p className={styles.eyebrow}>VOLUME 034 / CONTINUOUS FORM</p>
          <h1>
            Order.
            <br />
            Disturbed.
          </h1>
          <p className={styles.intro}>
            A field of metal learns to move like water. Set a pattern, change its energy, and watch
            a new surface emerge.
          </p>
          <div className={styles.configuration}>
            <p className={styles.controlTitle}>CHOREOGRAPHY</p>
            <SegmentedControl
              label="Sculpture pattern"
              value={mode}
              onChange={setMode}
              options={[
                { value: 'wave', label: 'Wave' },
                { value: 'ripple', label: 'Ripple' },
                { value: 'helix', label: 'Helix' },
              ]}
            />
            <Slider
              label="Energy"
              min={0}
              max={100}
              value={energy}
              onChange={setEnergy}
              formatValue={(v) => `${v}%`}
              className={styles.slider}
            />
            <p className={styles.small}>Turn it. Pause it. Find a form worth keeping.</p>
          </div>
        </div>
        <SpatialCanvas
          factory={createResonance}
          settings={{ ...defaultSettings, mode, energy }}
          name="A kinetic sculpture of 625 reflective columns rising and falling in waves"
          kind="resonance"
        />
      </section>
      <div className={styles.specStrip}>
        <span>EXHIBIT / 003</span>
        <span>MATTER FOLLOWS MOVEMENT</span>
        <span>AN ENDLESS EDITION</span>
      </div>
      <SpatialFooter
        title="Nothing moves alone."
        text="A single column tells you almost nothing. Six hundred and twenty-five, moving together, become a surface. Wave, Ripple and Helix each give the same material a different character."
        next="luma-objects"
        nextTitle="Luma Objects"
      >
        <dl>
          <div>
            <dt>Composition</dt>
            <dd>25 × 25 elements</dd>
          </div>
          <div>
            <dt>Material</dt>
            <dd>Reflective metal / luminous tips</dd>
          </div>
          <div>
            <dt>Edition</dt>
            <dd>Always changing</dd>
          </div>
        </dl>
      </SpatialFooter>
    </main>
  );
}
