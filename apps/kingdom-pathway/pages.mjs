import { icon } from './art.mjs';
import { givingQuestions, opportunities, questions, stages, topics } from './content.mjs';
import { homepage } from './home.mjs';

function accordion(q, a) {
  return `<details><summary>${q}${icon('plus')}</summary><p>${a}</p></details>`;
}
function faq(items) {
  return `<section class="faq wrap"><h2>Common questions</h2><div>${items.map(([q, a]) => accordion(q, a)).join('')}</div></section>`;
}
function inquiry(ui) {
  return `<section class="invitation"><div class="wrap"><div><h2>Unsure where to begin?</h2><p>You can start with a simple question. We’ll help you think through the next step.</p></div>${ui.action('Talk with us', 'contact')}</div></section>`;
}
function inner(ui, title, description) {
  return `<header class="page-heading wrap">${ui.label(ui.pageTitle)}<h1>${title}</h1><p>${description}</p></header>`;
}

function about(ui) {
  const { label, action, photo, verse } = ui;
  return `<section class="feature intro wrap"><div>
 ${label('About Kingdom Pathway')}<h1>Faith at the heart of a fresh start.</h1>
 <p>We’re a Christian nonprofit based in Fresno, California. We walk alongside men and women rebuilding their lives after addiction, incarceration or a season of instability.</p>
 <p>Our mission is to help people find stability, strengthen their families and build a life of purpose in their community.</p>
 ${action('See our programs', 'programs')}</div>
 <div class="feature-image">${photo('bible', true)}</div></section>
 ${verse()}
 <section class="wrap narrative">${label('What we believe')}
 <div><h2>Seeking God first.</h2><p>Our work begins with the invitation in Matthew 6:33. Prayer, biblical teaching and mentorship shape how we listen, how we encourage one another and how we respond to practical needs.</p>
 <h2>Why we’re here.</h2><p>A job offer means little if you have no way to get to work. A new home can feel uncertain without someone to call on a difficult day. We help people work through barriers like these, one decision at a time.</p>
 <h2>Who we welcome.</h2><p>We welcome questions from people seeking help, their loved ones, churches and referral partners. Our hope is to see families reconnect, people find lasting stability and fewer people return to incarceration.</p></div>
 </section>${inquiry(ui)}`;
}
function programs(ui) {
  return (
    inner(
      ui,
      'Find the support you need.',
      'Explore eight ways Kingdom Pathway can help. Start with the need that matters most to you today.',
    ) +
    `<nav aria-label="Program groups" class="anchors wrap">${stages.map((s) => `<a href="#${s.id}">${s.name}${icon('down')}</a>`).join('')}</nav>
 <div class="wrap groups">${stages
   .map(
     (s) => `<section id="${s.id}" class="pair">
 <div>${icon(s.icon)}
 <h2>${s.name}</h2><p>${s.intro}</p></div>
 <div>${s.services.map(([q, a]) => accordion(q, a)).join('')}
 ${ui.link('Ask about these services', 'contact?topic=support&area=' + s.id, 'text-link')}</div>
 </section>`,
   )
   .join('')}</div>
 ${faq(questions)}${inquiry(ui)}`
  );
}
function partner(ui) {
  return `<section class="wrap feature intro"><div>
 ${ui.label('Get involved')}<h1>Make room for a fresh start.</h1>
 <p>It might be a practice interview, a weekly check-in or a table for someone’s first apartment. Small acts of service can make the next step possible.</p>
 ${ui.action('Support the ministry', 'donate')}</div>
 <div class="feature-image">${ui.photo('table', true)}</div></section>
 <section class="wrap ways">${opportunities
   .map(
     ([key, title, description, cta], i) => `<article id="${key}">
 ${ui.label('0' + (i + 1))}<h2>${title}</h2><p>${description}</p>${ui.link(cta, 'contact?topic=' + key, 'text-link')}</article>`,
   )
   .join('')}</section>
 ${inquiry(ui)}`;
}
function contact(ui) {
  return `<section class="wrap split"><div>${ui.label('Contact Kingdom Pathway')}
 <h1>Let’s talk.</h1>
 <p>Tell us what you’re looking for. You can ask for yourself, a loved one or someone you serve.</p>
 <div class="contact-info"><div>${icon('pin')} Fresno, California</div><div>${icon('mail')} <a href="mailto:info@kingdompathway.org">info@kingdompathway.org</a></div></div>
 <p class="aside">This inbox is not an emergency service. If someone is in immediate danger, call 911.</p></div>
 <div class="panel">
 <form id="contact" method="dialog" autocomplete="off">
 <h2>Start a conversation</h2>
 <p class="notice">Preview only. Use sample details. Your message stays in this tab.</p>
 <label>What brings you here?<select id="topic">${Object.entries(topics)
   .map(([key, text]) => `<option value="${key}">${text}</option>`)
   .join('')}</select></label>
 <label id="area-label">Program interest<select id="area"><option value="">Help me choose</option>${stages.map((s) => `<option value="${s.id}">${s.name}</option>`).join('')}</select></label>
 <label>Your name<input required maxlength="85" id="person" type="text" placeholder="Alex"></label>
 <label>Email address<input required maxlength="180" id="email" type="email" placeholder="alex@example.org"></label>
 <label>Message<textarea required maxlength="1600" id="message" rows="4" placeholder="What would you like to ask?" aria-describedby="sensitive"></textarea></label>
 <small id="sensitive">Please leave out medical records, legal details and other people’s personal information.</small>
 <button class="button" type="submit">Review message ${icon('arrow')}</button>
 </form>
 ${review('Message preview', 'This is a draft. No message has been sent.', 'Edit message', 'Clear draft')}
 </div></section>${faq(questions)}`;
}
function review(title, note, edit, clear) {
  return `<section hidden id="review"><h2 tabindex="-1">${title}</h2><p class="notice">${note}</p><dl></dl>
 <div class="actions"><button type="button" class="button" id="edit">${edit}</button><button type="button" class="text-link" id="clear">${clear}</button></div></section>`;
}
function donate(ui) {
  return `<section class="wrap split"><div>${ui.label('Donate')}<h1>Give someone a way forward.</h1>
 <p>A ride to work. A mentor who shows up. A safe place to take the next step in recovery. Your generosity helps sustain the work behind these everyday needs.</p>
 <div class="giving-photo">${ui.photo('table', true)}</div>
 ${ui.link('Other ways to help', 'get-involved', 'text-link')}</div>
 <div class="panel">
 <form id="gift" method="dialog">
 <h2>Choose your gift</h2><p class="notice">Giving preview only. No payment will be taken.</p>
 <fieldset><legend>How often?</legend><div class="choices">${['One time', 'Monthly'].map((x, i) => `<label><input type="radio" name="frequency" value="${x}" ${i === 0 ? 'checked' : ''}><span>${x}</span></label>`).join('')}</div></fieldset>
 <fieldset><legend>Amount in US dollars</legend><div class="choices amounts">${[10, 20, 30, 40].map((x) => `<label><input type="radio" name="amount" value="${x}" ${x === 10 ? 'checked' : ''}><span>$${x}</span></label>`).join('')}
 <label><input type="radio" name="amount" value="custom"><span>Other</span></label></div></fieldset>
 <label id="custom-label" hidden>Other amount ($)<input type="number" id="custom" min="1" max="999999.99" step=".01" inputmode="decimal" disabled required></label>
 <label class="check"><input id="fees" type="checkbox">Add 3% to help cover processing fees</label>
 <div class="total" role="status"><span id="interval">One-time total</span><strong id="total">$10.00</strong></div>
 <button class="button" type="submit">Review gift ${icon('heart')}</button>
 </form>
 ${review('Gift preview', 'No donation was made. No payment or subscription was created.', 'Edit gift', 'Start over')}
 </div></section>${faq(givingQuestions)}${inquiry(ui)}`;
}
function policy(ui) {
  const privacy = ui.page === 'privacy';
  return (
    inner(
      ui,
      privacy ? 'Privacy in this preview' : 'Using this preview',
      'This website is a design concept for Kingdom Pathway. The published ministry website has its own policies.',
    ) +
    `<section class="wrap narrative"><div>${ui.label('Design preview')}</div><div>${
      privacy
        ? `<h2>Your information</h2><p>Forms on this site display an on-screen preview. They do not send information to the ministry or process payments. Please use fictional details. Avoid entering private information on a shared device.</p>
 <h2>Local assets</h2><p>Images, fonts and scripts are served with this website. The preview includes no analytics or advertising tools. An email link opens your own mail application.</p>`
        : `<h2>Availability</h2><p>Program descriptions are for information only. Eligibility and availability can change. Viewing this site does not create an application, place a referral or guarantee housing.</p>
 <h2>Giving</h2><p>The calculator illustrates a possible gift. It does not process payments, promise a specific use for a contribution or provide tax advice.</p>`
    }
 <h2>Published policy</h2><p>The link below opens the ministry’s current public website.</p>
 <a class="text-link" href="https://www.kingdompathway.org/${privacy ? 'privacy-policy' : 'terms'}" target="_blank" rel="noopener noreferrer">Published ${privacy ? 'privacy policy' : 'terms'} ${icon('up')}</a></div></section>`
  );
}
export const renderers = {
  home: homepage,
  about,
  programs,
  'get-involved': partner,
  contact,
  donate,
  privacy: policy,
  terms: policy,
};
