import assert from 'node:assert/strict';
import { chromium, firefox } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';

const base = process.env.BASE_URL || 'http://127.0.0.1:5182/ui-designs/';
const engine = process.env.BROWSER === 'firefox' ? firefox : chromium;
const browser = await engine.launch({
  headless: true,
  ...(engine === chromium && process.env.CHROMIUM_PATH
    ? { executablePath: process.env.CHROMIUM_PATH }
    : {}),
});
try {
  for (const width of [1360, 390]) {
    const touch = width === 390;
    const context = await browser.newContext({
      viewport: { width, height: 844 },
      hasTouch: touch,
      reducedMotion: 'reduce',
      acceptDownloads: true,
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const activate = (locator) => (touch ? locator.tap() : locator.press('Enter'));
    const button = (name) => page.getByRole('button', { name, exact: typeof name === 'string' });
    const search = page.getByRole('searchbox', { name: 'Search designs' });
    const audit = async () => {
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .analyze();
      assert.deepEqual(
        violations.map((v) => [v.id, v.nodes[0]?.html]),
        [],
      );
    };
    await page.goto(base, { waitUntil: 'networkidle' });
    const total = await page.locator('article').count();
    assert.ok(total > 0);
    assert.equal(
      await page
        .locator('article img')
        .first()
        .evaluate(
          (img) => new URL(img.currentSrc).pathname.includes('/small/') && img.naturalWidth > 0,
        ),
      true,
    );
    await audit();
    await activate(button('Save Paper Worlds'));
    await activate(button('List view'));
    await activate(button(/^Saved 1/));
    assert.equal(await page.locator('article').count(), 1);
    await audit();
    await activate(page.getByRole('link', { name: 'Paper Worlds', exact: true }));
    await page.getByRole('navigation', { name: 'Browse demos' }).waitFor();
    await search.waitFor({ state: 'detached' });
    await activate(page.getByRole('link', { name: 'Browser Designs', exact: true }));
    await search.waitFor();
    assert.equal(await button('List view').getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator('article').count(), 1);
    await page.reload();
    await activate(button(/^Saved 1/));
    await activate(button('Save Paper Worlds'));
    await page.getByText('No saved designs yet').waitFor();
    assert.ok(await button('Surprise me').isDisabled());
    await activate(button('Show all designs'));
    assert.equal(await page.locator('article').count(), total);
    await search.fill('pixel companion');
    await page.getByRole('combobox').selectOption({ label: 'Get organized' });
    await page.getByText('No designs found').waitFor();
    await page.getByRole('combobox').selectOption({ label: 'Make something' });
    await activate(button('Surprise me'));
    await page.waitForURL(/#\/botlab$/);
    await page.goto(base + '?test=documents#/eragon');
    await page.locator('main article h3 button').first().waitFor();
    assert.equal(await page.locator('main article h3 button').count(), 3);
    await activate(button('Research archive'));
    await page.getByRole('dialog', { name: 'Research archive' }).waitFor();
    await page.keyboard.press('Escape');
    await page.goto(base + '?test=fields#/origins-lab');
    const canvas = page.locator('canvas');
    await canvas.waitFor();
    const bitmap = () => canvas.evaluate((c) => c.toDataURL());
    const before = await bitmap();
    if (touch) await canvas.tap({ position: { x: 90, y: 90 } });
    else await canvas.hover({ position: { x: 90, y: 90 } });
    assert.notEqual(await bitmap(), before);
    await activate(button('Prism Grid'));
    await page.getByRole('heading', { name: 'Prism Grid' }).waitFor();
    assert.ok(await page.getByRole('slider', { name: 'Density' }).isVisible());
    await page.goto(base + '?test=art#/pixel-dreams');
    const art = page.getByRole('button', { name: /ANGEL GARDEN/ });
    await art.waitFor();
    assert.ok(
      !(await page.evaluate(() =>
        performance.getEntriesByType('resource').some((e) => /dither\d\.png$/.test(e.name)),
      )),
    );
    await activate(art);
    const original = page.getByRole('dialog').locator('img');
    await original.evaluate((img) => img.decode());
    assert.match(await original.getAttribute('src'), /dither1\.png$/);
    const download = page.waitForEvent('download');
    await activate(page.getByRole('link', { name: /Download artwork/ }));
    assert.equal((await download).suggestedFilename(), 'angel-garden.png');
    await page.goto(base + '?test=storage#/');
    const bookmark = button('Save The Apartment');
    await bookmark.waitFor();
    await page.evaluate(() => {
      const write = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key, value) {
        if (key === 'browser-designs:saved:v1') throw Error('quota');
        write.call(this, key, value);
      };
    });
    await activate(bookmark);
    const warning = page.getByTestId('draft-recovery');
    await warning.waitFor();
    const gaps = await warning.evaluate((panel) => {
      const bounds = panel.getBoundingClientRect();
      const status = panel.querySelector('[role=status]').getBoundingClientRect();
      const actions = panel.lastElementChild.getBoundingClientRect();
      return [
        status.left - bounds.left,
        bounds.right - status.right,
        status.top - bounds.top,
        bounds.bottom - actions.bottom,
        actions.top - status.bottom,
        document.querySelector('[data-testid="gallery-card"]').getBoundingClientRect().top -
          bounds.bottom,
      ];
    });
    assert.deepEqual(gaps.map(Math.round), [12, 12, 12, 12, 8, 16]);
    assert.equal(await page.getByTestId('gallery-storage').count(), 0);
    await audit();
    page.once('dialog', (d) => d.accept());
    await activate(page.getByTestId('draft-discard'));
    await warning.waitFor({ state: 'detached' });
    assert.equal(await bookmark.getAttribute('aria-pressed'), 'false');
    assert.deepEqual(errors, []);
    console.log(
      'PASS',
      width,
      'gallery views, bookmarks, discovery, mobile documents, field input and original artwork',
    );
    await context.close();
  }
} finally {
  await browser.close();
}
