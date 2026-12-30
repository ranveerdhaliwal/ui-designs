const paths = {
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  up: 'M5 19 19 5M6 5h13v13',
  down: 'M12 3v17m-7-7 7 7 7-7',
  menu: 'M2 8h20M2 16h20',
  close: 'm5 5 14 14M5 19 19 5',
  plus: 'M4 12h16M12 4v16',
  pin: 'M19 10c0 6-7 11-7 11S5 16 5 10a7 7 0 1 1 14 0ZM15 10a3 3 0 1 0-6 0 3 3 0 1 0 6 0Z',
  heart:
    'M20.7 5.8a5.2 5.2 0 0 0-7.4 0L12 7.1l-1.3-1.3A5.2 5.2 0 1 0 3.3 13L12 21l8.7-8a5.2 5.2 0 0 0 0-7.2Z',
  cross: 'M12 2v20M5 9h14',
  home: 'M2 11 12 3l10 8M5 9v12h5v-6h4v6h5V9',
  sprout: 'M12 22v-9C12 6 15 3 22 3q0 10-10 10ZM12 17Q3 17 2 8q9 0 10 9ZM7 22h10',
  book: 'M12 6C9 4 6 4 2 5v14q5-1.5 10 1 5-2.5 10-1V5q-6-1.5-10 1v14M7 8v7m-2-4h4',
  people: 'M14 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM2 21a8 7 0 0 1 16 0M17 5q5 3 0 6m2 4q3 1 3 6',
  sun: 'M2 16h20M6 20h12M6 16a6 6 0 1 1 12 0M12 3v3M3 7l2 2m16-2-2 2',
  mail: 'M2 5h20v14H2ZM2 6l10 8L22 6',
};
export const icon = (name) =>
  `<svg aria-hidden="true" class="icon i-${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
export function landscape(i) {
  const scenes = [
    '<path fill="#ffedbc" d="M29 76V56l22-16 21 16v20Z"/><path fill="#ba532c" d="M23 58 51 34l27 24-5 2-22-17-22 17Z"/><path fill="#325548" d="M45 75V60h10v15m6-10v-7h6v7"/>',
    '<path fill="#214e42" d="M48 83V42h5v41M50 49C27 49 20 34 21 18q28 0 29 31m1 15Q80 60 81 33 54 31 51 64"/><path stroke="#ffdfa0" fill="none" d="M50 56 30 29m21 42 22-30"/>',
    '<path d="M50 26v54M34 43h32" stroke="#443427" stroke-width="5"/><path d="M30 30 20 22m50 8 10-8M50 16V6" fill="none" stroke="#b75427" stroke-width="2"/>',
    '<path fill="#fff1cd" d="M10 76V59l14-11 14 11v17M33 76V49l18-15 18 15v27m-6 0V56l14-10 14 10v20"/><path fill="#bc4a24" d="m7 60 17-16 15 12-2 4-13-10-13 12Zm23-9 21-21 21 20-4 2-17-15-17 16Zm35 3 12-12 17 15-4 3-13-11-9 9Z"/><path fill="#235243" d="M46 76V59h9v17m22-3v-9h6v9m-62 1V64h6v10"/>',
  ];
  return `<svg viewBox="0 0 100 100" class="scene" aria-hidden="true"><defs><clipPath id="round${i}"><circle cx="50" cy="50" r="48"/></clipPath></defs><g clip-path="url(#round${i})"><path fill="#f7dfad" d="M0 0h100v100H0z"/><circle fill="#eca23d" cx="${i % 2 ? 30 : 70}" cy="34" r="17"/><path fill="#8aa085" d="M0 38Q34 36 64 61L100 32V90H0Z"/><path fill="#d59632" d="M0 54Q40 56 100 83v20H0Z"/>${scenes[i]}<path fill="#416e57" d="M0 74Q45 64 100 87v13H0Z"/><path fill="#134a38" d="M0 90Q77 71 100 68v32H0Z"/><path fill="#efc363" d="M59 70Q26 80 52 91l4 10H38Q20 84 59 70"/></g></svg>`;
}
