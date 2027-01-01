import { LiquidDistortion } from '@/features/originkit/components/LiquidDistortion';
import { BottomNav } from '@/components/ui/Responsive';
import { GlassPill } from '@/components/ui/Glassmorphism';
import { MeshGradient } from '@/components/ui/Gradients';
import { it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { Workflow } from '@/components/ui/Workflow';
import { ArtworkViewer } from '@/components/ui/ArtworkViewer';
import { SectionLink } from '@/components/ui/SectionLink';
import { SlideDeck } from '@/components/ui/SlideDeck';
import { EditorToolbar } from '@/components/ui/EditorToolbar';
import { Button } from '@/components/ui/Button';
it('keeps reusable controls from submitting their surrounding form', () => {
  const { container } = render(
    <form>
      <ArtworkViewer alt="Study" src="/study.webp" />
      <Workflow />
      <Button>Preview</Button>
      <SlideDeck themes={[{ id: 'slides', name: 'Slides', slides: ['A', 'B'] }]} />
      <EditorToolbar canUndo canRedo undo={vi.fn()} redo={vi.fn()} reset={vi.fn()} />
    </form>,
  );
  const implicit = [...container.querySelectorAll('button')].filter(
    (node) => node.getAttribute('type') !== 'button',
  );
  expect(implicit.map((el) => el.dataset.testid)).toEqual([]);
});
it('does not hijack browser and host keyboard shortcuts in slide decks', () => {
  render(<SlideDeck themes={[{ id: 'slides', name: 'Slides', slides: ['A', 'B'] }]} />);
  for (const modifier of ['altKey', 'ctrlKey', 'metaKey', 'shiftKey']) {
    expect(fireEvent.keyDown(window, { key: 'ArrowRight', [modifier]: true })).toBe(true);
    expect(screen.getByText('A')).toBeInTheDocument();
  }
  fireEvent.keyDown(window, { key: 'ArrowRight' });
  expect(screen.getByText('B')).toBeInTheDocument();
});

it('lets a host cancel section navigation and moves focus when activated', () => {
  const action = vi.fn();
  const { rerender } = render(
    <>
      <SectionLink
        target="notes"
        onClick={(e) => {
          action();
          e.preventDefault();
        }}
      >
        Go
      </SectionLink>
      <section id="notes">Notes</section>
    </>,
  );
  const target = screen.getByText('Notes');
  target.scrollIntoView = vi.fn();
  fireEvent.click(screen.getByText('Go'));
  expect(action).toHaveBeenCalledOnce();
  expect(target.scrollIntoView).not.toHaveBeenCalled();
  rerender(
    <>
      <SectionLink target="notes">Go</SectionLink>
      <section id="notes">Notes</section>
    </>,
  );
  fireEvent.click(screen.getByText('Go'));
  expect(target).toHaveFocus();
  expect(target.scrollIntoView).toHaveBeenCalledOnce();
});

it('provides keyboard actions inside composed previews', () => {
  const onSelect = vi.fn();
  const items = [{ label: 'All', iconSvg: null, active: true, onSelect }];
  render(
    <form>
      <GlassPill>Inspect</GlassPill>
      <BottomNav items={items} />
    </form>,
  );
  expect(screen.getByTestId('glass-pill')).toHaveAttribute('type', 'button');
  fireEvent.click(screen.getByRole('button', { name: 'All' }));
  expect(onSelect).toHaveBeenCalledOnce();
});
it('keeps the gradient layout stable across unrelated renders', () => {
  const { rerender, container } = render(<MeshGradient />);
  const snapshot = container.innerHTML;
  rerender(<MeshGradient />);
  expect(container.innerHTML).toEqual(snapshot);
});

it('keeps SVG filters local when comparing two copies of an experiment', () => {
  const { container } = render(
    <>
      <LiquidDistortion />
      <LiquidDistortion />
    </>,
  );
  const ids = [...container.querySelectorAll('filter')].map((el) => el.id);
  expect(new Set(ids).size).toBe(2);
});
