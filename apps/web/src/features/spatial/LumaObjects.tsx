import { useState } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Slider } from '@/components/ui/Slider';
import { downloadBlob } from '@/lib/download';
import { SpatialCanvas } from './SpatialCanvas';
import { SpatialHeader, SpatialFooter } from './SpatialChrome';
import { createLuma } from './lumaScene';
import { defaultSettings } from './types';
import styles from './Spatial.module.css';
const finishes = [
  { value: '#d25b35', label: 'Clay' },
  { value: '#384d80', label: 'Cobalt' },
  { value: '#e2d8bd', label: 'Chalk' },
] as const;
export function LumaObjects() {
  const [finish, setFinish] = useState<string>(finishes[0].value),
    [light, setLight] = useState(65),
    [message, setMessage] = useState('');
  const finishName = finishes.find((f) => f.value === finish)!.label;
  const save = () => {
    downloadBlob(
      new Blob(
        [
          JSON.stringify(
            { schema: 1, object: 'Arc 01', finish: finishName, color: finish, light },
            null,
            2,
          ),
        ],
        { type: 'application/json' },
      ),
      'luma-arc-design.json',
    );
    setMessage('Your design specification is saved.');
  };
  return (
    <main
      data-testid="luma-objects"
      className={`${styles.page} ${styles.luma}`}
      data-spatial-page="luma-objects"
    >
      <SpatialHeader brand="luma / objects" edition="A STUDY IN EVERYDAY SCULPTURE">
        <a
          data-testid="luma-notes"
          href="#design-notes"
          onClick={(e) => {
            e.preventDefault();
            document.getElementById('design-notes')?.scrollIntoView({ behavior: 'instant' });
          }}
        >
          The details <ArrowDown size={13} />
        </a>
      </SpatialHeader>
      <section className={styles.productHero}>
        <div className={styles.productCopy}>
          <p className={styles.eyebrow}>OBJECT 01 / THE ARC LIGHT</p>
          <h1>
            Good light.
            <br />
            <em>Great company.</em>
          </h1>
          <p className={styles.intro}>
            A soft curve. A warm corner. An imagined object for the spaces you make your own.
          </p>
          <div className={styles.configuration}>
            <div className={styles.controlTitle}>
              <span>01 / FINISH</span>
              <span>{finishName}</span>
            </div>
            <SegmentedControl
              label="Lamp finish"
              value={finish}
              onChange={setFinish}
              options={finishes}
            />
            <Slider
              label="Light level"
              min={0}
              max={100}
              value={light}
              onChange={setLight}
              formatValue={(v) => `${v}%`}
              className={styles.slider}
            />
            <button data-testid="luma-objects-save" className={styles.primary} onClick={save}>
              Keep this design <ArrowUpRight size={17} />
            </button>
            <p className={styles.small}>A concept object. Save a specification, make it yours.</p>
            <p role="status" className={styles.inlineStatus}>
              {message}
            </p>
          </div>
        </div>
        <SpatialCanvas
          factory={createLuma}
          settings={{ ...defaultSettings, finish, light }}
          name="Interactive Arc lamp with a ceramic dome, brushed metal stem and warm light"
          kind="luma"
        />
      </section>
      <div className={styles.specStrip}>
        <span>01 — A SOFTER SILHOUETTE</span>
        <span>THREE FINISHES / ONE FORM</span>
        <span>DESIGNED IN THE BROWSER</span>
      </div>
      <SpatialFooter
        title="An object worth turning around."
        text="The pleasure is in the details: a rolled edge, a ribbed stem, a small pool of light. Rotate the object, choose a finish, and find the glow that feels right."
        next="archipelago"
        nextTitle="Archipelago"
      >
        <dl>
          <div>
            <dt>Form</dt>
            <dd>Spun dome / fluted stem</dd>
          </div>
          <div>
            <dt>Finish</dt>
            <dd>Clay, cobalt or chalk</dd>
          </div>
          <div>
            <dt>Light</dt>
            <dd>Warm, adjustable, yours</dd>
          </div>
        </dl>
      </SpatialFooter>
    </main>
  );
}
