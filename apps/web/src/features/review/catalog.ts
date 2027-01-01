// Only explicitly approved frontend source folders are exposed. No environment files or tests.
const loaders = import.meta.glob<string>(
  [
    '/src/components/**/*.{tsx,css,ts}',
    '/src/features/**/*.{tsx,css,ts,js}',
    '/src/hooks/*.ts',
    '/src/lib/*.ts',
    '/src/styles/*.css',
    '/src/data/demos.ts',
    '!**/review/{Review,Components,model,observations,catalog}.*',
    '!**/*.test.*',
    '!**/entry.tsx',
  ],
  { query: '?raw', import: 'default' },
);
export const files = Object.keys(loaders)
  .map((path) => path.slice(5))
  .sort();
const paths = new Set(files);
export const readFile = (file: string) => loaders['/src/' + file]!();
export const groups = [
  'UI',
  'Motion',
  'Gallery',
  'Illustration',
  'Hooks & utilities',
  'Studies',
  'Styles',
] as const;
export function group(path: string) {
  if (path.endsWith('.css')) return 'Styles';
  if (path.startsWith('components/ui/')) return 'UI';
  if (path.startsWith('components/origins/')) return 'Motion';
  if (path.startsWith('features/originkit/')) return 'Motion';
  if (path.startsWith('components/gallery/')) return 'Gallery';
  if (path.startsWith('components/motionsites/')) return 'Illustration';
  if (/^(hooks|data|lib)\//.test(path)) return 'Hooks & utilities';
  return 'Studies';
}
// Follow literal TS imports, re-exports and dynamic imports. Runtime art and global CSS still need review.
export function dependencies(path: string, text: string) {
  const local = new Set<string>(),
    external = new Set<string>(),
    unresolved = new Set<string>();
  if (!path.endsWith('.css')) {
    for (const match of text.matchAll(/(?:\bfrom\s+|\bimport\s*(?:\(\s*)?)['"]([^'"]+)['"]/g)) {
      const spec = match[1]!.split('?')[0]!;
      if (!spec.startsWith('.') && !spec.startsWith('@/')) {
        external.add(
          spec
            .split('/')
            .slice(0, spec.startsWith('@') ? 2 : 1)
            .join('/'),
        );
        continue;
      }
      const base = spec.startsWith('@/')
        ? spec.slice(2)
        : new URL(spec, 'https://source.invalid/' + path).pathname.slice(1);
      const target = ['', '.ts', '.tsx', '.js', '/index.ts', '/index.tsx']
        .map((ext) => base + ext)
        .find((file) => paths.has(file));
      if (target) local.add(target);
      else unresolved.add(spec);
    }
  }
  const assets = Array.from(
    new Set(
      Array.from(text.matchAll(/['"](\/(?:assets|previews|images)\/[^'"]+)['"]/g), (m) => m[1]!),
    ),
  );
  return { local: [...local], external: [...external], unresolved: [...unresolved], assets };
}

// An offline handoff for a single study or component. The source stays plain text.
export async function collectSource(root: string, load = readFile) {
  const files: Record<string, string> = {},
    packages = new Set<string>(),
    assets = new Set<string>(),
    todo = new Set([root]);
  for (const path of todo) {
    const text = await load(path);
    if (typeof text !== 'string' || !text.trim()) throw Error('Empty source: ' + path);
    files[path] = text;
    const deps = dependencies(path, text);
    if (deps.unresolved.length) throw Error('Missing dependency: ' + deps.unresolved.join(', '));
    deps.local.forEach((file) => todo.add(file));
    deps.external.forEach((name) => packages.add(name));
    deps.assets.forEach((asset) => assets.add(asset));
    if (path.endsWith('.tsx')) packages.add('react');
    if (path.endsWith('.css') && text.includes('var(--ui-')) todo.add('styles/tokens.css');
    if (path.endsWith('.js') && paths.has(path.slice(0, -3) + '.d.ts'))
      todo.add(path.slice(0, -3) + '.d.ts');
  }
  return {
    entry: root,
    packages: [...packages].sort(),
    assets: [...assets].sort(),
    notes:
      'Paths are relative to src/. Resolve @/ there. Check global CSS, fonts, runtime assets, loaders and licenses before adapting.',
    files,
  };
}
