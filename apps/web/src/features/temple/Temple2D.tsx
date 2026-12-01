import { TEMPLE_TEXT } from './temple-text';

/**
 * The 2D pictures of S32 (024 AC-15.1): the temple seen from outside (V26-67: the three-bay paifang with its 福 plaque in
 * front of the main hall's double roof, bamboo on both sides, red walls) and the main hall (the Buddha seated on a lotus
 * with a halo, the altar with candles and the merit box, red columns, lanterns and the rows of cushions) — two images, each
 * with its own accessible name.
 */
export function Temple2D() {
  const cushions: { x: number; y: number }[] = [];
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 6; c++) cushions.push({ x: 70 + c * 52, y: 232 + r * 26 });
  return (
    <figure className="temple-2d">
      <svg viewBox="0 0 400 340" role="img" aria-label={TEMPLE_TEXT.outsidePicture}>
        <rect x="0" y="0" width="400" height="340" className="t2-sky" />
        <rect x="0" y="262" width="400" height="78" className="t2-grass" />
        {/* the main hall: podium, grey walls with the round door and windows, red columns, two dark tiled roofs */}
        <rect x="70" y="214" width="260" height="20" className="t2-stone" />
        <rect x="84" y="200" width="232" height="16" className="t2-stone" />
        <rect x="96" y="140" width="208" height="62" className="t2-wallgrey" />
        <circle cx="200" cy="176" r="22" className="t2-red" />
        <circle cx="200" cy="176" r="22" className="t2-goldline" />
        {[128, 158, 242, 272].map((x) => (
          <circle key={x} cx={x} cy="166" r="11" className="t2-dark" />
        ))}
        {[100, 132, 164, 236, 268, 300].map((x) => (
          <rect key={x} x={x - 3} y="136" width="6" height="66" className="t2-red" />
        ))}
        <path d="M40 142 Q200 118 360 142 L330 122 Q200 108 70 122 Z" className="t2-roof" />
        <rect x="128" y="96" width="144" height="26" className="t2-red" />
        <path d="M70 100 Q200 70 330 100 L298 72 Q200 56 102 72 Z" className="t2-roof" />
        <path d="M150 72 L200 50 L250 72 Z" className="t2-red" />
        <circle cx="200" cy="64" r="5" className="t2-gold" />
        <rect x="120" y="44" width="160" height="7" className="t2-dark" />
        {[114, 286].map((x) => (
          <path key={x} d={`M${x} 50 q${x < 200 ? -8 : 8} -10 ${x < 200 ? -2 : 2} -16`} className="t2-goldline" />
        ))}
        <rect x="170" y="126" width="60" height="12" className="t2-gold" />
        {/* the red compound walls with grey caps */}
        <rect x="0" y="232" width="400" height="34" className="t2-red" />
        <rect x="0" y="228" width="400" height="6" className="t2-roof" />
        {/* bamboo groves on both sides */}
        {[14, 26, 38, 50, 350, 362, 374, 386].map((x, i) => (
          <g key={x}>
            <rect x={x} y={120 + (i % 3) * 18} width="5" height={150 - (i % 3) * 18} className="t2-bamboo" />
            <ellipse cx={x + 2} cy={118 + (i % 3) * 18} rx="16" ry="9" className="t2-bamboo" />
          </g>
        ))}
        {/* the paifang: stone platform with steps, 4 red pillars on gold bases, painted beams, the 福 plaque, 3 roofs */}
        <rect x="96" y="304" width="208" height="12" className="t2-stone" />
        <rect x="104" y="296" width="192" height="10" className="t2-stone" />
        {[122, 168, 232, 278].map((x) => (
          <g key={x}>
            <rect x={x - 6} y="214" width="12" height="82" className="t2-red" />
            <rect x={x - 9} y="284" width="18" height="12" className="t2-gold" />
          </g>
        ))}
        <rect x="160" y="226" width="80" height="10" className="t2-navy" />
        <rect x="160" y="250" width="80" height="8" className="t2-navy" />
        <rect x="112" y="244" width="62" height="8" className="t2-navy" />
        <rect x="226" y="244" width="62" height="8" className="t2-navy" />
        <rect x="186" y="234" width="28" height="18" className="t2-gold" />
        <text x="200" y="248" className="t2-plaque">福</text>
        <path d="M150 226 Q200 214 250 226 L240 210 Q200 202 160 210 Z" className="t2-roof" />
        <path d="M148 227 Q200 215 252 227" className="t2-goldline" />
        <path d="M102 246 Q140 238 178 246 L172 234 Q140 228 108 234 Z" className="t2-roof" />
        <path d="M222 246 Q260 238 298 246 L292 234 Q260 228 228 234 Z" className="t2-roof" />
        <path d="M100 247 Q140 239 180 247" className="t2-goldline" />
        <path d="M220 247 Q260 239 300 247" className="t2-goldline" />
        <path d="M176 204 q12 -8 24 0 q12 8 24 0" className="t2-goldline" />
        {[140, 260].map((x) => (
          <ellipse key={x} cx={x} cy="266" rx="7" ry="9" className="t2-lantern" />
        ))}
      </svg>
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
