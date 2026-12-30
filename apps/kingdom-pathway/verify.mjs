import assert from 'node:assert/strict';
import { once } from 'node:events';
import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';
import { pages } from './content.mjs';

process.env.PORT = '0';
const { server } = await import('./serve.mjs');
if (!server.listening) await once(server, 'listening');
const origin = 'http://127.0.0.1:' + server.address().port;
const routes = [
  '/',
  ...Object.keys(pages).map((key) => '/grove/' + (key === 'home' ? '' : key + '/')),
];
const faults = new Set();
const sizes = {};

async function fixture(browser, width, motion = 'reduce') {
  const context = await browser.newContext({
    viewport: { width, height: width < 720 ? 844 : 950 },
    reducedMotion: motion,
  });
  const p = await context.newPage();
  p.setDefaultTimeout(4500);
  p.on('pageerror', (e) => faults.add(p.url() + ' ' + e.message));
  p.on('response', (r) => {
    if (r.status() >= 400) faults.add(r.url() + ' ' + r.status());
  });
  p.on('console', (m) => {
    if (m.type() === 'error') faults.add(m.text().slice(0, 150));
  });
  await context.route('**/*', (route) => {
    const req = route.request();
    if (req.method() !== 'GET' || new URL(req.url()).origin !== origin) {
      faults.add(req.method() + ' ' + req.url());
      return route.abort();
    }
    return route.continue();
  });
  return p;
}

async function inspect(browser, width) {
  const p = await fixture(browser, width);
  const fragments = new Map(),
    links = [];
  try {
    for (const path of routes) {
      await p.goto(origin + path);
      const report = await p.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all(
          Array.from(document.images, (img) => {
            img.loading = 'eager';
            return img.decode();
          }),
        );
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          ids: Array.from(document.querySelectorAll('[id]'), (node) => node.id),
          hrefs: Array.from(document.links, (a) => a.href),
          size: [
            ...performance.getEntriesByType('resource'),
            ...performance.getEntriesByType('navigation'),
          ].reduce((n, e) => n + e.encodedBodySize, 0),
          homeOnly: document.body.classList.contains('home') || !document.querySelector('.fade-in'),
          h1: document.querySelectorAll('h1').length,
          canvas: getComputedStyle(document.body).backgroundColor,
        };
      });
      assert.equal(report.overflow, 0, width + 'px overflow on ' + path);
      assert.equal(report.h1, 1, path);
      assert.ok(report.homeOnly, path);
      assert.equal(report.canvas, 'rgb(245, 236, 217)', path);
      assert.equal(report.ids.length, new Set(report.ids).size, path);
      fragments.set(path, report.ids);
      links.push(...report.hrefs);
      if (width === 1440 || width === 390) {
        if (path === '/') sizes[width + ' ' + path] = report.size;
        assert.ok(report.size < 650000, 'Size budget exceeded at ' + path);
        const { violations } = await new AxeBuilder({ page: p })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
          .analyze();
        for (const { id, nodes } of violations) {
          faults.add([path, id, nodes[0].target, nodes[0].failureSummary].join(' '));
        }
      }
    }
    for (const href of new Set(links)) {
      const u = new URL(href);
      if (u.origin !== origin) {
        assert.ok(
          [
            'mailto:info@kingdompathway.org',
            'https://www.kingdompathway.org/privacy-policy',
            'https://www.kingdompathway.org/terms',
          ].includes(href),
          href,
        );
      } else {
        assert.ok(fragments.has(u.pathname), href);
        if (u.hash) assert.ok(fragments.get(u.pathname).includes(u.hash.slice(1)), href);
      }
    }
    console.log(
      width + 'px checked ' + routes.length + ' direct pages and ' + new Set(links).size + ' links',
    );
  } finally {
    await p.context().close();
  }
}

