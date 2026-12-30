import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';

const base = process.env.BASE_URL || 'http://127.0.0.1:5182/ui-designs/';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  for (const width of [1440, 390]) {
    const context = await browser.newContext({
      viewport: { width, height: 850 },
      hasTouch: width === 390,
      reducedMotion: width === 390 ? 'reduce' : 'no-preference',
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const button = (name) => page.getByRole('button', { name, exact: true });
    const activate = async (locator) => (width === 390 ? locator.tap() : locator.press('Enter'));
    const open = async (id) => {
      await page.goto(base + '#/' + id);
      await page
        .getByRole('heading', {
          name: id === 'soundprint' ? 'Soundprint' : 'Transit Desk',
          exact: false,
        })
        .first()
        .waitFor();
    };
    await open('soundprint');
    const pixels = () => page.locator('canvas').evaluate((c) => c.toDataURL());
    await activate(button('New phrase'));
    assert.ok(await button('Download print ↓').isDisabled());
    await activate(button('Play C4'));
    const first = await pixels();
    for (const key of ['E4', 'G4', 'C5']) await activate(button('Play ' + key));
    assert.notEqual(await pixels(), first);
    await activate(button('▶ Play phrase'));
    await page.waitForFunction(
      () => document.querySelectorAll('[data-active=true]')[0]?.textContent === 'E4',
    );
    await activate(button('Freeze passage'));
    assert.ok(await button('Play C4').isDisabled());
    await page.getByRole('img', { name: /harmonic print, [23] notes/ }).waitFor();
    const beforeInk = await pixels();
    await activate(button('Tide'));
    const poster = await pixels();
    assert.notEqual(poster, beforeInk);
    const downloaded = page.waitForEvent('download');
    await activate(button('Download print ↓'));
    const download = await downloaded;
    assert.equal(download.suggestedFilename(), 'soundprint-tide.png');
    const data = await fs.readFile(await download.path());
    assert.equal(data.readUInt32BE(16), 1000);
    assert.equal(data.readUInt32BE(20), 700);
    assert.equal(data.toString('base64'), poster.split(',')[1]);
    assert.deepEqual(
      (await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id),
      [],
    );
    await open('transit-desk');
    const time = page.getByRole('slider', { name: 'Shift time' });
    await activate(button('Reserve telescope'));
    await activate(page.getByRole('button', { name: /Sable Arc/ }));
    assert.ok(await button('Reserve telescope').isDisabled());
    await page.getByText('Telescope already reserved during this exposure.').waitFor();
    await activate(page.getByRole('button', { name: /Next available/ }));
    assert.equal(await time.inputValue(), '8');
    await activate(button('Reserve telescope'));
    await page.reload();
    await page.getByRole('heading', { name: 'Shift plan' }).waitFor();
    assert.equal(await page.getByRole('button', { name: /^Remove / }).count(), 2);
    await activate(page.getByRole('button', { name: /Iris Drift/ }));
    await page.getByText('Target below the horizon during this exposure.').waitFor();
    await activate(page.getByRole('button', { name: /Next available/ }));
    assert.equal(await time.inputValue(), '10');
    await time.press('End');
    await page.getByText('The exposure runs past the end of the shift.').waitFor();
    await activate(page.getByRole('button', { name: /^Remove Vela Minor/ }));
    assert.equal(await page.getByRole('button', { name: /^Remove / }).count(), 1);
    assert.deepEqual(
      (await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id),
      [],
    );
    assert.deepEqual(errors, []);
    console.log(
      'PASS',
      width,
      'compose, freeze, matching PNG, clash resolution, persistence, shift limits and axe',
    );
    await context.close();
  }
  const hosts = new Set();
  for (const [id, expected] of [
    ['', []],
    ['shopify', ['manrope']],
    ['content-architecture', ['jetbrains-mono', 'inter']],
  ]) {
    const context = await browser.newContext();
    const page = await context.newPage();
    page.on('request', (req) => hosts.add(new URL(req.url()).hostname));
    await page.goto(base + '?fonts=' + id + '#/' + id, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const fonts = await page.evaluate(() =>
      performance
        .getEntriesByType('resource')
        .map((r) => r.name)
        .filter((n) => n.includes('.woff2')),
    );
    for (const name of expected)
      assert.ok(
        fonts.some((f) => f.includes(name)),
        name + ' should load',
      );
    assert.equal(fonts.length, expected.length);
    console.log(
      'PASS font requests',
      id || 'gallery',
      fonts.map((f) => f.split('/').pop()),
    );
    await context.close();
  }
  assert.ok(!hosts.has('fonts.googleapis.com') && !hosts.has('fonts.gstatic.com'));
} finally {
  await browser.close();
}
