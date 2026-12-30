import { mkdir, cp, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { pages, photos } from './content.mjs';
import { renderers } from './pages.mjs';
import { icon } from './art.mjs';

process.chdir(fileURLToPath(new URL('.', import.meta.url)));
await mkdir('dist', { recursive: true });
for (const file of ['assets', 'site.css', 'preview.js'])
  await cp(file, 'dist/' + file, { recursive: true });
function url(page = 'home') {
  const [path, search] = page.split('?');
  return '/grove/' + (path === 'home' ? '' : path + '/') + (search ? '?' + search : '');
}
function photo(key, priority = false) {
  const wide = key === 'valley';
  return `<picture>${wide ? `<source media="(max-width: 720px)" srcset="/assets/${key}-sm.webp">` : ''}<img src="/assets/${key}.webp" alt="${photos[key]}" ${priority ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></picture>`;
}
function brand(href) {
  return `<a class="wordmark" href="${href}" aria-label="Kingdom Pathway home"><span class="mark"><img width="740" height="370" src="/assets/brand.webp" alt=""></span><span>Kingdom <b>Pathway</b></span></a>`;
}
function tools(page) {
  const link = (text, to, style = '', glyph = 'arrow') =>
    `<a class="${style}" href="${url(to)}">${text}${glyph ? icon(glyph) : ''}</a>`;
  const action = (text, to) => link(text, to, 'button');
  const label = (text) => `<div class="label">${text}</div>`;
  function verse() {
    return `<section class="verse">
 <div class="wrap${page === 'home' ? ' fade-in' : ''}">${icon('cross')}
 <blockquote>“But seek ye first the kingdom of God, and his righteousness; and all these things shall be added unto you.”</blockquote>
 <cite>Matthew 6:33 <span>·</span> KJV</cite></div></section>`;
  }
  return { page, pageTitle: pages[page][0], link, label, action, photo, verse };
}
const primary = ['home', 'about', 'programs', 'get-involved', 'contact'];
function header({ page }) {
  return `<header class="mast"><div class="wrap">
 ${brand(url())}
 <nav id="links" aria-label="Main menu">${primary.map((key) => `<a ${page === key ? 'aria-current="page"' : ''} href="${url(key)}">${pages[key][0]}</a>`).join('')}</nav>
 <a class="give" href="${url('donate')}" ${page === 'donate' ? 'aria-current="page"' : ''}>${icon('heart')} Donate</a>
 <button id="menu" aria-controls="links" aria-label="Open menu" aria-expanded="false">${icon('menu')}${icon('close')}</button>
 </div></header>`;
}
function footer({ link }) {
  return `<footer><div class="wrap foot">
 <div>${brand(url())}<p>Christian ministry in Fresno, California</p></div>
 <nav aria-label="Footer">${[...primary, 'donate'].map((k) => link(pages[k][0], k, '', null)).join('')}</nav>
 <div><strong>Contact us</strong><a href="mailto:info@kingdompathway.org">info@kingdompathway.org</a>${link('Start a conversation', 'contact', 'text-link')}</div>
 </div><div class="wrap fine"><span>© 2026 Kingdom Pathway</span>${link('Privacy', 'privacy', '', null)}${link('Terms', 'terms', '', null)}</div></footer>`;
}
function html(title, description, classes, content) {
  return `<!doctype html>
 <html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <meta name="robots" content="noindex,nofollow,noarchive">
 <meta name="referrer" content="no-referrer"><meta name="description" content="${description}">
 <meta http-equiv="Content-Security-Policy" content="default-src 'self'; connect-src 'self'; form-action 'none'; object-src 'none'; base-uri 'none'">
 <title>${title} | Kingdom Pathway</title><link rel="icon" href="/assets/mark.webp">
 <link rel="preload" as="font" crossorigin href="/assets/inter.woff2" type="font/woff2">
 <link rel="stylesheet" href="/site.css"><script src="/preview.js" defer></script></head>
 <body class="${classes}"><a href="#main" class="skip">Skip to content</a>${content}</body></html>`;
}
for (const [page, [title, description]] of Object.entries(pages)) {
  const ui = tools(page);
  const out = 'dist' + url(page);
  const document = html(
    title,
    description,
    'grove ' + page,
    header(ui) + `<main tabindex="-1" id="main">${renderers[page](ui)}</main>` + footer(ui),
  );
  await mkdir(out, { recursive: true });
  await writeFile(out + 'index.html', document);
  if (page === 'home') await writeFile('dist/index.html', document);
}
await writeFile(
  'dist/_headers',
  '/*\n  X-Robots-Tag: noindex, nofollow, noarchive\n  Referrer-Policy: no-referrer\n  X-Content-Type-Options: nosniff\n',
);
console.log('Built Kingdom Pathway in apps/kingdom-pathway/dist.');
