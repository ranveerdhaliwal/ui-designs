import { getAssetUrl } from '@/lib/assetUtils';
import { useId } from 'react';
import { motion } from 'framer-motion';

export function LiquidDistortion() {
  const filterId = useId();
  return (
    <div
      data-testid="liquid-distortion"
      style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden' }}
    >
      <svg style={{ position: 'absolute', width: 0, height: 0 }}>
        <filter id={filterId}>
          <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="3" result="noise" />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="20"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </svg>
      <motion.div
        whileHover={{ scale: 1.1 }}
        transition={{ duration: 0.5 }}
        style={{
          width: '100%',
          height: '100%',
          backgroundImage: `url(${getAssetUrl('/assets/oasis_bg.webp')})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: `url(#${filterId})`,
        }}
      />
    </div>
  );
}
