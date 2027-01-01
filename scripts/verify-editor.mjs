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
    await id('review-next').click();
    const next = await id('review-study').inputValue();
    await id('resource-home').click();
    await p.waitForURL('**/#/');
    await p.goBack();
    assert.equal(await id('review-study').inputValue(), next, 'selected study after navigation');
    await id('review-prev').click();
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
  // A hash navigation unmounts the editor without unloading the document.
  {
    const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
    p.setDefaultTimeout(6500);
    p.on('pageerror', (error) => errors.push(error.message));
    const id = (name) => p.getByTestId(name);
    const warns = () =>
      p.evaluate(() => !window.dispatchEvent(new Event('beforeunload', { cancelable: true })));
    await p.goto(base + '#/presentations');
    await id('slide-deck-set-show-notes').click();
    await id('slide-deck-select').selectOption('aurora');
    await id('slide-deck-next-slide').click();
    await p.evaluate(() => {
      const write = Storage.prototype.setItem;
      Storage.prototype.setItem = function (name, value) {
        if (
          !window.allow &&
          (name === 'editorial-deck-notes-v1' || name === 'browser-designs-time-v1')
        )
          throw new DOMException('Full', 'QuotaExceededError');
        write.call(this, name, value);
      };
    });
    const note = id('slide-deck-textarea');
    await note.fill('private-note-482');
    await id('demo-home').click();
    await p.waitForURL('**/#/');
    await p.goBack();
    await id('slide-deck').waitFor();
    if (!(await note.isVisible())) await id('slide-deck-set-show-notes').click();
    assert.equal(await note.inputValue(), 'private-note-482', 'unsaved slide and theme after Back');
    assert.ok(await warns());
    await id('slide-deck-next-slide').focus();
    await id('demo-home').click();
    await p.waitForURL('**/#/');
    await p.evaluate(() => (location.hash = '/responsive-showcase'));
    await id('responsive-ready').click();
    await id('responsive-landing-new-task').fill('draft-task-482');
    await id('responsive-landing-add-priority').click();
    await id('demo-home').click();
    await p.waitForURL('**/#/');
    await p.evaluate((k) => {
      window.allow = true;
      localStorage.setItem(k, JSON.stringify({ 'aurora-1': 'Other writer' }));
      localStorage.setItem('browser-designs-time-v1', '[ ]');
    }, key);
    await p.goBack();
    await id('responsive-ready').click();
    await p.getByText('draft-task-482', { exact: true }).waitFor();
    await id('editor-toolbar-undo').click();
    assert.equal(await p.getByText('draft-task-482', { exact: true }).count(), 0);
    await id('editor-toolbar-redo').click();
    await p.getByText('draft-task-482', { exact: true }).waitFor();
    assert.equal(await p.evaluate(() => localStorage.getItem('browser-designs-time-v1')), '[ ]');
    const [file] = await Promise.all([p.waitForEvent('download'), id('draft-export').click()]);
    assert.equal(
      JSON.parse(await fs.readFile(await file.path(), 'utf8'))[0].text,
      'draft-task-482',
    );
    p.once('dialog', (dialog) => dialog.accept());
    await id('draft-discard').click();
    assert.equal(await p.getByText('draft-task-482', { exact: true }).count(), 0);
    assert.equal(await p.evaluate(() => localStorage.getItem('browser-designs-time-v1')), '[ ]');
    assert.ok(await warns(), 'another draft is still unsaved');
    await p.evaluate(() => (location.hash = '/presentations'));
    assert.equal(await note.inputValue(), 'private-note-482');
    await note.fill('continued-482');
    assert.equal(
      JSON.parse(await p.evaluate((k) => localStorage.getItem(k), key))['aurora-1'],
      'Other writer',
    );
    await p.evaluate(() => {
      URL.createObjectURL = () => {
        throw Error('denied');
      };
    });
    await id('slide-deck-download-blob').click();
    await id('notes-export-error').waitFor();
    p.once('dialog', (dialog) => dialog.dismiss());
    await id('notes-discard').click();
    assert.equal(await note.inputValue(), 'continued-482');
    p.once('dialog', (dialog) => dialog.accept());
    await id('notes-discard').click();
    assert.equal(await note.inputValue(), 'Other writer');
    assert.equal(await warns(), false);
    await p.close();
    console.log(
      'PASS simultaneous drafts, Back, history, stale bytes, download failure and discard',
    );
  }
  for (const [route, action, error] of [
    ['operations', 'operations-workspace-export-view', 'workspace-export-error'],
    ['botlab', 'botlab-app-project-json', 'botlab-export-error'],
    ['wellness-app', 'wellness-app-download-blob', 'journal-export-error'],
  ]) {
    const page = await browser.newPage({ viewport: { width: 320, height: 800 } });
    page.setDefaultTimeout(5500);
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(base + '#/' + route);
    const id = (name) => page.getByTestId(name);
    if (route === 'botlab') await id('botlab-app-set-menu-open').click();
    if (route === 'wellness-app') {
      await page.getByRole('button', { name: 'You', exact: true }).click();
      await id('wellness-name').fill('journal-marker-482');
      const [file] = await Promise.all([page.waitForEvent('download'), id(action).click()]);
      assert.equal(
        JSON.parse(await fs.readFile(await file.path(), 'utf8')).name,
        'journal-marker-482',
      );
    }
    await id(action).waitFor();
    await page.evaluate(() => {
      URL.createObjectURL = () => {
        throw Error('download denied');
      };
    });
    await id(action).click();
    await id(error).waitFor();
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      route,
    );
    if (route === 'wellness-app')
      assert.equal(await id('wellness-name').inputValue(), 'journal-marker-482');
    await page.close();
  }
  console.log('PASS workspace, project and private journal export failures');
  {
    const page = await browser.newPage({
      viewport: { width: 768, height: 1000 },
      reducedMotion: 'reduce',
    });
    page.setDefaultTimeout(4800);
    page.on('pageerror', (e) => errors.push(e.message));
    const id = (name) => page.getByTestId(name);
    await page.goto(base + '#/botlab');
    await page.getByRole('button', { name: /sprite maker studio/ }).click();
    const pixel = page.getByRole('button', { name: 'Pixel 1, 1: transparent', exact: true });
    await pixel.press('Space');
    const cancel = () => page.once('dialog', (d) => d.dismiss());
    cancel();
    await id('sprite-studio-slot').selectOption('body');
    assert.equal(
      await id('sprite-studio-slot').inputValue(),
      'head',
      'layer switch requires consent',
    );
    cancel();
    await page.getByRole('button', { name: /mascot constructor/ }).click();
    await id('sprite-studio').waitFor();
    cancel();
    await id('demo-home').click();
    await page.getByRole('button', { name: 'Pixel 1, 1: a', exact: true }).waitFor();
    const dialog = page.waitForEvent('dialog');
    cancel();
    await page.getByRole('button', { name: 'Load robot 1', exact: true }).click();
    await dialog;
    assert.equal(await page.evaluate(() => localStorage.getItem('botlab-draft-v1')), null);
    await page.getByRole('button', { name: 'Pixel 1, 1: a', exact: true }).waitFor();
    await id('sprite-studio-on-apply-custom-part').click();
    const stored = () => page.evaluate(() => localStorage.getItem('botlab-draft-v1'));
    const input = id('botlab-app-import-bot-lab-project');
    const project = JSON.parse(await stored());
    await page.evaluate(() => {
      const read = File.prototype.text;
      File.prototype.text = async function () {
        if (this.name === 'slow.json') await new Promise((done) => (window.releaseImport = done));
        return read.call(this);
      };
    });
    const open = (name) =>
      input.setInputFiles({
        name: name + '.json',
        mimeType: 'application/json',
        buffer: Buffer.from(
          JSON.stringify({ ...project, parts: { head: { ...project.parts.head, name } } }),
        ),
      });
    await open('slow');
    await page.waitForFunction(() => !!window.releaseImport);
    await open('latest');
    await page.getByText('latest (custom)').waitFor();
    await page.evaluate(async () => {
      window.releaseImport();
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    });
    assert.equal(
      JSON.parse(await stored()).parts.head.name,
      'latest',
      'late import replaced newer project',
    );
    await page.goto(base + '#/operations');
    await page.getByRole('button', { name: /Resolve invoice mismatch/ }).click();
    await page.evaluate(() => {
      Storage.prototype.setItem = () => {
        throw Error('full');
      };
    });
    await id('operations-workspace-textarea').fill('marker-private-482');
    await id('detail-save-status')
      .filter({ hasText: /unsaved/i })
      .waitFor();
    await page.keyboard.press('Escape');
    const read = async (name) => {
      const [file] = await Promise.all([page.waitForEvent('download'), id(name).click()]);
      return fs.readFile(await file.path(), 'utf8');
    };
    assert.match(await read('draft-export'), /marker-private-482/);
    assert.doesNotMatch(await read('operations-workspace-export-view'), /marker-private-482/);
    await page.close();
    console.log(
      'PASS sprite cancel, interrupted imports, private workspace JSON and note-free CSV',
    );
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
