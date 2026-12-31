import React, { useId, useState } from 'react';

export interface LiquidDistortionProps {
  children: React.ReactNode;
  intensity?: number;
  className?: string;
}

export const LiquidDistortion: React.FC<LiquidDistortionProps> = ({
  children,
  intensity = 30,
  className = '',
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const filterId = useId();

  return (
    <div
      data-testid="liquid-distortion"
      className={className}
      style={{ filter: isHovered ? `url(#${filterId})` : 'none' }}
      onPointerDown={() => setIsHovered(true)}
      onPointerCancel={() => setIsHovered(false)}
      onPointerUp={(e) => {
        if (e.pointerType !== 'mouse') setIsHovered(false);
      }}
      onPointerEnter={() => setIsHovered(true)}
      onPointerLeave={() => setIsHovered(false)}
    >
      <svg style={{ position: 'absolute', width: 0, height: 0 }}>
        <defs>
          <filter id={filterId}>
            <feTurbulence
              type="fractalNoise"
              baseFrequency={isHovered ? '0.05 0.05' : '0.01 0.01'}
              numOctaves="2"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale={isHovered ? intensity : 0}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>
      {children}
    </div>
  );
};
