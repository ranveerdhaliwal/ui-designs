const byId = (id) => document.getElementById(id);
function mount(signal) {
  const menu = byId('menu');
  if (menu) {
    const nav = byId('links');
    function setMenu(open) {
      menu.setAttribute('aria-expanded', String(open));
      menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      nav.classList.toggle('open', open);
    }
    menu.addEventListener('click', () => {
      const open = !nav.classList.contains('open');
      setMenu(open);
      if (open) nav.querySelector('a').focus();
    });
    document.addEventListener(
      'keydown',
      (e) => {
        if (e.key === 'Escape' && nav.classList.contains('open')) {
          setMenu(false);
          menu.focus();
        }
      },
      { signal },
    );
    document.addEventListener(
      'click',
      (e) => {
        if (!e.target.closest('.mast')) setMenu(false);
      },
      { signal },
    );
    document.addEventListener(
      'focusin',
      (e) => {
        if (!e.target.closest('.mast')) setMenu(false);
      },
      { signal },
    );
    window.addEventListener('pageshow', () => setMenu(false), { signal });
  }
  const form = document.querySelector('form');
  const review = byId('review');
  function showReview(rows) {
    const dl = review.querySelector('dl');
    dl.replaceChildren();
    for (const [label, value] of rows) {
      const dt = document.createElement('dt'),
        dd = document.createElement('dd');
      dt.textContent = label;
      dd.textContent = value;
      dl.append(dt, dd);
    }
    form.hidden = true;
    review.hidden = false;
    review.querySelector('h2').focus();
  }
  if (form) {
    function edit(clear) {
      if (clear) form.reset();
      form.hidden = false;
      review.hidden = true;
      review.querySelector('dl').replaceChildren();
      form.dispatchEvent(new Event('change'));
      const target = form.querySelector('select,input:checked');
      target.focus();
    }
    byId('edit').addEventListener('click', () => edit(false));
    byId('clear').addEventListener('click', () => edit(true));
    window.addEventListener(
      'pagehide',
      () => {
        form.reset();
        review.querySelector('dl').replaceChildren();
        form.hidden = false;
        review.hidden = true;
      },
      { signal },
    );
  }
  if (byId('contact')) {
    const topic = byId('topic'),
      area = byId('area');
    const params = new URLSearchParams(location.search);
    for (const select of [topic, area]) {
      const match = Array.from(select.options).find((o) => o.value === params.get(select.id));
      if (match) {
        match.defaultSelected = true;
        select.value = match.value;
      }
    }
    function showArea() {
      byId('area-label').hidden = !['support', 'referral', 'family'].includes(topic.value);
    }
    form.addEventListener('change', showArea);
    window.addEventListener('pageshow', showArea, { signal });
    showArea();
    const fields = [byId('person'), byId('message')];
    for (const input of fields) input.addEventListener('input', () => input.setCustomValidity(''));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      for (const input of fields) {
        if (!input.value.trim()) {
          input.setCustomValidity('Please enter more than spaces.');
          input.reportValidity();
          return;
        }
      }
      const rows = [['Topic', topic.selectedOptions[0].textContent]];
      if (!byId('area-label').hidden && area.value)
        rows.push(['Program', area.selectedOptions[0].textContent]);
      showReview([
        ...rows,
        ['From', byId('person').value.trim()],
        ['Email', byId('email').value],
        ['Message', byId('message').value.trim()],
      ]);
    });
    form.addEventListener('reset', () => fields.forEach((el) => el.setCustomValidity('')));
  }
  if (byId('gift')) {
    const custom = byId('custom');
    const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
    const money = (cents) => usd.format(cents / 100);
    function update() {
      const selection = form.elements.amount.value;
      const other = selection === 'custom';
      custom.disabled = !other;
      byId('custom-label').hidden = !other;
      const cents = Math.round((other ? custom.valueAsNumber : Number(selection)) * 100);
      const fee = byId('fees').checked ? Math.round((cents * 3) / 100) : 0;
      const monthly = form.elements.frequency.value === 'Monthly';
      const label = monthly ? 'Monthly total' : 'One-time total';
      byId('interval').textContent = label;
      byId('total').textContent = other && !custom.validity.valid ? '—' : money(cents + fee);
      return [
        ['Gift', money(cents)],
        ['Optional fee coverage', money(fee)],
        [label, money(cents + fee)],
      ];
    }
    form.addEventListener('input', update);
    form.addEventListener('change', update);
    window.addEventListener('pageshow', update, { signal });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      showReview(update());
    });
    update();
  }
}

function highlightProgram() {
  const target = byId(location.hash.slice(1));
  for (const section of document.querySelectorAll('.pair'))
    section.classList.toggle('active', section === target);
}
let mounted = new AbortController();
mount(mounted.signal);
highlightProgram();
let current = location.pathname + location.search;
let request;
const offsets = new Map();
let entry = history.state?.entry ?? 0;
history.scrollRestoration = 'manual';
history.replaceState({ entry }, '');
function remember() {
  offsets.set(entry, scrollY);
}
function position(url, restore) {
  const target = byId(url.hash.slice(1)) || byId('main');
  target.tabIndex = -1;
  target.focus({ preventScroll: true });
  if (restore && offsets.has(entry)) window.scrollTo(0, offsets.get(entry));
  else if (target.id === 'main') window.scrollTo(0, 0);
  else target.scrollIntoView();
}
async function navigate(url, restore = false) {
  if (byId('menu')?.getAttribute('aria-expanded') === 'true') byId('menu').click();
  request?.abort();
  const controller = (request = new AbortController());
  const path = url.pathname + url.search;
  const change = path !== current;
  let next;
  try {
    if (change) {
      // Load the same HTML that a visitor opening a deep link would get.
      const res = await fetch(url.pathname, { signal: controller.signal, redirect: 'error' });
      if (!res.ok) throw Error('Unavailable page');
      next = new DOMParser().parseFromString(await res.text(), 'text/html');
      if (!next.getElementById('main')) throw Error('Unexpected page');
    }
    if (controller.signal.aborted) return;
    if (!restore) {
      remember();
      if (url.href !== location.href) {
        history.pushState({ entry: ++entry }, '', url);
        offsets.delete(entry);
      }
    }
    if (next) {
      mounted.abort();
      document.title = next.title;
      document.querySelector('meta[name=description]').content =
        next.querySelector('meta[name=description]').content;
      document.body.className = next.body.className;
      document.body.replaceChildren(...next.body.childNodes);
      current = path;
      mounted = new AbortController();
      mount(mounted.signal);
    }
    highlightProgram();
    position(url, restore);
  } catch (error) {
    if (!controller.signal.aborted) location.replace(url.href);
  }
}
document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href]');
  if (
    !link ||
    event.defaultPrevented ||
    event.button !== 0 ||
    event.ctrlKey ||
    event.shiftKey ||
    event.metaKey ||
    event.altKey ||
    link.target ||
    link.hasAttribute('download')
  )
    return;
  const url = new URL(link.href);
  if (url.origin !== location.origin || !url.pathname.endsWith('/')) return;
  event.preventDefault();
  navigate(url);
});
window.addEventListener('popstate', (event) => {
  remember();
  entry = event.state?.entry ?? entry + 1;
  navigate(new URL(location.href), true);
});
