import React from 'react';
import styles from './Responsive.module.css';

export const MobileContainer: React.FC<{
  children: React.ReactNode;
  className?: string | undefined;
  style?: React.CSSProperties;
}> = ({ children, className = '', style }) => {
  return (
    <div
      data-testid="mobile-container"
      className={`${styles.mobileContainer} ${className}`}
      style={style}
    >
      {children}
    </div>
  );
};

export const BottomNav: React.FC<{
  items: Array<{
    label: string;
    iconSvg: React.ReactNode;
    active?: boolean;
    onSelect?: () => void;
  }>;
}> = ({ items }) => {
  return (
    <nav data-testid="bottom-nav" aria-label="Bottom navigation" className={styles.bottomNav}>
      {items.map((item) => (
        <button
          type="button"
          key={item.label}
          data-testid="bottom-nav-item"
          disabled={!item.onSelect}
          aria-current={item.active ? 'page' : undefined}
          className={`${styles.navItem} ${item.active ? styles.active : ''}`}
          onClick={item.onSelect}
        >
          <span aria-hidden>{item.iconSvg}</span>
          <span>{item.label}</span>
        </button>
      ))}
    </nav>
  );
};