async function flows(browser, width) {
  const p = await fixture(browser, width, width > 900 ? 'no-preference' : 'reduce');
  const click = (selector) => p.locator(selector).first().click();
  const input = (id) => p.locator('#' + id);
  const settle = async (selector) => {
    await p.locator(selector).first().waitFor({ state: 'visible' });
    if (!(await p.locator('body.home').count())) {
      const motion = await p.evaluate(() =>
        [...document.querySelectorAll('main, main *')]
          .filter((el) => getComputedStyle(el).animationName !== 'none')
          .map((el) => el.className),
      );
      assert.deepEqual(motion, [], 'Only the homepage should animate');
    }
  };
  let documents = 0;
  p.on('request', (r) => {
    if (r.isNavigationRequest() && r.frame() === p.mainFrame()) documents++;
  });
  try {
    await p.goto(origin + '/');
    await settle('.grove.home');
    assert.equal(await p.locator('.valley-hero img[src="/assets/valley.webp"]').count(), 1);
    assert.equal(await p.locator('.step .scene').count(), 4);
    assert.equal(await p.locator('.feature h2').innerText(), 'A place to be heard.');
    await click('.step[href$="#foundation"]');
    await settle('#foundation.active');
    assert.equal(await p.locator('.pair > div:first-child > .icon').count(), 4);
    await p.goBack();
    await settle('.grove.home .feature');
    await click('.feature a[href$="/about/"]');
    await settle('.grove.about .intro img[src="/assets/bible.webp"]');
    if (width <= 900) {
      await click('#menu');
      await p.keyboard.press('Escape');
      assert.equal(await p.evaluate(() => document.activeElement.id), 'menu');
      await click('#menu');
    }
    await click('#links a[href$="/programs/"]');
    await settle('.programs .anchors');
    await click('.anchors a[href="#faith"]');
    await settle('#faith.active');
    assert.equal(new URL(p.url()).hash, '#faith');
    await click('#faith summary');
    assert.ok(await p.locator('#faith details[open]').count());
    await click('#faith .text-link');
    await settle('#contact');
    assert.equal(await input('topic').inputValue(), 'support');
    assert.equal(await input('area').inputValue(), 'faith');
    await click('#contact button');
    assert.ok(await p.locator('#person:invalid').count());
    await p.fill('#person', '  ');
    await p.fill('#email', 'alex@example.org');
    await p.fill('#message', 'Can I ask a question?');
    await click('#contact button');
    assert.ok(await p.locator('#person:invalid').count());
    await p.fill('#person', 'Alex');
    await click('#contact button');
    await settle('#review');
    assert.match(await input('review').innerText(), /Can I ask/);
    await click('#edit');
    assert.equal(await input('person').inputValue(), 'Alex');
    await click('#contact button');
    await click('#clear');
    assert.equal(await input('message').inputValue(), '');
    const offset = await p.evaluate(() => {
      window.scrollTo(0, 350);
      return window.scrollY;
    });
    await p.locator('.give').evaluate((link) => link.click());
    await settle('#gift');
    await p.goBack();
    await settle('#contact');
    assert.equal(await p.evaluate(() => window.scrollY), offset);
    await p.goForward();
    await settle('#gift');
    assert.equal(await input('total').innerText(), '$10.00');
    await click('[value=Monthly]');
    await click('[value=custom]');
    await click('#gift button');
    assert.ok(await p.locator('#custom:invalid').count());
    await p.fill('#custom', '25.50');
    await click('#fees');
    assert.equal(await input('total').innerText(), '$26.27');
    await click('#gift button');
    await settle('#review');
    assert.match(await input('review').innerText(), /Monthly total/i);
    await click('#edit');
    await click('#gift button');
    await click('#clear');
    assert.equal(await input('total').innerText(), '$10.00');
    await click('footer a[href$="/get-involved/"]');
    await settle('#referral');
    await click('#referral .text-link');
    await settle('#contact');
    assert.equal(await input('topic').inputValue(), 'referral');

    await click('footer a[href$="/about/"]');
    await settle('body.about');
    await click('footer a[href$="/privacy/"]');
    await settle('body.privacy');
    await click('footer a[href$="/terms/"]');
    await settle('body.terms');
    await click('footer .wordmark');
    await settle('.grove.home');
    assert.equal(documents, 1, 'Navigation reloaded a document');
    console.log(width + 'px navigation, history and form checks passed');
  } finally {
    await p.context().close();
  }
}

async function checkFades(browser, width) {
  const page = await fixture(browser, width, 'no-preference');
  const heading = '.opening h1';
  const verse = '.verse .fade-in';
  // Check the visual result, not just the presence of an animation declaration.
  const expectMotion = (selector) =>
    page.waitForFunction((selector) => {
      const style = getComputedStyle(document.querySelector(selector));
      return (
        Number(style.opacity) > 0 &&
        Number(style.opacity) < 1 &&
        new DOMMatrix(style.transform).m42 < 0
      );
    }, selector);
  const expectSettled = (selector) =>
    page.waitForFunction((selector) => {
      const style = getComputedStyle(document.querySelector(selector));
      return (
        style.opacity === '1' &&
        (style.transform === 'none' || new DOMMatrix(style.transform).isIdentity)
      );
    }, selector);
  try {
    await page.goto(origin + '/', { waitUntil: 'domcontentloaded' });
    await expectMotion(heading);
    assert.equal(
      await page.locator('.valley-hero').evaluate((el) => getComputedStyle(el).animationName),
      'none',
    );
    await expectSettled(heading);
    const trigger = await page
      .locator(verse)
      .evaluate((el) =>
        getComputedStyle(el).getPropertyValue('animation-trigger').includes('--enter'),
      );
    const timeline = await page
      .locator(verse)
      .evaluate((el) =>
        getComputedStyle(el).getPropertyValue('animation-timeline').includes('view'),
      );
    if (trigger || timeline) {
      assert.equal(await page.locator(verse).evaluate((el) => getComputedStyle(el).opacity), '0');
      await page.evaluate((selector) => {
        const el = document.querySelector(selector);
        window.scrollBy(0, el.getBoundingClientRect().top - innerHeight + 110);
      }, verse);
      await expectMotion(verse);
      if (!trigger) await page.evaluate(() => window.scrollBy(0, 450));
      await expectSettled(verse);
    }
    await page.emulateMedia({ reducedMotion: 'reduce' });
    assert.ok(
      await page.evaluate(() =>
        [...document.querySelectorAll('.opening > *, .fade-in')].every((el) => {
          const style = getComputedStyle(el);
          return (
            style.opacity === '1' && style.transform === 'none' && style.animationName === 'none'
          );
        }),
      ),
    );
    console.log(
      width +
        'px title, ' +
        (trigger ? 'timed entrance' : timeline ? 'scroll progress' : 'load fade') +
        ' and reduced motion passed',
    );
  } finally {
    await page.context().close();
  }
}

let browser;
try {
  browser = await chromium.launch();
  console.log('Chromium', browser.version());
  if (!process.argv.includes('--layouts'))
    await Promise.all([
      flows(browser, 390),
      flows(browser, 1440),
      checkFades(browser, 390),
      checkFades(browser, 1440),
    ]);
  if (!process.argv.includes('--flows')) {
    for (const widths of [
      [320, 768, 1024],
      [390, 1440],
    ])
      await Promise.all(widths.map((width) => inspect(browser, width)));
    console.log('Cold resource bodies in bytes', sizes);
  }
} finally {
  await browser?.close();
  server.close();
  if (faults.size) console.error([...faults].join('\n'));
}
assert.equal(faults.size, 0);
