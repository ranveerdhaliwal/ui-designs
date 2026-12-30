import { chromium, firefox } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const base = process.env.BASE_URL || 'http://127.0.0.1:5182/ui-designs/';
const isFirefox = process.env.BROWSER === 'firefox';
const browser = await (isFirefox ? firefox : chromium).launch({
  headless: true,
  ...(!isFirefox && process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}),
  args: isFirefox ? [] : ['--enable-unsafe-swiftshader'],
});
const routes = ['luma-objects', 'archipelago', 'resonance'];
const reports = [];
try {
  for (const width of process.env.WIDTHS
    ? process.env.WIDTHS.split(',').map(Number)
    : [1440, 768, 390])
    for (const reducedMotion of ['no-preference', 'reduce']) {
      const context = await browser.newContext({
        viewport: { width, height: width === 1440 ? 1000 : 844 },
        reducedMotion,
        hasTouch: width === 390,
      });
      await context.route('https://fonts.googleapis.com/**', (r) => r.abort());
      await context.route('https://fonts.gstatic.com/**', (r) => r.abort());
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => {
        if (/THREE.WebGLProgram|Shader Error|Too many active WebGL/.test(m.text()))
          errors.push(m.text());
      });
      for (const route of routes) {
        await page.goto(`${base}#/${route}`);
        await page.locator(`[data-spatial-page="${route}"]`).waitFor();
        const viewer = page.locator('[data-viewer]');
        await page.locator('[data-status="ready"]').waitFor({ timeout: 20000 });
        await viewer.scrollIntoViewIfNeeded();
        await page.waitForTimeout(250);
        assert.equal(await page.locator('canvas[data-spatial-canvas]').count(), 1);
        assert.ok(
          await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
          'no horizontal overflow',
        );
        const canvas = page.locator('canvas[data-spatial-canvas]'),
          host = page.locator('[data-canvas-host]');
        const metrics = await host.evaluate((el) => ({ ...el.dataset }));
        assert.ok(Number(metrics.drawCalls) <= 75, 'draw-call budget');
        assert.ok(Number(metrics.triangles) < 65000, 'geometry budget');
        const pixels = await canvas.evaluate((el) => {
          const copy = document.createElement('canvas');
          copy.width = 64;
          copy.height = 64;
          const ctx = copy.getContext('2d');
          ctx.drawImage(el, 0, 0, 64, 64);
          const data = ctx.getImageData(0, 0, 64, 64).data;
          let opaque = 0;
          const colors = new Set();
          for (let i = 0; i < data.length; i += 4) {
            if (data[i + 3] > 20) {
              opaque++;
              colors.add(`${data[i] >> 4},${data[i + 1] >> 4},${data[i + 2] >> 4}`);
            }
          }
          return { opaque, colors: colors.size };
        });
        assert.ok(
          pixels.opaque > 100 && pixels.colors > 8,
          `nonblank rendered artwork: ${route} ${JSON.stringify(pixels)}`,
        );
        const frames = () => host.getAttribute('data-frames');
        const signature = () => canvas.evaluate((el) => el.toDataURL());
        if (reducedMotion === 'no-preference') {
          const before = await frames();
          await page.waitForTimeout(200);
          assert.notEqual(await frames(), before, 'scene animates');
          await viewer.getByRole('button', { name: 'Pause', exact: true }).click();
        } else
          assert.ok(
            await viewer.getByRole('button', { name: 'Reduced motion', exact: true }).isDisabled(),
          );
        await page.waitForTimeout(100);
        const frozen = await frames();
        const initial = await signature();
        await page.waitForTimeout(150);
        assert.equal(await frames(), frozen, 'paused/reduced scene sleeps');
        await viewer.getByRole('button', { name: 'Rotate right', exact: true }).click();
        assert.ok((await signature()) !== initial, 'rotation changes actual pixels');
        await viewer.getByRole('button', { name: 'Reset view', exact: true }).click();
        assert.ok((await signature()) === initial, 'camera reset restores framing');
        if (width === 390 && reducedMotion === 'reduce' && !isFirefox) {
          const client = await context.newCDPSession(page);
          const box = await canvas.boundingBox();
          const x = box.x + box.width * 0.5,
            y = Math.max(100, box.y + box.height * 0.5);
          const gesture = async (dx, dy) => {
            await client.send('Input.dispatchTouchEvent', {
              type: 'touchStart',
              touchPoints: [{ x, y }],
            });
            for (let step = 1; step <= 6; step++) {
              await client.send('Input.dispatchTouchEvent', {
                type: 'touchMove',
                touchPoints: [{ x: x + (dx * step) / 6, y: y + (dy * step) / 6 }],
              });
              await page.waitForTimeout(20);
            }
            await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
          };
          await gesture(85, 0);
          assert.ok((await signature()) !== initial, 'horizontal touch rotates the scene');
          await viewer.getByRole('button', { name: 'Reset view', exact: true }).click();
          const scrollBefore = await page.evaluate(() => scrollY);
          await gesture(0, -110);
          await page.waitForTimeout(200);
          assert.ok(
            (await page.evaluate(() => scrollY)) > scrollBefore + 30,
            'vertical touch still scrolls the page',
          );
          await client.detach();
        }
        if (route === 'luma-objects') {
          await page.getByRole('button', { name: 'Cobalt', exact: true }).click();
          assert.ok((await signature()) !== initial, 'finish changes pixels');
          const download = page.waitForEvent('download');
          await page.getByRole('button', { name: 'Keep this design' }).click();
          const file = await download;
          const spec = JSON.parse(await fs.readFile(await file.path(), 'utf8'));
          assert.equal(spec.finish, 'Cobalt');
          assert.equal(spec.schema, 1);
        } else if (route === 'archipelago') {
          await page.getByRole('button', { name: 'Discover another island' }).click();
          assert.ok((await signature()) !== initial, 'regeneration changes terrain');
          await page.getByRole('button', { name: 'Evening', exact: true }).click();
          assert.ok(
            (await page
              .getByRole('button', { name: 'Evening', exact: true })
              .getAttribute('aria-pressed')) === 'true',
          );
        } else {
          await page.getByRole('button', { name: 'Ripple', exact: true }).click();
          assert.ok((await signature()) !== initial, 'pattern changes geometry');
        }
        const slider = page.getByRole('slider').first();
        await slider.focus();
        const value = await slider.inputValue();
        await page.keyboard.press('ArrowRight');
        assert.notEqual(await slider.inputValue(), value, 'keyboard range control');
        const pngDownload = page.waitForEvent('download');
        await viewer.getByRole('button', { name: 'Save view', exact: true }).click();
        const png = await pngDownload;
        const bytes = await fs.readFile(await png.path());
        assert.equal(bytes.subarray(1, 4).toString(), 'PNG');
        assert.ok(bytes.length > 5000, 'nonempty exported artwork');
        if (width === 1440 && reducedMotion === 'no-preference') {
          const audit = await new AxeBuilder({ page })
            .include('[data-spatial-page]')
            .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
            .analyze();
          reports.push({
            route,
            width,
            reducedMotion,
            metrics,
            pixels,
            violations: audit.violations.map((v) => ({
              id: v.id,
              nodes: v.nodes.map((n) => n.target),
            })),
          });
          await viewer.getByRole('button', { name: 'Resume', exact: true }).click();
          await page.evaluate(() => {
            const space = document.createElement('div');
            space.id = 'test-spacer';
            space.style.height = '3000px';
            document.body.append(space);
            scrollTo({ top: document.body.scrollHeight, behavior: 'instant' });
          });
          await host.evaluate(
            (el) =>
              new Promise((resolve) => {
                const observer = new IntersectionObserver(([entry]) => {
                  if (!entry.isIntersecting) {
                    observer.disconnect();
                    requestAnimationFrame(() => requestAnimationFrame(resolve));
                  }
                });
                observer.observe(el);
              }),
          );
          const hidden = await frames();
          await page.waitForTimeout(200);
          assert.equal(await frames(), hidden, 'offscreen scene sleeps');
          await page.evaluate(() => document.getElementById('test-spacer').remove());
          await viewer.scrollIntoViewIfNeeded();
          await page.waitForTimeout(180);
          assert.notEqual(await frames(), hidden, 'onscreen scene resumes');
          await canvas.evaluate((el) =>
            el.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext(),
          );
          await page.locator('[data-status="lost"]').waitFor();
          await page.getByRole('button', { name: 'Retry 3D view' }).click();
          await page.locator('[data-status="ready"]').waitFor({ timeout: 20000 });
        }
        if (process.env.CAPTURE_SHOTS === '1' && reducedMotion === 'reduce') {
          await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
          await page.screenshot({ path: `/tmp/spatial-final-${route}-${width}.png` });
        }
        assert.deepEqual(errors, []);
        console.log(
          `PASS ${route} ${width}px / ${reducedMotion}: pixels, controls, capture, lifecycle.`,
        );
      }
      await context.close();
    }
  // An unavailable GPU must leave a usable page and an explicit recovery action.
  const fallback = await browser.newPage();
  await fallback.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === 'webgl2' ? null : original.call(this, type, ...args);
    };
  });
  for (const route of routes) {
    await fallback.goto(`${base}#/${route}`);
    await fallback.locator(`[data-spatial-page="${route}"]`).waitFor();
    await fallback.locator('[data-status="unavailable"]').waitFor();
    assert.ok(await fallback.getByRole('button', { name: 'Rotate right' }).isDisabled());
    assert.ok(await fallback.getByRole('button', { name: 'Retry 3D view' }).isVisible());
  }
  await fallback.close();
  await fs.writeFile(
    process.env.REPORT_PATH || '/tmp/spatial-verification.json',
    JSON.stringify(reports, null, 2),
  );
  console.log(JSON.stringify(reports));
  assert.ok(
    reports.every((r) => r.violations.length === 0),
    'accessibility violations',
  );
  console.log(`PASS no-WebGL fallbacks${reports.length ? ' and accessibility audits' : ''}.`);
} finally {
  await browser.close();
}
