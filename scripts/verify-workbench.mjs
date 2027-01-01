import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const base = process.env.BASE_URL || 'http://127.0.0.1:5182/ui-designs/';
const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  for (const width of [1360, 390]) {
    const p = await b.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    p.setDefaultTimeout(11000);
    const btn = (name) => p.getByRole('button', { name, exact: typeof name === 'string' });
    const press = async (name) => {
      await btn(name).focus();
      await p.keyboard.press('Enter');
    };
    const focused = (el) => el.evaluate((node) => node === document.activeElement);
    await p.goto(base);
    for (const name of ['The Apartment', 'Shadowplay']) await press('Save ' + name);
    await press(/^Saved 2/);
    await p.waitForFunction(() => document.querySelectorAll('article').length === 2);
    await press('Save The Apartment');
    await btn('Save The Apartment').waitFor({ state: 'detached' });
    assert.ok(await focused(btn('Save Shadowplay')), 'focus moves to next bookmark');
    await press('Save Shadowplay');
    await btn('Show all designs').waitFor();
    assert.ok(await focused(btn('Show all designs')), 'focus moves to empty state action');
    assert.equal(await p.getByRole('navigation', { name: 'Resources' }).count(), 1);
    console.log('PASS saved-list focus', width);
    await p.goto(base + '#/originkit');
    const search = p.getByRole('searchbox', { name: 'Search motion experiments' });
    await search.fill('mesh');
    assert.equal(await p.locator('article').count(), 1);
    await btn('View Mesh Hover source').click();
    await p
      .getByRole('dialog')
      .locator('pre')
      .filter({ hasText: 'export function MeshHover' })
      .waitFor();
    await p.keyboard.press('Escape');
    await search.fill('');
    assert.equal(await p.locator('article').count(), 23);
    const t = (id) => p.getByTestId(id);
    const gutters = async (id, inset) => {
      const rect = await t(id).boundingBox();
      assert.ok(
        rect && Math.abs(rect.x - inset) <= 1 && Math.abs(width - rect.x - rect.width - inset) <= 1,
        JSON.stringify(rect),
      );
    };
    await t('compare-experiments').click();
    await t('compare-choice-1').selectOption('9');
    assert.equal(await t('experiment-pair').locator('article').count(), 2);
    await t('replay-both').click();
    await t('compare-experiments').click();
    await gutters('motion-workbench', width === 390 ? 16 : 60);
    await p.evaluate(() => window.scrollTo(0, 0));
    if (process.env.SCREEN_DIR)
      await p.screenshot({ path: process.env.SCREEN_DIR + '/motion-' + width + '.jpg' });
    assert.ok(await t('motion-quiet').isChecked());
    await t('motion-reverse').click();
    const pos = () => t('spring-marker').evaluate((e) => parseFloat(e.style.left));
    assert.equal(await pos(), 25);
    await t('motion-stiffness').press('ArrowRight');
    await t('curve-linear').click();
    await t('motion-source').click();
    await t('source-panel').waitFor();
    const [download] = await Promise.all([
      p.waitForEvent('download'),
      t('source-download').click(),
    ]);
    const code = await fs.readFile(await download.path(), 'utf8');
    assert.match(code, /"stiffness": 175/);
    assert.match(code, /"curve": "Linear"/);
    await p.keyboard.press('Escape');
    for (const id of ['hover', 'click', 'entrance', 'loop', 'scroll', 'drag']) {
      await t('trigger-' + id).click();
      assert.ok(await p.locator('article').count());
    }
    await t('swatch-2').focus();
    await p.keyboard.press('ArrowRight');
    assert.equal(await t('swatch-3').getAttribute('aria-pressed'), 'true');
    const target = await t('swatch-3').boundingBox();
    await p.mouse.move(target.x + 64, target.y + 65);
    await p.mouse.down();
    await p.mouse.move(target.x + 4, target.y + 65, { steps: 5 });
    await p.mouse.up();
    assert.equal(await t('swatch-4').getAttribute('aria-pressed'), 'true');
    console.log('PASS trigger discovery, keyboard, drag, live source and reduced motion', width);
    await p.goto(base);
    const snap = async (name) => {
      await p.evaluate(() => document.fonts.ready);
      await p.evaluate(() => window.scrollTo(0, 0));
      assert.ok(
        await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        'overflow ' + name,
      );
      if (process.env.SCREEN_DIR)
        await p.screenshot({ path: process.env.SCREEN_DIR + '/' + name + '-' + width + '.jpg' });
    };
    await t('gallery-components').waitFor();
    await snap('gallery');
    await t('gallery-components').click();
    await t('source-panel').getByText('Button.tsx', { exact: true }).waitFor();
    const [bundle] = await Promise.all([
      p.waitForEvent('download'),
      t('source-bundle-save').click(),
    ]);
    const pack = JSON.parse(await fs.readFile(await bundle.path(), 'utf8'));
    assert.match(pack.files['components/ui/Button.module.css'], /\.button/);
    await btn('Button.module.css').click();
    await t('source-panel').locator('pre').filter({ hasText: '.button' }).waitFor();
    await t('files-back').click();
    await t('files-query').fill('useStoredState.ts');
    await t('source-file').click();
    await t('source-panel').locator('pre').filter({ hasText: 'keepOriginal' }).waitFor();
    await snap('library');
    await t('resource-review').click();
    await t('review-layout').waitFor();
    await gutters('review-layout', width === 390 ? 16 : 32);
    assert.equal(await t('review-study').locator('option').count(), 45);
    const shots = async () => {
      for (const side of ['before', 'after']) await t('shot-' + side).evaluate((el) => el.decode());
    };
    await shots();
    await snap('review');
    await t('review-wipe').press('ArrowRight');
    assert.equal(await t('review-wipe').inputValue(), '51');
    await t('review-side').click();
    assert.equal(await t('review-wipe').count(), 0);
    for (const n of [390, 768]) {
      await t('review-width-' + n).click();
      await shots();
    }
    await t('review-interaction').selectOption({ label: 'Revise' });
    await t('review-note').fill('Camera needs a second look.');
    assert.equal(await t('review-status').textContent(), 'Needs work');
    await t('review-next').click();
    assert.equal(await t('review-note').inputValue(), '');
    await p.reload();
    assert.equal(await t('review-note').inputValue(), 'Camera needs a second look.');
    await p.evaluate(() => localStorage.setItem('browser-designs:reviews:v1', '{}'));
    await t('review-note').fill('Keep this draft');
    await t('review-warning').waitFor();
    const [exported] = await Promise.all([p.waitForEvent('download'), t('review-export').click()]);
    const contents = JSON.parse(await fs.readFile(await exported.path(), 'utf8'));
    assert.equal(contents.reviews['the-apartment'].note, 'Keep this draft');
    assert.equal(await p.evaluate(() => localStorage.getItem('browser-designs:reviews:v1')), '{}');
    console.log('PASS components, review comparison, reload, conflict and export', width);
    await p.emulateMedia({ reducedMotion: 'no-preference' });
    await p.goto(base + '?motion=play#/originkit');
    await t('motion-rate-0.25').click();
    await t('motion-replay').click();
    await p.waitForTimeout(160);
    const during = await pos();
    assert.ok(during > 25 && during < 75, 'slow playback ' + during);
    await t('motion-reverse').click();
    await t('motion-quiet').check();
    assert.equal(await pos(), 25);
    await p.goto(base + '#/after-hours');
    await p.locator('[data-status=ready]').waitFor();
    for (const name of ['Train', 'Metro', 'Aerial', 'Metro', 'Train']) {
      await btn(name).click();
      await p.waitForTimeout(80);
    }
    await p.waitForTimeout(400);
    assert.ok(await p.locator('[data-status=ready]').isVisible());
    console.log('PASS interrupted motion and rapid train changes', width);
    assert.deepEqual(errors, []);
    await p.close();
  }
} finally {
  await b.close();
}
