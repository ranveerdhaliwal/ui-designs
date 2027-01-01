import type { AnchorHTMLAttributes } from 'react';
/** Hash routing owns the URL hash; in-page navigation must not replace it. */
export function SectionLink({
  target,
  children,
  onClick,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement> & { target: string }) {
  return (
    <a
      data-testid="section-link"
      {...props}
      href={`#${target}`}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented) return;
        e.preventDefault();
        const section = document.getElementById(target);
        if (!section) return;
        if (section.tabIndex < 0 && !section.hasAttribute('tabindex')) {
          section.tabIndex = -1;
          section.addEventListener('blur', () => section.removeAttribute('tabindex'), {
            once: true,
          });
        }
        section.focus({ preventScroll: true });
        section.scrollIntoView({
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
            ? 'auto'
            : 'smooth',
        });
      }}
    >
      {children}
    </a>
  );
}
