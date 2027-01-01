import { DraftRecovery } from '@/components/ui/DraftRecovery';
import { useState } from 'react';
import { Bookmark, Grid2X2 } from 'lucide-react';
import { Accordion } from '@/components/ui/Accordion';
import { ArtworkViewer } from '@/components/ui/ArtworkViewer';
import { Button } from '@/components/ui/Button';
import { DemoAction } from '@/components/ui/DemoAction';
import { Dialog } from '@/components/ui/Dialog';
import { EditorToolbar } from '@/components/ui/EditorToolbar';
import { GlassCard, GlassPill } from '@/components/ui/Glassmorphism';
import { MeshGradient } from '@/components/ui/Gradients';
import { GraphicsBoundary } from '@/components/ui/GraphicsBoundary';
import { Panel } from '@/components/ui/Panel';
import { MobileContainer, BottomNav } from '@/components/ui/Responsive';
import { SectionLink } from '@/components/ui/SectionLink';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Slider } from '@/components/ui/Slider';
import { ScrambleText } from '@/components/ui/TextEffects';
import { AgenticSerif, AgenticSans } from '@/components/ui/Typography';
import { RisographImage } from '@/components/ui/VintageTexture';
import { Workflow } from '@/components/ui/Workflow';
import { getAssetUrl } from '@/lib/assetUtils';
import css from './Example.module.css';

// Isolate the examples from review state and authored documents.
export function Example({ file }: { file: string }) {
  const [count, setCount] = useState(0),
    [open, setOpen] = useState(false);
  const image = getAssetUrl('/assets/oasis_bg.webp');
  const toggle = () => setOpen(!open);
  const name = file.split('/').pop()!.split('.')[0];
  const saved = open ? 'Remove bookmark' : 'Save for later';
  function render() {
    switch (name) {
      case 'Accordion':
        return (
          <Accordion title="Paper specification">
            Warm white stock, 160 gsm. Fold along the dotted line.
          </Accordion>
        );
      case 'ArtworkViewer':
        return <ArtworkViewer alt="A valley in the mountains" src={image} />;
      case 'Button':
        return (
          <>
            <Button aria-pressed={open} onClick={toggle}>
              <Bookmark size={16} fill={open ? 'currentColor' : 'none'} />
              {saved}
            </Button>
            <Button disabled>Unavailable</Button>
          </>
        );
      case 'DraftRecovery':
        return open ? (
          <Button onClick={toggle}>Restore example</Button>
        ) : (
          <DraftRecovery
            name="example"
            label="Example"
            includes="one sample note"
            value={{ note: 'Review the illustration' }}
            onDiscard={toggle}
          />
        );
      case 'DemoAction':
        return <DemoAction className={css.action}>Try the local form</DemoAction>;
      case 'Dialog':
        return (
          <>
            <Button onClick={toggle}>View paper sizes</Button>
            <Dialog
              open={open}
              onOpenChange={setOpen}
              title="Paper sizes"
              description="Measurements in millimetres"
            >
              <p>A4 · 210 × 297</p>
              <p>A5 · 148 × 210</p>
            </Dialog>
          </>
        );
      case 'EditorToolbar':
        return (
          <>
            <span>{open ? 'Edited' : 'Original'}</span>
            <EditorToolbar
              canUndo={open}
              canRedo={!open}
              undo={toggle}
              redo={toggle}
              reset={() => setOpen(false)}
            />
          </>
        );
      case 'Glassmorphism':
        return (
          <GlassCard style={{ padding: 24 }}>
            <GlassPill onClick={toggle}>{saved}</GlassPill>
          </GlassCard>
        );
      case 'Gradients':
        return <MeshGradient style={{ height: 164 }} />;
      case 'GraphicsBoundary':
        return <GraphicsBoundary>WebGL 2 is available in this browser.</GraphicsBoundary>;
      case 'Panel':
        return (
          <Panel style={{ padding: 24, height: 'auto' }}>
            <p>Print options</p>
            <p>Full bleed · A4</p>
          </Panel>
        );
      case 'Responsive':
        return (
          <MobileContainer style={{ height: 180, margin: 0, padding: 20 }}>
            <strong>{open ? 'Reading list' : 'Collection'}</strong>
            <BottomNav
              items={[
                {
                  label: 'Collection',
                  iconSvg: <Grid2X2 size={20} />,
                  active: !open,
                  onSelect: () => setOpen(false),
                },
                {
                  label: 'Reading list',
                  iconSvg: <Bookmark size={20} />,
                  active: open,
                  onSelect: () => setOpen(true),
                },
              ]}
            />
          </MobileContainer>
        );
      case 'SectionLink':
        return <SectionLink target="component-source">Jump to the source ↓</SectionLink>;
      case 'SegmentedControl':
        return (
          <SegmentedControl
            label="Canvas"
            value={open ? 'portrait' : 'landscape'}
            options={[
              { label: 'Portrait', value: 'portrait' },
              { label: 'Landscape', value: 'landscape' },
            ]}
            onChange={(value) => setOpen(value === 'portrait')}
          />
        );
      case 'SlideDeck':
        return (
          <a
            data-testid="example-presentation"
            href="#/presentations"
            target="_blank"
            rel="noreferrer"
          >
            Open the full slide deck ↗
          </a>
        );
      case 'Slider':
        return (
          <Slider
            label="Exposure"
            min={-4}
            max={4}
            step={0.25}
            value={count}
            formatValue={(n) => n + ' EV'}
            onChange={setCount}
          />
        );
      case 'TextEffects':
        return (
          <>
            <ScrambleText key={count} text="FIELD NOTES" />
            <Button onClick={() => setCount(count + 1)}>Replay</Button>
          </>
        );
      case 'Typography':
        return (
          <div>
            <AgenticSerif style={{ fontSize: 36 }}>Edition 01</AgenticSerif>
            <AgenticSans>Field notes from the valley</AgenticSans>
          </div>
        );
      case 'VintageTexture':
        return (
          <RisographImage
            src={image}
            alt="Mountain valley"
            style={{ width: 240, maxWidth: '100%' }}
          />
        );
      case 'Workflow':
        return <Workflow />;
      default:
        return null;
    }
  }
  return (
    <div className={css.example} data-preview={name} data-testid="component-example">
      {render()}
    </div>
  );
}
