import { expect, it } from 'vitest';
import { collectSource, files, readFile, dependencies } from './catalog';
it('resolves local source imports throughout the public catalogue', async () => {
  const unresolved = [];
  for (const file of files) {
    // Vitest mocks CSS Modules. The production browser test reads the real stylesheet.
    if (file.endsWith('.css')) continue;
    const code = await readFile(file);
    const deps = dependencies(file, code);
    if (deps.unresolved.length) unresolved.push([file, deps.unresolved]);
  }
  expect(unresolved).toEqual([]);
  expect(
    files.some((f) => f.includes('.test.') || (f.includes('review/') && !f.includes('/Example.'))),
  ).toBe(false);
  expect(
    files.filter((f) => f.startsWith('components/ui/') && f.endsWith('.tsx')).length,
  ).toBeGreaterThan(15);
});

it('exports local files once, even for cycles, and never silently omits a failed source', async () => {
  const bundle = await collectSource('components/ui/Button.tsx', async (p) =>
    p.endsWith('.css') ? '.button {}' : "import './Button.module.css';import './Button';",
  );
  expect(Object.keys(bundle.files)).toEqual([
    'components/ui/Button.tsx',
    'components/ui/Button.module.css',
  ]);
  expect(bundle.packages).toEqual(['react']);
  await expect(
    collectSource('components/ui/Button.tsx', async () => "import './missing'"),
  ).rejects.toThrow('Missing dependency');
});
