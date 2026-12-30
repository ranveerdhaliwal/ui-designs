import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import fs from 'node:fs/promises';
const base = process.env.BASE_URL || 'http://127.0.0.1:5182/ui-designs/';
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const errors = [];
const dir = process.env.EXHIBIT_CAPTURES;
if (dir) await fs.mkdir(dir, { recursive: true });
try {
  const width = Number(process.env.EXHIBIT_WIDTH || 1180);
  const page = await browser.newPage({
    viewport: { width, height: 830 },
    reducedMotion: 'reduce',
    acceptDownloads: true,
  });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (
      /THREE.WebGLProgram|Shader Error|Too many active WebGL|Scene initialization failed/.test(
        m.text(),
      )
    )
      errors.push(m.text());
  });
  page.on('response', (r) => {
    if (r.status() >= 400 && r.url().startsWith(base)) errors.push(r.url());
  });
  const viewer = page.locator('[data-viewer]');
  const canvas = viewer.locator('canvas');
  const btn = (name) => page.getByRole('button', { name, exact: true });
  const click = async (name) => btn(name).click();
  const dial = async (label, key = 'End') => page.getByRole('slider', { name: label }).press(key);
  async function capture(name) {
    if (dir) await page.screenshot({ path: dir + '/' + name + '.jpg', quality: 84 });
  }
  async function pixels() {
    await page.waitForTimeout(100);
    return canvas.evaluate((c) => {
      const el = document.createElement('canvas');
      el.width = 96;
      el.height = 72;
      const ctx = el.getContext('2d');
      ctx.drawImage(c, 0, 0, 96, 72);
      const rgba = ctx.getImageData(0, 0, 96, 72).data;
      let hash = 0;
      for (const byte of rgba) hash = (Math.imul(hash, 31) + byte) | 0;
      return [hash, new Set(rgba).size];
    });
  }
  async function change(action, label) {
    const before = (await pixels())[0];
    await action();
    assert.notEqual((await pixels())[0], before, label + ' must change the rendering');
  }
  async function drag(start, end) {
    await canvas.scrollIntoViewIfNeeded();
    const { x, y, width: w, height: h } = await canvas.boundingBox();
    await page.mouse.move(x + start[0] * w, y + start[1] * h);
    await page.mouse.down();
    await page.mouse.move(x + end[0] * w, y + end[1] * h, { steps: 4 });
    await page.mouse.up();
  }
  async function open(route) {
    await page.goto(base + '#/' + route);
    await page.locator('[data-viewer="' + route + '"][data-status=ready]').waitFor();
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await canvas.count(), 1);
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      true,
    );
    assert.ok((await pixels())[1] > 30, route + ' must render detail');
    await capture(route);
  }
  async function save(button, ext) {
    const [download] = await Promise.all([page.waitForEvent('download'), click(button)]);
    assert.ok(download.suggestedFilename().endsWith(ext));
    const content = await fs.readFile(await download.path());
    if (ext === '.png') assert.ok(content.length > 4000);
    else assert.ok(content.toString().includes('Across the valley'));
    await download.delete();
  }
  await open('the-apartment');
  await change(() => click('Daylight'), 'lamps');
  await change(() => click('Remove walls'), 'walls');
  await click('Restore walls');
  await click('Night');
  await page.getByRole('button', { name: /Bedroom/ }).click();
  await click('Open project drawer');
  await page.getByRole('link', { name: 'Paper Worlds', exact: true }).waitFor();
  await capture('bedroom');
  await change(() => drag([0.5, 0.5], [0.65, 0.48]), 'orbit');
  console.log('PASS Apartment lights, walls, drawer and orbit');
  await open('shadowplay');
  await change(() => drag([0.55, 0.5], [0.26, 0.5]), 'shadow light');
  await click('Align beam ↗');
  await click('Swift');
  await click('Type');
  await change(() => page.getByLabel('Shadow text').fill('HI'), 'stencil');
  await change(() => dial('Scatter', 'Home'), 'scatter');
  await click('Steel');
  await capture('type');
  console.log('PASS Shadowplay beam, alignment, word and scatter');
  await open('abyss');
  await change(() => click('500 m'), 'depth');
  await capture('whale');
  await click('1000 m');
  await change(() => click('Torch off'), 'torch');
  await capture('ruins');
  console.log('PASS Abyss depth and torch');
  await open('chroma-glass');
  await change(() => click('Decanter'), 'decanter');
  await click('Iris');
  await capture('decanter');
  await change(() => dial('Frost'), 'roughness');
  await click('Totem');
  await click('Mint');
  await change(() => drag([0.4, 0.4], [0.85, 0.5]), 'studio light');
  await click('Restore defaults');
  await click('Low resolution');
  assert.ok(await canvas.evaluate((c) => c.width < c.clientWidth));
  await save('Save view', '.png');
  console.log('PASS Glass forms, finishes, light, economy mode and PNG');
  await open('fold');
  await change(() => click('Crane'), 'crane');
  await capture('crane');
  await change(() => dial('Wing lift'), 'wings');
  await click('Letter');
  await page.getByLabel('Your name').fill('Test');
  await page.getByRole('textbox', { name: 'Note', exact: true }).fill('Across the valley');
  await click('Seal note locally');
  await capture('letter');
  await save('Save note', '.txt');
  console.log('PASS Fold hinges, crane, envelope and local note');
  await open('gravity-department');
  await change(() => click('Launch ↗'), 'impulse');
  await click('Reset');
  await change(() => click('Up'), 'gravity');
  await capture('physics');
  await click('Zero G');
  await page.getByLabel('Project parcel', { exact: true }).selectOption('2');
  assert.ok(
    (await page.getByRole('link', { name: /Visit/ }).getAttribute('href')).endsWith(
      '/paper-worlds',
    ),
  );
  console.log('PASS Gravity impulse, reset, gravity and parcel link');
  await open('strata');
  await change(() => dial('Erosion'), 'erosion');
  await change(() => drag([0.4, 0.4], [0.65, 0.5]), 'section');
  await click('Section');
  await capture('section');
  console.log('PASS Strata erosion, slice and cross-section');
  await open('after-hours');
  await change(() => click('Haze'), 'weather');
  await click('Clear');
  for (const view of ['Street', 'Train', 'Garden', 'Metro', 'Aerial']) {
    await change(() => click(view), view);
    await capture(view);
  }
  let count = 0;
  for (const d of ['Templates', 'Tools', 'Components', 'Effects']) {
    await click(d + ' ↗');
    const dialog = page.getByRole('dialog');
    await dialog.waitFor();
    count += await dialog.getByRole('link').count();
    await page.keyboard.press('Escape');
  }
  assert.equal(count, 44);
  console.log('PASS After Hours five cameras, weather and all 44 gallery destinations');
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
