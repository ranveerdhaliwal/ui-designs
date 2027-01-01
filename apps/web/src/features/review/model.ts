import { demos, type DemoId } from '@/data/demos';
export const rubric = {
  hierarchy: 'Is the first action clear?',
  typography: 'Does the type stay readable?',
  originality: 'What gives this study its identity?',
  interaction: 'Can an action be interrupted or undone?',
  responsive: 'Do controls fit all three widths?',
  accessibility: 'Check focus, contrast and reduced motion.',
  performance: 'Check loading, idle work and cleanup.',
};
export const marks = ['Unchecked', 'Pass', 'Revise', 'N/A'] as const;
type Mark = (typeof marks)[number];
export type Criterion = keyof typeof rubric;
export const criteria = Object.keys(rubric) as Criterion[];
export type Entry = { note: string; checks: Partial<Record<Criterion, Mark>> };
export type Reviews = Partial<Record<DemoId, Entry>>;
export const empty: Entry = { note: '', checks: {} };
export function status(entry: Entry = empty) {
  const values = criteria.map((c) => entry.checks[c] ?? 'Unchecked');
  if (values.includes('Revise')) return 'Needs work';
  if (!values.includes('Unchecked')) return 'Reviewed';
  return values.some((v) => v !== 'Unchecked') || entry.note ? 'In progress' : 'Unreviewed';
}
function record(x: unknown): x is Record<string, unknown> {
  return !!x && typeof x === 'object' && !Array.isArray(x);
}
export function validReviews(x: unknown): x is Reviews {
  return (
    record(x) &&
    Object.entries(x).every(
      ([id, e]) =>
        demos.some((d) => d.id === id) &&
        record(e) &&
        typeof e.note === 'string' &&
        record(e.checks) &&
        Object.entries(e.checks).every(
          ([k, m]) => criteria.some((c) => c === k) && marks.some((v) => v === m),
        ),
    )
  );
}
