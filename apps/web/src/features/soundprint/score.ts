export const keys = [
  { name: 'C4', hz: 261.63 },
  { name: 'D4', hz: 293.66 },
  { name: 'E4', hz: 329.63 },
  { name: 'G4', hz: 392 },
  { name: 'A4', hz: 440 },
  { name: 'C5', hz: 523.25 },
  { name: 'D5', hz: 587.33 },
  { name: 'E5', hz: 659.25 },
];
export const motif = [0, 2, 3, 5, 4, 2, 1, 3];
export const maxNotes = 16;
export const beat = 0.34;
export const partials = [1, 0.54, 0.32, 0.17, 0.09];
// The poster draws the same five partials used by the additive synthesizer.
export function pluck(context: AudioContext, key: number, start: number) {
  return partials.map((level, i) => {
    const oscillator = context.createOscillator();
    const volume = context.createGain();
    oscillator.frequency.value = keys[key].hz * (i + 1);
    volume.gain.setValueAtTime(0.0001, start);
    volume.gain.exponentialRampToValueAtTime(level * 0.14, start + 0.014);
    volume.gain.exponentialRampToValueAtTime(0.0001, start + beat * 1.4);
    oscillator.connect(volume).connect(context.destination);
    oscillator.onended = () => {
      oscillator.disconnect();
      volume.disconnect();
    };
    oscillator.start(start);
    oscillator.stop(start + beat * 1.45);
    return oscillator;
  });
}

export const inks = {
  Ember: ['#f04420', '#3a2449'],
  Tide: ['#008485', '#17395e'],
  Orchid: ['#d63e91', '#502589'],
} as const;
export type Ink = keyof typeof inks;

export function drawPrint(canvas: HTMLCanvasElement, phrase: readonly number[], ink: Ink) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const [color, dark] = inks[ink];
  const paper = '#fff1cd';
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = dark;
  ctx.lineWidth = 2;
  ctx.strokeRect(22, 22, 956, 656);
  ctx.fillStyle = dark;
  ctx.font = 'bold 29px monospace';
  ctx.fillText('SOUND / PRINT', 50, 73);
  ctx.font = '18px monospace';
  ctx.textAlign = 'right';
  ctx.fillText(
    ink.toUpperCase() + '   /   ' + String(phrase.length).padStart(2, '0') + ' NOTES',
    950,
    70,
  );
  ctx.textAlign = 'left';
  const layers = 75;
  if (phrase.length) {
    for (let row = 0; row < layers; row++) {
      const t = (row + 0.5) / layers;
      const position = t * phrase.length;
      const key = keys[phrase[Math.floor(position)]];
      const phase = position % 1;
      const peaks = partials.map((amplitude, index) => ({
        x: Math.log2((key.hz * (index + 1)) / 165) / 4.6,
        height: amplitude * (0.38 + 0.62 * Math.exp(-2.5 * phase)),
      }));
      const base = 225 + 356 * t;
      const left = 130 - 75 * t;
      ctx.beginPath();
      for (let i = 0; i <= 300; i++) {
        const x = i / 300;
        const energy = peaks.reduce(
          (sum, peak) => sum + peak.height * Math.exp(-Math.pow((x - peak.x) / 0.035, 2)),
          0,
        );
        const y = base - 169 * energy - 26 * x;
        if (!i) ctx.moveTo(left, y);
        else ctx.lineTo(left + 818 * x, y);
      }
      ctx.strokeStyle = row % 7 < 4 ? color : dark;
      ctx.lineWidth = 2.6;
      ctx.stroke();
    }
  } else {
    ctx.font = 'italic 42px Georgia';
    ctx.fillText('Play a note to start your print.', 90, 355);
  }
  ctx.font = '18px monospace';
  ctx.fillStyle = dark;
  ctx.fillText('165 Hz', 50, 646);
  ctx.textAlign = 'center';
  ctx.fillText('HARMONIC SPECTRUM', 500, 646);
  ctx.textAlign = 'right';
  ctx.fillText('4 kHz', 950, 646);
  ctx.textAlign = 'left';
}
