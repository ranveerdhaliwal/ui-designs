import { icon, landscape } from './art.mjs';
import { stages } from './content.mjs';

export function homepage(ui) {
  const { photo, link, label, action, verse } = ui;
  const journey = stages
    .map(
      ({ name, intro, id }, i) => `
 <a class="step fade-in" href="/grove/programs/#${id}">
 ${landscape(i)}
 <div><h3>${name}</h3><p>${intro}</p></div>${icon('up')}</a>`,
    )
    .join('');
  const programList = `<section class="wrap pathways"><div class="fade-in">${label('Our programs')}
 <div class="spread"><h2>Your path, one step at a time.</h2>
 ${link('All programs', 'programs', 'text-link')}</div></div>
 <div class="steps">${journey}</div></section>`;
  const welcome = `<section class="feature wrap fade-in"><div class="feature-image">${photo('mentor')}</div>
 <div>${label('Our mission')}<h2>A place to be heard.</h2>
 <p>Starting over can mean finding a safe place to live, getting to a job interview or making the first call home in years.</p>
 <p>At Kingdom Pathway, our Christian faith calls us to meet people with grace. We listen, pray and help you work toward goals you choose.</p>${link('About Kingdom Pathway', 'about', 'text-link')}</div></section>`;
  const getInvolved = `<section class="invitation"><div class="wrap fade-in">
 <div>${label('Get involved')}<h2>Walk alongside someone.</h2>
 <p>Offer your time as a mentor, involve your church or give toward the everyday needs of people rebuilding their lives in Fresno.</p></div>
 <div class="actions">${action('Ways to help', 'get-involved')}${link('Make a gift', 'donate', 'text-link')}</div>
 </div></section>`;
  return `<section class="valley-hero">
 ${photo('valley', true)}
 <div class="wrap"><div class="opening">
 <div class="label">${icon('sun')} Fresno, California</div>
 <h1>There is a<br>path forward.</h1>
 <p>Rooted in God’s grace, we walk with you through recovery, reentry and the work of rebuilding a life.</p>
 <div class="actions">${action('Explore our programs', 'programs')}${link('Talk to us', 'contact', 'text-link')}</div>
 </div></div></section>
 ${programList}${verse()}${welcome}${getInvolved}`;
}
