import {
  CastleBrutalistWaitlist,
  CinematicFilmAuth,
  FlorenHorizon,
  VitraWaitlist,
} from '@/components/motionsites';
import {
  Check,
  Code,
  Copy,
  ExternalLink,
  Film,
  Layers,
  Maximize2,
  Shield,
  Sparkles,
  Sun,
} from 'lucide-react';
import { useState } from 'react';
import styles from './MotionSitesShowcase.module.css';

const studies = [
  { id: 'vitra', name: 'Vitra', icon: Sun, caption: 'Sunny editorial waitlist' },
  { id: 'floren', name: 'Floren', icon: Sparkles, caption: 'Tuscan horizon and directory' },
  { id: 'castle', name: 'Castle', icon: Shield, caption: 'Dithered waitlist' },
  { id: 'cinema', name: 'Cinema', icon: Film, caption: 'Film noir sign-in' },
] as const;
const tabs = [{ id: 'grid', name: 'All studies', icon: Layers }, ...studies] as const;
type ShowcaseTab = (typeof tabs)[number]['id'];

export function MotionSitesShowcase() {
  const [activeTab, setActiveTab] = useState<ShowcaseTab>('vitra');
  const [assetMode, setAssetMode] = useState<'hd' | 'ref'>('hd');
  const [showCodeDrawer, setShowCodeDrawer] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  // Asset paths based on assetMode
  const vitraAsset =
    assetMode === 'hd'
      ? '/assets/motionsites/vitra_hd_art.webp'
      : '/assets/motionsites/vitra_illustration.png';

  const castleAsset =
    assetMode === 'hd'
      ? '/assets/motionsites/castle_hd_monument.webp'
      : '/assets/motionsites/castle_monument.png';

  const florenVillageAsset =
    assetMode === 'hd'
      ? '/assets/motionsites/floren_hd_landscape.webp'
      : '/assets/motionsites/floren_village.png';
  const florenCharacterAsset = '/assets/motionsites/floren_character.png';

  const cinemaAsset =
    assetMode === 'hd'
      ? '/assets/motionsites/cinema_hd_night.webp'
      : '/assets/motionsites/cinema_night_figure.png';

  const [copyError, setCopyError] = useState('');
  function clearFeedback() {
    setCopiedCode(false);
    setCopyError('');
  }
  function selectTab(tab: ShowcaseTab) {
    clearFeedback();
    setActiveTab(tab);
  }

  const content = {
    vitra: <VitraWaitlist illustrationSrc={vitraAsset} />,
    floren: (
      <FlorenHorizon
        villageImageSrc={florenVillageAsset}
        characterImageSrc={florenCharacterAsset}
      />
    ),
    castle: <CastleBrutalistWaitlist monumentSrc={castleAsset} />,
    cinema: <CinematicFilmAuth mediaSrc={cinemaAsset} />,
  };
  const getCodeSnippet = () => {
    switch (activeTab) {
      case 'vitra':
        return `import { VitraWaitlist } from '@/components/motionsites';

export function MyLandingHero() {
  return (
    <VitraWaitlist
      brandName="Vitra"
      headline="Good things are on the way."
      description="We're building something meaningful. Join the waitlist and be the first to know when we launch."
      illustrationSrc="${vitraAsset}"
      enableParallax={true}
    />
  );
}`;
      case 'floren':
        return `import { FlorenHorizon } from '@/components/motionsites';

export function MyFooterSection() {
  return (
    <FlorenHorizon
      brandName="Floren"
      brandTagline="Helping teams collaborate, communicate, and achieve more together."
      newsletterTitle="Stay in the loop"
      newsletterSubtitle="Get the latest updates, tips, and news delivered to your inbox."
      villageImageSrc="${florenVillageAsset}"
      characterImageSrc="${florenCharacterAsset}"
    />
  );
}`;
      case 'castle':
        return `import { CastleBrutalistWaitlist } from '@/components/motionsites';

export function MyEditorialWaitlist() {
  return (
    <CastleBrutalistWaitlist
      brandName="Castle"
      headline="The waitlist is now open"
      subtitle="Be the first to know when we launch"
      monumentSrc="${castleAsset}"
      enableCanvasDither={true}
    />
  );
}`;
      case 'cinema':
        return `import { CinematicFilmAuth } from '@/components/motionsites';

export function MyLoginPage() {
  return (
    <CinematicFilmAuth
      title="Welcome back"
      mediaSrc="${cinemaAsset}"
      showGrainOverlay={true}
      showBokehAnimation={true}
    />
  );
}`;
      default:
        return `// Reusable MotionSites Components
import { 
  VitraWaitlist, 
  FlorenHorizon, 
  CastleBrutalistWaitlist, 
  CinematicFilmAuth 
} from '@/components/motionsites';

// Copy each component with its CSS module, local artwork, and getAssetUrl helper.
// React and lucide-react are required. Connect the typed callbacks to your API.
// Without callbacks, forms run locally and never submit data.`;
    }
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(getCodeSnippet());
      setCopiedCode(true);
      setCopyError('');
    } catch {
      setCopiedCode(false);
      setCopyError('Copy unavailable. Select the code below to copy it.');
    }
  };

  return (
    <main data-testid="motion-sites-showcase" className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Small moments. Richer worlds.</h1>
          <p className={styles.subtitle}>
            Four illustrated interfaces. Explore the art, try the forms, and inspect the reusable
            components.
          </p>
        </div>

        <a
          data-testid="motionsites-credit"
          href="https://motionsites.ai/"
          target="_blank"
          rel="noopener noreferrer"
          className={styles.sourceBadge}
        >
          <span>Inspiration: MotionSites AI</span>
          <ExternalLink size={14} />
        </a>
      </header>

      <div className={styles.tabsBar} role="group" aria-label="Illustrated studies">
        {tabs.map(({ id, name, icon: Icon }) => (
          <button
            data-testid="motion-sites-showcase-select-tab"
            key={id}
            className={styles.tabBtn}
            aria-pressed={activeTab === id}
            onClick={() => selectTab(id)}
          >
            <Icon size={16} />
            {name}
          </button>
        ))}
      </div>
      <div className={styles.mainCanvas}>
        <div className={styles.controlsBar}>
          <div className={styles.controlGroup} role="group" aria-label="Artwork">
            <span>Artwork</span>
            {(['hd', 'ref'] as const).map((mode) => (
              <button
                data-testid="motion-sites-showcase-button"
                key={mode}
                className={styles.toggleBtn}
                aria-pressed={assetMode === mode}
                onClick={() => {
                  clearFeedback();
                  setAssetMode(mode);
                }}
              >
                {mode === 'hd' ? 'Painted' : 'Original crop'}
              </button>
            ))}
          </div>
          <button
            data-testid="motion-sites-showcase-set-show-code-drawer"
            className={styles.codeToggleBtn}
            onClick={() => setShowCodeDrawer(!showCodeDrawer)}
            aria-expanded={showCodeDrawer}
          >
            <Code size={15} />
            {showCodeDrawer ? 'Hide React Code' : 'View Reusable Code'}
          </button>
        </div>
        {showCodeDrawer && (
          <div className={styles.codeDrawer}>
            <div className={styles.codeHeader}>
              <span>Portable Component Import Snippet</span>
              <button
                data-testid="motion-sites-showcase-handle-copy-code"
                className={styles.copyCodeBtn}
                onClick={handleCopyCode}
              >
                {copiedCode ? <Check size={14} color="#4ade80" /> : <Copy size={14} />}
                {copiedCode ? 'Copied to Clipboard!' : 'Copy Snippet'}
              </button>
            </div>
            {copyError && <p role="status">{copyError}</p>}
            <pre className={styles.preBlock}>
              <code>{getCodeSnippet()}</code>
            </pre>
          </div>
        )}

        {activeTab === 'grid' ? (
          <div className={styles.galleryGrid}>
            {studies.map(({ id, name, caption }) => (
              <section className={styles.galleryCardWrapper} key={id}>
                <div className={styles.cardHeader}>
                  <h2>
                    {name} · {caption}
                  </h2>
                  <button
                    data-testid="motion-sites-showcase-select-tab"
                    onClick={() => selectTab(id)}
                    aria-label={`Expand ${name}`}
                  >
                    <Maximize2 size={13} />
                    Expand
                  </button>
                </div>
                {content[id]}
              </section>
            ))}
          </div>
        ) : (
          <div className={styles.deepDiveView}>{content[activeTab]}</div>
        )}
      </div>
    </main>
  );
}
