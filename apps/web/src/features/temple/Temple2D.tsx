import { TEMPLE_TEXT } from './temple-text';

/**
 * The 2D picture of the main hall (024 AC-15.1): the Buddha seated on a lotus with a halo, the altar with candles and the
 * merit box, red columns, lanterns and the rows of cushions — one image with its own accessible name.
 */
export function Temple2D() {
  const cushions: { x: number; y: number }[] = [];
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 6; c++) cushions.push({ x: 70 + c * 52, y: 232 + r * 26 });
  return (
    <figure className="temple-2d">
      <svg viewBox="0 0 400 340" role="img" aria-label={TEMPLE_TEXT.picture}>
        <rect x="0" y="0" width="400" height="340" className="t2-wall" />
        <rect x="0" y="210" width="400" height="130" className="t2-floor" />
        {[34, 366].map((x) => (
          <rect key={x} x={x - 9} y="20" width="18" height="300" className="t2-column" />
        ))}
        {[80, 320].map((x) => (
          <g key={x}>
            <line x1={x} y1="0" x2={x} y2="24" className="t2-cord" />
            <ellipse cx={x} cy="40" rx="15" ry="18" className="t2-lantern" />
          </g>
        ))}
        <circle cx="200" cy="92" r="70" className="t2-halo" />
        <circle cx="200" cy="72" r="34" className="t2-halo-inner" />
        <ellipse cx="200" cy="186" rx="86" ry="16" className="t2-lotus" />
        <ellipse cx="200" cy="164" rx="70" ry="22" className="t2-buddha" />
        <path d="M160 160 Q200 70 240 160 Z" className="t2-buddha" />
        <circle cx="200" cy="74" r="24" className="t2-buddha" />
        <circle cx="200" cy="52" r="10" className="t2-hair" />
        <rect x="110" y="196" width="180" height="22" rx="3" className="t2-altar" />
        {[126, 274].map((x) => (
          <g key={x}>
            <rect x={x - 3} y="180" width="6" height="16" className="t2-candle" />
            <ellipse cx={x} cy="176" rx="3" ry="6" className="t2-flame" />
          </g>
        ))}
        <rect x="182" y="218" width="36" height="14" className="t2-merit" />
        {cushions.map((c) => (
          <ellipse
            key={`${c.x}-${c.y}`}
            cx={c.x}
            cy={c.y + 18}
            rx="17"
            ry="8"
            className="t2-cushion"
          />
        ))}
      </svg>
    </figure>
  );
}
