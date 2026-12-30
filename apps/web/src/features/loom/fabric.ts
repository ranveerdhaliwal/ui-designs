export const drafts = {
  Tabby: [5, 10, 5, 10],
  Twill: [3, 6, 12, 9],
  Diamond: [3, 6, 12, 9],
} as const;
export type Weave = keyof typeof drafts;
export const yarns = {
  Madder: ['#8f3726', '#f38c59', '#452c3a', '#ffe1ae'],
  Indigo: ['#213b64', '#78b5dc', '#19383e', '#f8e8ba'],
  Lichen: ['#59643a', '#c1ca6f', '#322c37', '#f3ca94'],
} as const;
export type Dye = keyof typeof yarns;

const straight = [0, 1, 2, 3];
const point = [0, 1, 2, 3, 2, 1];
const yarnWidth = 8;
// A symmetric stripe sett, shared by warp and weft to form the plaid.
const stripes = [
  0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 3, 3, 2, 2, 2, 2, 2, 2, 3, 3, 1, 1, 0, 1, 0, 0, 0, 0,
];

export function drawFabric(
  canvas: HTMLCanvasElement,
  weave: Weave,
  rows: readonly number[],
  dye: Dye,
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const order = weave === 'Diamond' ? point : straight;
  const yarn = yarns[dye];
  // Pre-shade the eight yarn crossings, then stamp them across the sample.
  const crossings = [false, true].map((vertical) =>
    yarn.map((color) => {
      const tile = document.createElement('canvas');
      tile.width = tile.height = yarnWidth;
      const brush = tile.getContext('2d')!;
      brush.fillStyle = color;
      brush.fillRect(0, 0, yarnWidth, yarnWidth);
      const shade = brush.createLinearGradient(
        0,
        0,
        vertical ? yarnWidth : 0,
        vertical ? 0 : yarnWidth,
      );
      shade.addColorStop(0, '#160e2080');
      shade.addColorStop(0.25, '#ffefd133');
      shade.addColorStop(0.55, '#ffefd112');
      shade.addColorStop(1, '#160e2077');
      brush.fillStyle = shade;
      brush.fillRect(0, 0, yarnWidth, yarnWidth);
      brush.strokeStyle = '#fff2db36';
      brush.lineWidth = 0.65;
      brush.beginPath();
      brush.moveTo(vertical ? 2 : 0, vertical ? 0 : 2);
      brush.lineTo(vertical ? 5 : yarnWidth, vertical ? yarnWidth : 5);
      brush.stroke();
      return tile;
    }),
  );
  for (let y = 0; y < canvas.height / yarnWidth; y++) {
    const lifted = rows[order[y % order.length]];
    for (let x = 0; x < canvas.width / yarnWidth; x++) {
      const vertical = Boolean(lifted & (1 << order[x % order.length]));
      const stripe = stripes[(vertical ? x : y + 12) % stripes.length];
      ctx.drawImage(crossings[Number(vertical)][stripe], x * yarnWidth, y * yarnWidth);
    }
  }
}
