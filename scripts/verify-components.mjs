import assert from 'node:assert/strict';
import { AxeBuilder } from '@axe-core/playwright';
import { chromium } from 'playwright';
const base = process.env.BASE_URL || 'http://127.0.0.1:5182/ui-designs/';
const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const findings = [];
try {
  for (const width of [390, 768, 1440]) {
    const ctx = await b.newContext({ viewport: { width, height: 920 }, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    page.setDefaultTimeout(10000);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    for (const route of ['components', 'review', 'originkit']) {
      await page.goto(base + '#/' + route);
      await page
        .getByTestId(
          { components: 'source-panel', review: 'review-layout', originkit: 'motion-workbench' }[
            route
          ],
        )
        .waitFor();
      await page.evaluate(() => document.fonts.ready);
      const result = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .analyze();
      for (const v of result.violations) errors.push([route, v.id, v.nodes[0].failureSummary]);
      if (route === 'components') {
        const list = page.getByTestId('source-file');
        assert.equal(await list.count(), 20);
        for (const item of await list.all()) {
          const file = await item.getAttribute('data-file');
          await item.click();
          const example = page.getByTestId('component-example');
          const name = file.split('/').pop();
          await page.getByTestId('source-panel').getByText(name, { exact: true }).waitFor();
          assert.ok(
            await example.evaluate((node) => node.innerText.trim() || node.childElementCount),
            name,
          );
          const overflow = await example.evaluate((node) =>
            Math.max(
              node.scrollWidth - node.clientWidth,
              document.documentElement.scrollWidth - innerWidth,
            ),
          );
          if (overflow > 1) errors.push([name, width, 'overflow', overflow]);
        }
      }
      if (route === 'review') await page.getByTestId('shot-after').evaluate((e) => e.decode());
      if (errors.length) console.log(route, width, errors);
      assert.ok(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        route,
      );
    }
    assert.deepEqual(errors, []);
    console.log('PASS 20 examples, new route layouts and axe checks', width);
    await ctx.close();
  }
  const desk = await b.newPage({
    viewport: { width: 1440, height: 1000 },
    reducedMotion: 'reduce',
  });
  await desk.goto(base + '#/wet-paint-flow');
  const paint = desk.frameLocator('iframe');
  const frame = paint.locator('#canvas-mount');
  await frame.locator('canvas').first().waitFor();
  await desk.waitForTimeout(1000);
  const rect = await frame.boundingBox();
  console.log('Wet Paint', rect);
  if (rect.y < 48 || rect.y + rect.height > 1000) findings.push('Wet Paint is clipped');
  await desk.goto(base + '#/flying-papers');
  const title = await desk.locator('h1').first().boundingBox();
  const mascot = await desk.getByTestId('flying-mascot').first().boundingBox();
  if (title.y + title.height > mascot.y) findings.push('Flying Papers title collision');
  await desk.close();
  {
    const p = await b.newPage({ viewport: { width: 390, height: 900 } });
    await p.goto(base + '#/components');
    const rows = p.getByTestId('source-file');
    await rows.first().waitFor();
    const clipped = await rows.evaluateAll(
      (nodes) => nodes.filter((n) => n.scrollHeight > n.clientHeight + 1).length,
    );
    if (clipped) findings.push('Clipped file labels ' + clipped);
    await p.goto(base + '?motion=strip#/originkit');
    const strip = p.getByTestId('infinite-gallery');
    await p.getByTestId('trigger-scroll').click();
    await p.locator('article').first().scrollIntoViewIfNeeded();
    await strip.focus();
    await strip.evaluate((el) => {
      el.scrollLeft = el.scrollWidth;
    });
    await p.waitForTimeout(700);
    const gap = await strip.evaluate(
      (el) => el.getBoundingClientRect().right - el.lastElementChild.getBoundingClientRect().right,
    );
    if (gap > 1) findings.push('Blank space after scroll ' + Math.round(gap));
    await p.close();
  }
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  const t = (id) => p.getByTestId(id);
  await p.goto(base + '#/originkit');
  await t('origin-kit-landing-query').fill('Click Effects');
  await p.locator('article').first().scrollIntoViewIfNeeded();
  const effect = t('click-effects');
  await effect.click();
  await effect.click();
  await p.waitForTimeout(1300);
  if (await effect.locator(':scope > div, :scope > [data-particle]').count())
    findings.push('Click particles retained');
  if (await effect.evaluate((e) => e.tagName !== 'BUTTON')) findings.push('No keyboard trigger');
  await t('origin-kit-landing-query').fill('User Cursor');
  const cursor = t('user-cursor');
  await cursor.hover();
  await p.waitForTimeout(250);
  if (await cursor.evaluate((e) => getComputedStyle(e.lastElementChild).position === 'fixed'))
    findings.push('Cursor escapes local coordinate space');
  for (const id of [
    'quasar',
    'origins-lab',
    'effects-lab',
    'kyc',
    'image-studio',
    'botlab',
    'chromatic',
    'metamorphosis',
    'resonance',
    'luma-objects',
    'archipelago',
    'chroma-glass',
    'transit-desk',
    'gravity-department',
    'strata',
    'shadowplay',
    'fold',
  ]) {
    await p.goto(base + '#/' + id);
    await p.locator('#demo-content > :not(.route-message)').first().waitFor();
    await p.waitForTimeout(300);
    const ranges = await p
      .locator('input[type=range]')
      .evaluateAll((nodes) =>
        nodes
          .filter((n) => n.getBoundingClientRect().width > 0)
          .map((n) => [n.className, n.getBoundingClientRect().height]),
      );
    if (ranges.some(([, height]) => height < 24)) findings.push(id + ' ' + JSON.stringify(ranges));
  }

  assert.deepEqual(findings, []);
  console.log('PASS motion cleanup, keyboard trigger, local cursor and slider targets');
} finally {
  await b.close();
}
