/** Run against `pnpm dev` or `pnpm preview`. CAPTURE_PREVIEWS=1 refreshes homepage WebP captures. */
import { chromium, firefox } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
const base = process.env.BASE_URL || 'http://127.0.0.1:5182/ui-designs/';
const source = await fs.readFile(path.join(root, 'apps/web/src/data/demos.ts'), 'utf8');
const ids = [...source.matchAll(/id: '([^']+)'/g)].map((match) => match[1]);
if (!ids.length || new Set(ids).size !== ids.length)
  throw new Error('The route inventory must be nonempty and unique.');
const engine = process.env.BROWSER === 'firefox' ? firefox : chromium;
const browser = await engine.launch({
  headless: true,
  ...(process.env.BROWSER !== 'firefox' && process.env.CHROMIUM_PATH
    ? { executablePath: process.env.CHROMIUM_PATH }
    : {}),
  args: ['--enable-unsafe-swiftshader'],
});
const reports = [];
const widths = process.env.FULL_MATRIX ? [1440, 768, 390] : [1440, 390];
async function checkAccessibility(page, errors) {
  if (!process.env.AUDIT_A11Y) return;
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .analyze();
  for (const violation of violations) {
    for (const node of violation.nodes) {
      errors.push(`${violation.id} ${node.target.join(' ')} ${node.failureSummary}`);
    }
  }
}
const previewDir = path.join(root, 'apps/web/public/previews');
if (process.env.CAPTURE_PREVIEWS)
  await fs.mkdir(path.join(previewDir, 'small'), { recursive: true });
try {
  for (const id of ids.filter(
    (id) => !process.env.ONLY_DEMOS || process.env.ONLY_DEMOS.split(',').includes(id),
  )) {
    for (const width of widths) {
      const context = await browser.newContext({
        viewport: { width, height: width === 1440 ? 1000 : 844 },
        reducedMotion: process.env.NORMAL_MOTION ? 'no-preference' : 'reduce',
      });
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(`${base}?verify=${id}#/${id}`, { waitUntil: 'domcontentloaded' });
      await page.locator('#demo-content > :not(.route-message)').first().waitFor();
      await page.waitForTimeout(id === 'wet-paint-flow' ? 3000 : 900);
      await page.evaluate(() => document.fonts.ready);
      await checkAccessibility(page, errors);
      const metrics = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth > innerWidth + 1,
        brokenImages: [...document.images]
          .filter((i) => i.complete && !i.naturalWidth)
          .map((i) => i.currentSrc || i.src),
        failedRoute: document.body.innerText.includes('This study couldn’t open.'),
      }));
      const report = { id, width, errors, ...metrics };
      reports.push(report);
      console.log(JSON.stringify(report));
      if (width === 1440 && process.env.CAPTURE_PREVIEWS) {
        const capture = await page.screenshot({ clip: { x: 0, y: 48, width: 1440, height: 952 } });
        const previews = await page.evaluate(async (png) => {
          const image = new Image();
          image.src = 'data:image/png;base64,' + png;
          await image.decode();
          return [480, 960].map((width) => {
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = Math.round((width * image.height) / image.width);
            const ctx = canvas.getContext('2d');
            ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(image, 0, 0, width, canvas.height);
            return canvas.toDataURL('image/webp', 0.85).split(',')[1];
          });
        }, capture.toString('base64'));
        await fs.writeFile(
          path.join(previewDir, 'small', `${id}.webp`),
          Buffer.from(previews[0], 'base64'),
        );
        await fs.writeFile(path.join(previewDir, `${id}.webp`), Buffer.from(previews[1], 'base64'));
      }
      await context.close();
    }
  }
  for (const width of widths) {
    const context = await browser.newContext({
      viewport: { width, height: 1000 },
      reducedMotion: process.env.NORMAL_MOTION ? 'no-preference' : 'reduce',
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(base, { waitUntil: 'networkidle' });
    await checkAccessibility(page, errors);
    // Scroll the gallery to exercise lazy image loading.
    for (let y = 0; y < (await page.evaluate(() => document.body.scrollHeight)); y += 800) {
      await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y);
      await page.waitForTimeout(100);
    }
    await page.waitForTimeout(300);
    const report = {
      id: 'home',
      width,
      errors,
      ...(await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth > innerWidth + 1,
        brokenImages: [...document.images]
          .filter((i) => !i.complete || !i.naturalWidth)
          .map((i) => i.currentSrc || i.src),
      }))),
    };
    reports.push(report);
    console.log(JSON.stringify(report));
    await context.close();
  }
  await fs.writeFile(
    process.env.REPORT_PATH || '/tmp/browser-designs-verification.json',
    JSON.stringify(reports, null, 2),
  );
  const failures = reports.filter(
    (r) => r.errors.length || r.overflow || r.brokenImages.length || r.failedRoute,
  );
  if (failures.length) throw new Error(`${failures.length} browser checks failed.`);
  console.log(`PASS: ${reports.length} route checks at widths ${widths.join(', ')}.`);
} finally {
  await browser.close();
}
