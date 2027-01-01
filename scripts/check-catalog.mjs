import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const root = path.resolve(import.meta.dirname, '../apps/web');
const ts = createRequire(path.join(root, 'package.json'))('typescript');
const src = path.join(root, 'src');
const entries = fs
  .readdirSync(src, { recursive: true })
  .filter((f) => f.endsWith('.tsx') && !f.includes('.test.'))
  .sort();
const tags = new Set([
  'a',
  'summary',
  'button',
  'input',
  'select',
  'textarea',
  'Link',
  'canvas',
  'motion.button',
]);
const missing = [];
let checked = 0;
for (const file of entries) {
  const unit = ts.createSourceFile(
    file,
    fs.readFileSync(path.join(src, file), 'utf8'),
    ts.ScriptTarget.Latest,
    true,
  );
  function visit(node) {
    if (
      (ts.isJsxSelfClosingElement(node) || ts.isJsxOpeningElement(node)) &&
      tags.has(node.tagName.getText(unit))
    ) {
      checked++;
      if (
        !node.attributes.properties.some(
          (prop) =>
            ts.isJsxAttribute(prop) &&
            prop.name.getText(unit) === 'data-testid' &&
            prop.initializer,
        )
      ) {
        missing.push(file + ':' + (unit.getLineAndCharacterOfPosition(node.getStart()).line + 1));
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(unit);
}
assert.deepEqual(missing, [], 'Missing control test IDs at ' + missing.join(', '));
console.log('PASS', entries.length, 'TSX files,', checked, 'control and canvas declarations');
const catalogue = fs.readFileSync(path.join(src, 'data/demos.ts'), 'utf8');
const ids = Array.from(catalogue.matchAll(/id: '([^']+)'/g), (m) => m[1]);
assert.equal(ids.length, new Set(ids).size);
let count = 0;
for (const side of ['before', 'after'])
  for (const id of ids)
    for (const width of [1440, 768, 390]) {
      const file = path.join(root, 'public/review', side, id + '-' + width + '.webp');
      const bytes = fs.readFileSync(file);
      assert.equal(bytes.subarray(8, 12).toString(), 'WEBP', file);
      assert.ok(bytes.length > 1000, file);
      count++;
    }
console.log('PASS', count, 'review captures for', ids.length, 'studies');
