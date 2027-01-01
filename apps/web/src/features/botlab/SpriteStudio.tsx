import { useBlocker } from '@tanstack/react-router';
import { useState, useRef, useLayoutEffect } from 'react';
import { EditorToolbar } from '@/components/ui/EditorToolbar';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { useHistoryState } from '@/hooks/useHistoryState';
import { useEditorShortcuts } from '@/hooks/useEditorShortcuts';
import { SLOTS, PALETTES, type Bot, type Part } from './botlabData';
import { type CustomParts, type Slot } from './botProject';
import { SpriteCanvas } from './SpriteCanvas';
import styles from './SpriteStudio.module.css';
type Tool = 'pencil' | 'eraser' | 'fill' | 'picker';
export const confirmDiscardLayer = () =>
  window.confirm(
    'Discard this unapplied layer? Cancel to keep editing or apply it to your character.',
  );

export function SpriteStudio({
  activeBot,
  onApplyCustomPart,
  customParts,
  dark,
  onDirty,
}: {
  activeBot: Bot;
  onApplyCustomPart: (slot: Slot, part: Part) => void;
  customParts: CustomParts;
  dark: boolean;
  onDirty: (dirty: boolean) => void;
}) {
  const [slot, setSlot] = useState<Slot>('head');
  const starter = (key: Slot) =>
    customParts[key]?.grid ?? SLOTS.find(([s]) => s === key)![1][activeBot[key]]!.grid;
  const history = useHistoryState([...starter('head')]);
  const grid = history.value;
  const [tool, setTool] = useState<Tool>('pencil');
  const [color, setColor] = useState('a');
  const [mirror, setMirror] = useState(true);
  const initialName = (s: Slot) => customParts[s]?.name ?? 'My custom ' + s;
  const [name, setName] = useState(initialName('head'));
  const dirty = name !== initialName(slot) || grid.some((row, i) => row !== starter(slot)[i]);
  useLayoutEffect(() => {
    onDirty(dirty);
    return () => onDirty(false);
  }, [onDirty, dirty]);
  useBlocker({
    disabled: !dirty,
    enableBeforeUnload: dirty,
    shouldBlockFn: () => !confirmDiscardLayer(),
  });
  const [cursor, setCursor] = useState(0);
  const cells = useRef<HTMLDivElement>(null);
  const stroke = useRef<string | null>(null);
  useEditorShortcuts(history);
  const palette = PALETTES[activeBot.palette]!;
  const colors: Record<string, string> = {
    ...palette.colors,
    o: dark ? palette.oDark : palette.colors.o,
    '.': 'transparent',
  };
  const draw = (index: number) => {
    const x = index % 16,
      y = Math.floor(index / 16);
    if (tool === 'picker') {
      setColor(grid[y]![x]!);
      setTool('pencil');
      return;
    }
    history.set((prev) => {
      const rows = prev.map((row) => row.split(''));
      const value = tool === 'eraser' ? '.' : color;
      if (tool === 'fill') {
        const old = rows[y]![x];
        if (old === value) return prev;
        const queue = [[x, y]];
        while (queue.length) {
          const [cx, cy] = queue.pop()!;
          if (cx! < 0 || cx! > 15 || cy! < 0 || cy! > 15 || rows[cy!]![cx!] !== old) continue;
          rows[cy!]![cx!] = value;
          queue.push([cx! - 1, cy!], [cx! + 1, cy!], [cx!, cy! - 1], [cx!, cy! + 1]);
        }
      } else {
        rows[y]![x] = value;
        if (mirror) rows[y]![15 - x] = value;
      }
      return rows.map((row) => row.join(''));
    }, stroke.current ?? undefined);
  };
  return (
    <section data-testid="sprite-studio" className={styles.studio} aria-label="Pixel editor">
      <div className={styles.editor}>
        <div className={styles.top}>
          <div>
            <span>16 × 16 / PIXEL WORKSHOP</span>
            <h2>Make it yours.</h2>
          </div>
          <label>
            Layer
            <select
              data-testid="sprite-studio-slot"
              value={slot}
              onChange={(e) => {
                const s = e.target.value as Slot;
                if (dirty && !confirmDiscardLayer()) return;
                setSlot(s);
                history.reset([...starter(s)]);
                setName(initialName(s));
              }}
            >
              {SLOTS.map(([s]) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
        </div>
        <SegmentedControl
          label="Drawing tool"
          value={tool}
          onChange={setTool}
          options={[
            { value: 'pencil', label: 'Pencil' },
            { value: 'eraser', label: 'Eraser' },
            { value: 'fill', label: 'Fill' },
            { value: 'picker', label: 'Pick color' },
          ]}
        />
        <div
          ref={cells}
          className={styles.grid}
          role="group"
          aria-label="Pixel canvas. Arrow keys move, Space paints."
          onPointerUp={() => {
            stroke.current = null;
          }}
          onPointerLeave={() => {
            stroke.current = null;
          }}
        >
          {grid.flatMap((row, y) =>
            [...row].map((c, x) => {
              const i = y * 16 + x;
              return (
                <button
                  data-testid="sprite-studio-button"
                  key={i}
                  tabIndex={cursor === i ? 0 : -1}
                  aria-label={`Pixel ${x + 1}, ${y + 1}: ${c === '.' ? 'transparent' : c}`}
                  style={{ backgroundColor: colors[c] }}
                  onFocus={() => setCursor(i)}
                  onPointerDown={(e) => {
                    if (e.button !== 0) return;
                    e.preventDefault();
                    stroke.current = `stroke-${performance.now()}`;
                    draw(i);
                    e.currentTarget.focus();
                  }}
                  onPointerEnter={(e) => {
                    if (e.buttons === 1 && stroke.current) draw(i);
                  }}
                  onClick={(e) => {
                    if (e.detail === 0) draw(i);
                  }}
                  onKeyDown={(e) => {
                    const moves: Record<string, number> = {
                      ArrowLeft: -1,
                      ArrowRight: 1,
                      ArrowUp: -16,
                      ArrowDown: 16,
                    };
                    if (e.key in moves) {
                      e.preventDefault();
                      const next = Math.max(0, Math.min(255, i + moves[e.key]!));
                      setCursor(next);
                      (cells.current?.children[next] as HTMLElement)?.focus();
                    }
                  }}
                />
              );
            }),
          )}
        </div>
        <EditorToolbar {...history} reset={() => history.set([...starter(slot)])} />
        <p>Drag to paint. Use arrow keys and Space for precise keyboard editing.</p>
      </div>
      <aside className={styles.inspector}>
        <h3>Live character</h3>
        <div className={styles.preview}>
          <SpriteCanvas
            bot={activeBot}
            scale={10}
            dark={dark}
            customParts={{ ...customParts, [slot]: { name, grid } }}
          />
        </div>
        <div className={styles.swatches} role="group" aria-label="Pixel colors">
          {Object.entries(colors).map(([c, value]) => (
            <button
              data-testid="sprite-studio-set-color"
              key={c}
              aria-label={`Color ${c === '.' ? 'transparent' : c}`}
              aria-pressed={color === c}
              style={{ background: value }}
              onClick={() => setColor(c)}
            >
              {c}
            </button>
          ))}
        </div>
        <label className={styles.check}>
          <input
            data-testid="sprite-studio-input"
            type="checkbox"
            checked={mirror}
            onChange={(e) => setMirror(e.target.checked)}
          />
          Mirror pencil strokes
        </label>
        <label>
          Part name
          <input
            data-testid="sprite-studio-name"
            value={name}
            maxLength={64}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <button
          data-testid="sprite-studio-on-apply-custom-part"
          className={styles.apply}
          disabled={!name.trim()}
          onClick={() => onApplyCustomPart(slot, { name: name.trim(), grid })}
        >
          Apply custom {slot}
        </button>
        <p>
          {dirty
            ? 'Apply this layer before saving or exporting your robot.'
            : 'Applied layers are included in saved robots and project exports.'}
        </p>
      </aside>
    </section>
  );
}
