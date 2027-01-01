import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  const context = await b.newContext({
    viewport: { width: 1360, height: 900 },
    reducedMotion: 'no-preference',
    permissions: ['clipboard-read', 'clipboard-write'],
  });
  const p = await context.newPage();
  p.setDefaultTimeout(11000);
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  const t = (id) => p.getByTestId(id);
  const base = process.env.BASE_URL || 'http://127.0.0.1:5182/ui-designs/';
  await p.goto(base, { waitUntil: 'networkidle' });
  const network = await p.evaluate(() =>
    performance
      .getEntriesByType('resource')
      .filter(
        (e) =>
          e.name.includes('/review/') || /three\.module|Gravity-|Components-|Review-/.test(e.name),
      )
      .map((e) => e.name),
  );
  assert.deepEqual(network, []);
  console.log('Gallery keeps review assets, catalogue and heavy scenes off initial network');
  await p.goto(base + '#/originkit');
  await t('motion-source').click();
  await t('source-copy').click();
  assert.match(await p.evaluate(() => navigator.clipboard.readText()), /export function spring/);
  await p.keyboard.press('Escape');
  const find = async (query) => {
    await t('origin-kit-landing-query').fill(query);
    await t('component-card').first().scrollIntoViewIfNeeded();
  };
  await find('Snowfall');
  const flake = t('snowfall').locator('div').first();
  await flake.waitFor({ state: 'attached' });
  await p.waitForTimeout(350);
  const first = await flake.evaluate((e) => e.getBoundingClientRect().top);
  await p.waitForTimeout(490);
  const last = await flake.evaluate((e) => e.getBoundingClientRect().top);
  console.log('Flake traveled', last - first, 'px');
  assert.ok(Math.abs(last - first) > 3);
  await find('Pixel Drift');
  const pixel = t('pixel-drift').locator('div').first();
  await pixel.waitFor({ state: 'attached' });
  const opacity = await pixel.evaluate((e) => getComputedStyle(e).opacity);
  await p.waitForFunction((value) => {
    const target = document.querySelector('[data-testid="pixel-drift"] > div');
    return target && getComputedStyle(target).opacity !== value;
  }, opacity);
  console.log('Pixel opacity changes during normal playback');
  await find('Infinite Gallery');
  const track = t('infinite-gallery');
  await track.waitFor();
  await p.waitForTimeout(520);
  assert.ok(await track.evaluate((e) => e.scrollLeft > 0));
  await track.focus();
  const stopped = await track.evaluate((e) => e.scrollLeft);
  await p.waitForTimeout(400);
  assert.ok(Math.abs(stopped - (await track.evaluate((e) => e.scrollLeft))) < 2);
  console.log('Reel runs and yields to keyboard focus');
  await find('');
  await p.waitForFunction(() => document.querySelectorAll('article').length === 23);
  for (const article of await t('component-card').all()) {
    await article.scrollIntoViewIfNeeded();
    const name = await article.getAttribute('data-experiment');
    await article.getByTestId('component-card-show-code').click();
    const file = t('source-panel').locator('strong');
    await file.waitFor();
    const expected = name.replaceAll(' ', '') + '.tsx';
    assert.equal(await file.textContent(), expected);
    await p.keyboard.press('Escape');
  }
  console.log('Verified 23 live source dialogs', errors);
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
