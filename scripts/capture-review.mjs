import fs from 'node:fs/promises';
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const all = [
  ...(await fs.readFile('apps/web/src/data/demos.ts', 'utf8')).matchAll(/id: '([^']+)'/g),
].map((m) => m[1]);
const ids = process.env.ONLY_DEMOS?.split(',') || all;
const base = process.env.BASE_URL || 'http://127.0.0.1:5182/ui-designs/';
const dir = 'apps/web/public/review/after';
if (!ids.every((id) => all.includes(id))) throw Error('Unknown study');
await fs.mkdir(dir, { recursive: true });
const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const results = [];
try {
  for (const width of (process.env.WIDTHS || '1440,390,768').split(',').map(Number)) {
    assert.ok([1440, 768, 390].includes(width));
    const viewport = { width, height: width === 1440 ? 1000 : width === 768 ? 1024 : 844 };
    const p = await b.newPage({ viewport, reducedMotion: 'reduce', hasTouch: width === 390 });
    let errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('response', (r) => {
      if (r.status() >= 400 && r.url().startsWith(base)) errors.push(r.url());
    });
    for (const id of ids) {
      errors = [];
      await p.goto(base + '?capture=' + id + '#/' + id, { waitUntil: 'domcontentloaded' });
      await p.locator('#demo-content > :not(.route-message)').first().waitFor();
      if (await p.locator('[data-viewer]').count())
        await p.locator('[data-status=ready]').waitFor();
      if (id === 'wet-paint-flow') {
        // Compare the same artwork even though the live editor opens a random painting.
        const studio = p.frameLocator('iframe');
        await studio.locator('html[data-active-scene-id]').waitFor({ state: 'attached' });
        await studio.locator('[data-scene-id="wheat-field-cypresses"]').dispatchEvent('click');
        await studio
          .locator('html[data-active-scene-id="wheat-field-cypresses"]')
          .waitFor({ state: 'attached' });
      }
      await p.evaluate(() => document.fonts.ready);
      await p.waitForTimeout(id === 'wet-paint-flow' ? 5400 : 330);
      const metrics = await p.evaluate(() => {
        const content = document.querySelector('#demo-content'),
          main = content.children[0],
          rect = main.getBoundingClientRect(),
          css = getComputedStyle(main);
        const btns = [...content.querySelectorAll('button,a,input,select,textarea')].filter(
          (e) => e.getBoundingClientRect().width > 1,
        );
        const tiny = btns.filter(
          (e) => Math.min(e.getBoundingClientRect().height, e.getBoundingClientRect().width) < 24,
        );
        const h1 = content.querySelector('h1')?.innerText?.slice(0, 42);
        return {
          overflow: document.documentElement.scrollWidth > innerWidth + 1,
          edge: [Math.round(rect.left), Math.round(innerWidth - rect.right)],
          inset: [css.paddingLeft, css.paddingRight],
          tiny: tiny.length,
          controls: btns.length,
          testids: content.querySelectorAll('[data-testid]').length,
          h1,
          failed: document.body.innerText.includes('This study couldn’t open.'),
        };
      });
      assert.ok(
        !metrics.failed && !metrics.overflow && !metrics.tiny && !errors.length,
        JSON.stringify({ id, width, metrics, errors }),
      );
      const shot = await p.screenshot({
        clip: { x: 0, y: 48, width, height: viewport.height - 48 },
      });
      const webp = await p.evaluate(async (data) => {
        const im = new Image();
        im.src = 'data:image/png;base64,' + data;
        await im.decode();
        const canvas = document.createElement('canvas');
        canvas.width = Math.min(960, im.width);
        canvas.height = Math.round((canvas.width * im.height) / im.width);
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(im, 0, 0, canvas.width, canvas.height);
        return canvas.toDataURL('image/webp', 0.86).split(',')[1];
      }, shot.toString('base64'));
      await fs.writeFile(dir + '/' + id + '-' + width + '.webp', Buffer.from(webp, 'base64'));
      const row = { id, width, ...metrics, errors };
      results.push(row);
      console.log(JSON.stringify(row));
    }
    await p.close();
  }
  if (process.env.METRICS_FILE)
    await fs.writeFile(process.env.METRICS_FILE, JSON.stringify(results, null, 2));
  assert.deepEqual(
    results.filter((v) => v.failed || v.overflow || v.errors.length),
    [],
  );
} finally {
  await b.close();
}
