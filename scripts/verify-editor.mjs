import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const key = 'editorial-deck-notes-v1',
  base = process.env.BASE_URL || 'http://127.0.0.1:5182/ui-designs/';
const errors = [];
try {
  for (const width of [1280, 390]) {
    const context = await browser.newContext({
      viewport: { width, height: width === 390 ? 844 : 840 },
      reducedMotion: 'reduce',
    });
    const p = await context.newPage();
    p.on('pageerror', (e) => errors.push(e.message));
    const note = p.getByTestId('slide-deck-textarea');
    const edit = async (page) => {
      await page.getByRole('button', { name: 'Speaker notes', exact: true }).click();
      await page.getByTestId('slide-deck-textarea').waitFor();
    };
    await p.goto(base + '#/presentations');
    await edit(p);
    const toggle = p.getByRole('button', { name: 'Speaker notes', exact: true });
    assert.ok(
      await toggle.evaluate(
        (el) => el.clientWidth >= el.scrollWidth && el.clientHeight >= el.scrollHeight,
      ),
      'speaker notes label must fit',
    );
    assert.ok(
      await p.getByTestId('slide-deck').evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
    );
    assert.equal(await p.evaluate((k) => localStorage.getItem(k), key), null);
    await note.fill('Original slide');
    await p.getByRole('button', { name: 'Next slide' }).click();
    await note.fill('Second slide');
    await p.reload();
    await edit(p);
    assert.equal(await note.inputValue(), 'Original slide');
    const prior = await p.evaluate((k) => localStorage.getItem(k), key);
    await p.evaluate((k) => {
      const fn = Storage.prototype.setItem;
      Storage.prototype.setItem = function (name, value) {
        if (name === k) throw new DOMException('Full', 'QuotaExceededError');
        return fn.call(this, name, value);
      };
    }, key);
    await note.fill('My unsaved notes');
    await p.getByText(/Export notes to keep your edits/).waitFor();
    assert.equal(await p.evaluate((k) => localStorage.getItem(k), key), prior);
    const [download] = await Promise.all([
      p.waitForEvent('download'),
      p.getByTestId('slide-deck-download-blob').click(),
    ]);
    const text = await fs.readFile(await download.path(), 'utf8');
    assert.match(text, /SLIDE 1\nMy unsaved notes\n\nSLIDE 2\nSecond slide/);
    if (process.env.EDITOR_CAPTURES)
      await p.screenshot({ path: process.env.EDITOR_CAPTURES + '/notes-' + width + '.jpg' });
    const inset = await note.evaluate((el) => {
      const style = getComputedStyle(el.parentElement.parentElement);
      return [style.paddingLeft, style.paddingRight];
    });
    assert.equal(inset[0], inset[1]);
    console.log('PASS notes, reload, quota refusal, original and export', width, inset);
    await p.reload();
    await edit(p);
    assert.equal(await note.inputValue(), 'Original slide');
    const p2 = await context.newPage();
    await p2.goto(base + '#/presentations');
    await edit(p2);
    await p2.getByTestId('slide-deck-textarea').fill('Another writer');
    await note.fill('Local revision');
    assert.equal(await note.inputValue(), 'Local revision');
    const current = await p.evaluate((k) => localStorage.getItem(k), key);
    assert.ok(current.includes('Another writer'), 'stale note must not replace the other tab');
    await p.getByText(/Export notes to keep your edits/).waitFor();
    await context.close();
  }
  for (const mode of ['quota', 'conflict']) {
    const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
    p.on('pageerror', (error) => errors.push(error.message));
    p.setDefaultTimeout(6000);
    const id = (name) => p.getByTestId(name);
    const storageKey = 'browser-designs:reviews:v1';
    await p.goto(base + '#/review');
    await id('review-study').selectOption({ index: 1 });
    await p.evaluate(
      ({ mode, storageKey }) => {
        if (mode === 'conflict') return localStorage.setItem(storageKey, '{}');
        const write = Storage.prototype.setItem;
        Storage.prototype.setItem = function (name, value) {
          if (name === storageKey) throw new DOMException('Full', 'QuotaExceededError');
          return write.call(this, name, value);
        };
      },
      { mode, storageKey },
    );
    const note = 'My local ' + mode + ' draft';
    await id('review-note').fill(note);
    await id('review-warning').waitFor();
    await id('resource-components').click();
    await id('source-panel').waitFor();
    await id('resource-review').click();
    assert.equal(await id('review-note').inputValue(), note);
    await id('resource-home').click();
    await p.waitForURL('**/#/');
    await p.goBack();
    assert.equal(await id('review-note').inputValue(), note);
    const file = p.waitForEvent('download');
    await id('review-export').click();
    const data = JSON.parse(await fs.readFile(await (await file).path(), 'utf8'));
    assert.ok(Object.values(data.reviews).some((entry) => entry.note === note));
    await id('review-note').fill(note + ' continued');
    await id('review-warning').waitFor();
    assert.equal(
      await p.evaluate((k) => localStorage.getItem(k), storageKey),
      mode === 'quota' ? null : '{}',
    );
    p.once('dialog', (dialog) => dialog.accept());
    await id('review-discard').click();
    assert.equal(await id('review-note').inputValue(), '');
    await p.reload();
    assert.equal(await id('review-note').inputValue(), '');
    console.log('PASS review draft, route changes, export and discard', mode);
    await p.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
