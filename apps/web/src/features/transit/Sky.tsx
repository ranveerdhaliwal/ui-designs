import { altitude, clock, targets } from './night';

const center = { x: 300, y: 198 };
const radius = 164;
function point(azimuth: number, distance: number) {
  const angle = (azimuth * Math.PI) / 180;
  return { x: center.x + distance * Math.sin(angle), y: center.y - distance * Math.cos(angle) };
}
function locate(target: number, slot: number) {
  const { rise, set, bearing } = targets[target];
  const angle = bearing + (155 * (slot - rise)) / (set - rise);
  return point(angle, radius * (1 - altitude(target, slot) / 90));
}
const stars = Array.from({ length: 190 }, (_, i) => {
  const p = point(i * 137.508, Math.sqrt((i + 0.5) / 190) * radius);
  return (
    <circle
      key={i}
      cx={p.x}
      cy={p.y}
      r={i % 11 === 0 ? 1.4 : 0.72}
      fill={i % 5 === 0 ? '#f1d7a7' : '#d2e8df'}
      opacity={0.35 + (i % 7) / 11}
    />
  );
});
export function Sky({ slot, target }: { slot: number; target: number }) {
  return (
    <svg
      data-testid="sky"
      viewBox="76 0 448 400"
      role="img"
      aria-label={'Fictional sky at ' + clock(slot) + ', tracking ' + targets[target].name}
    >
      <defs>
        <radialGradient id="transit-sky">
          <stop stopColor="#25483f" />
          <stop offset=".78" stopColor="#17382f" />
          <stop offset="1" stopColor="#102921" />
        </radialGradient>
      </defs>
      <circle cx={center.x} cy={center.y} r={radius} fill="url(#transit-sky)" stroke="#789382" />
      {[1 / 3, 2 / 3].map((f) => (
        <circle
          key={f}
          cx={center.x}
          cy={center.y}
          r={radius * f}
          fill="none"
          stroke="#486659"
          strokeDasharray="2 5"
        />
      ))}
      {Array.from({ length: 24 }, (_, i) => {
        const from = point(i * 15, i % 3 === 0 ? 0 : radius - 6),
          to = point(i * 15, radius);
        return (
          <line
            key={i}
            x1={from.x}
            y1={from.y}
            x2={to.x}
            y2={to.y}
            stroke="#527263"
            opacity=".55"
          />
        );
      })}
      <g transform={'rotate(' + slot * 3.75 + ' 300 198)'}>{stars}</g>
      {['N', 'E', 'S', 'W'].map((dir, i) => {
        const p = point(i * 90, radius + 18);
        return (
          <text
            key={dir}
            x={p.x}
            y={p.y + 4}
            textAnchor="middle"
            fill="#b0cbbb"
            fontSize="12"
            fontFamily="monospace"
          >
            {dir}
          </text>
        );
      })}
      {targets.map((body, i) => {
        const path = Array.from({ length: 57 }, (_, k) => {
          const p = locate(i, body.rise + ((body.set - body.rise) * k) / 56);
          return (k ? 'L' : 'M') + p.x + ' ' + p.y;
        }).join(' ');
        const p = locate(i, slot);
        return (
          <g key={body.code} fill={body.color}>
            <path
              d={path}
              fill="none"
              stroke={body.color}
              strokeWidth={i === target ? 1.7 : 1}
              strokeDasharray={i === target ? undefined : '3 5'}
              opacity={i === target ? 0.9 : 0.55}
            />
            {slot >= body.rise && slot <= body.set && (
              <g>
                <circle cx={p.x} cy={p.y} r={i === target ? 5 : 3.5} />
                {i === target && (
                  <circle cx={p.x} cy={p.y} r="11" stroke={body.color} fill="none" />
                )}
                <text x={p.x + 14} y={p.y + 4} fontFamily="monospace" fontSize="13">
                  {body.code}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}
