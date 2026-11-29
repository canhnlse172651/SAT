import type { ConvTopicId } from '@sat/shared';
import type { ReactNode } from 'react';

/**
 * 022 §7 "Hình minh họa nơi chốn" — a flat inline picture of each place behind the S30 scene (a few hundred bytes each,
 * far under NFR-1's 150 KB). Colours come from `conversation.css` classes (tokens only).
 */
const PLACES: Record<ConvTopicId, ReactNode> = {
  'nha-hang': (
    <>
      <rect x="0" y="0" width="400" height="160" className="pl-wall" />
      <rect x="0" y="160" width="400" height="80" className="pl-wood" />
      {[70, 200, 330].map((x) => (
        <g key={x}>
          <line x1={x} y1="0" x2={x} y2="26" className="pl-line" />
          <ellipse cx={x} cy="40" rx="15" ry="18" className="pl-red" />
          <rect x={x - 6} y="20" width="12" height="5" className="pl-gold" />
        </g>
      ))}
      <rect x="40" y="150" width="120" height="12" rx="3" className="pl-dark" />
      <rect x="250" y="150" width="120" height="12" rx="3" className="pl-dark" />
      <rect x="160" y="70" width="80" height="44" rx="4" className="pl-gold" />
      <text x="200" y="100" className="pl-sign" lang="zh-Hans">
        餐厅
      </text>
    </>
  ),
  'khach-san': (
    <>
      <rect x="0" y="0" width="400" height="170" className="pl-wall2" />
      <rect x="0" y="170" width="400" height="70" className="pl-stone" />
      <rect x="110" y="110" width="180" height="60" rx="6" className="pl-wood" />
      <rect x="150" y="40" width="100" height="36" rx="4" className="pl-dark" />
      <text x="200" y="65" className="pl-sign pl-sign--light" lang="zh-Hans">
        酒店
      </text>
      <rect x="320" y="60" width="50" height="110" className="pl-glass" />
      <circle cx="60" cy="140" r="22" className="pl-green" />
      <rect x="54" y="150" width="12" height="20" className="pl-wood" />
    </>
  ),
  'sieu-thi-cho': (
    <>
      <rect x="0" y="0" width="400" height="170" className="pl-wall" />
      <rect x="0" y="170" width="400" height="70" className="pl-stone" />
      {[30, 150, 270].map((x) => (
        <g key={x}>
          <rect x={x} y="40" width="100" height="120" className="pl-wood" />
          {[60, 95, 130].map((y) => (
            <rect key={y} x={x + 6} y={y} width="88" height="6" className="pl-dark" />
          ))}
          {[0, 1, 2, 3].map((i) => (
            <circle
              key={i}
              cx={x + 18 + i * 22}
              cy="54"
              r="7"
              className={i % 2 ? 'pl-red' : 'pl-gold'}
            />
          ))}
        </g>
      ))}
    </>
  ),
  'tra-sua-ca-phe': (
    <>
      <rect x="0" y="0" width="400" height="170" className="pl-wall2" />
      <rect x="0" y="170" width="400" height="70" className="pl-wood" />
      <rect x="40" y="30" width="200" height="90" rx="6" className="pl-dark" />
      {[50, 70, 90].map((y) => (
        <rect key={y} x="56" y={y} width="120" height="6" rx="3" className="pl-light" />
      ))}
      <rect x="0" y="140" width="400" height="32" className="pl-wood" />
      <path d="M300 60 h44 l-6 70 h-32 Z" className="pl-gold" />
      <rect x="296" y="52" width="52" height="10" rx="3" className="pl-red" />
      <line x1="330" y1="20" x2="322" y2="56" className="pl-line pl-line--thick" />
    </>
  ),
  'di-lai': (
    <>
      <rect x="0" y="0" width="400" height="150" className="pl-sky" />
      <rect x="0" y="150" width="400" height="90" className="pl-stone" />
      <rect x="0" y="190" width="400" height="8" className="pl-light" />
      <rect x="40" y="40" width="90" height="110" className="pl-wall2" />
      <rect x="270" y="70" width="110" height="80" className="pl-wall" />
      <rect x="300" y="40" width="50" height="26" rx="4" className="pl-blue" />
      <text x="325" y="59" className="pl-sign pl-sign--light">
        M
      </text>
      <rect x="150" y="150" width="96" height="34" rx="10" className="pl-gold" />
      <rect x="166" y="138" width="60" height="18" rx="6" className="pl-gold" />
      <circle cx="170" cy="186" r="9" className="pl-dark" />
      <circle cx="228" cy="186" r="9" className="pl-dark" />
    </>
  ),
  'benh-vien': (
    <>
      <rect x="0" y="0" width="400" height="170" className="pl-white" />
      <rect x="0" y="170" width="400" height="70" className="pl-stone" />
      <rect x="170" y="30" width="60" height="60" rx="6" className="pl-light" />
      <rect x="192" y="40" width="16" height="40" className="pl-green" />
      <rect x="180" y="52" width="40" height="16" className="pl-green" />
      <rect x="40" y="110" width="140" height="60" rx="6" className="pl-wood" />
      <rect x="250" y="60" width="110" height="110" className="pl-glass" />
      {[80, 105, 130].map((y) => (
        <rect key={y} x="262" y={y} width="86" height="5" className="pl-dark" />
      ))}
    </>
  ),
  'ngan-hang-buu-dien': (
    <>
      <rect x="0" y="0" width="400" height="170" className="pl-wall" />
      <rect x="0" y="170" width="400" height="70" className="pl-stone" />
      {[60, 120, 180, 240, 300].map((x) => (
        <rect key={x} x={x} y="40" width="16" height="130" className="pl-light" />
      ))}
      <rect x="40" y="120" width="320" height="50" className="pl-wood" />
      <rect x="40" y="70" width="320" height="50" className="pl-glass" />
      <rect x="352" y="140" width="34" height="50" rx="6" className="pl-green" />
      <rect x="358" y="150" width="22" height="5" className="pl-dark" />
    </>
  ),
  'ga-tau-san-bay': (
    <>
      <rect x="0" y="0" width="400" height="170" className="pl-wall2" />
      <path d="M0 60 Q200 -20 400 60 V0 H0 Z" className="pl-glass" />
      <rect x="0" y="170" width="400" height="70" className="pl-stone" />
      <rect x="60" y="80" width="190" height="60" rx="4" className="pl-dark" />
      {[94, 110, 126].map((y) => (
        <rect key={y} x="72" y={y} width="160" height="6" rx="2" className="pl-gold" />
      ))}
      <circle cx="320" cy="96" r="30" className="pl-light" />
      <line x1="320" y1="96" x2="320" y2="76" className="pl-line pl-line--thick" />
      <line x1="320" y1="96" x2="334" y2="104" className="pl-line pl-line--thick" />
    </>
  ),
  // V26-64: the airport hall — tall glass with a plane outside, the check-in counter, a departures board
  'san-bay': (
    <>
      <rect x="0" y="0" width="400" height="170" className="pl-glass" />
      {[0, 80, 160, 240, 320, 400].map((x) => (
        <rect key={x} x={x - 3} y="0" width="6" height="170" className="pl-light" />
      ))}
      <rect x="150" y="62" width="170" height="22" rx="11" className="pl-white" />
      <path d="M210 74 L250 40 H264 L244 74 Z" className="pl-white" />
      <path d="M296 62 L312 34 H322 L318 62 Z" className="pl-blue" />
      <rect x="0" y="170" width="400" height="70" className="pl-stone" />
      <rect x="30" y="120" width="200" height="50" className="pl-wood" />
      <rect x="44" y="98" width="70" height="18" rx="3" className="pl-dark" />
      <rect x="290" y="96" width="80" height="56" rx="4" className="pl-dark" />
      {[106, 120, 134].map((y) => (
        <rect key={y} x="298" y={y} width="64" height="6" rx="2" className="pl-gold" />
      ))}
    </>
  ),
};

export function PlacePicture({ topic }: { topic: ConvTopicId }) {
  return (
    <svg
      className="conv-place"
      viewBox="0 0 400 240"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      {PLACES[topic]}
    </svg>
  );
}

/** The other role of the situation: a flat chibi in a uniform of its place (§7: waiter, receptionist, doctor …). */
export function OtherFigure({ topic }: { topic: ConvTopicId }) {
  const uniform: Record<ConvTopicId, string> = {
    'nha-hang': 'pl-red',
    'khach-san': 'pl-dark',
    'sieu-thi-cho': 'pl-green',
    'tra-sua-ca-phe': 'pl-wood',
    'di-lai': 'pl-blue',
    'benh-vien': 'pl-white',
    'ngan-hang-buu-dien': 'pl-blue',
    'ga-tau-san-bay': 'pl-dark',
    'san-bay': 'pl-blue',
  };
  return (
    <svg className="conv-other" viewBox="0 0 120 180" aria-hidden="true">
      <ellipse cx="60" cy="172" rx="34" ry="6" className="pl-shadow" />
      <rect x="44" y="132" width="12" height="36" rx="5" className="pl-dark" />
      <rect x="64" y="132" width="12" height="36" rx="5" className="pl-dark" />
      <rect x="34" y="92" width="52" height="48" rx="16" className={uniform[topic]} />
      <rect x="54" y="92" width="12" height="18" className="pl-light" />
      <circle cx="60" cy="58" r="36" className="pl-skin" />
      <path d="M24 54 Q60 4 96 54 Q84 32 60 32 Q36 32 24 54Z" className="pl-hair" />
      <circle cx="47" cy="62" r="4" className="pl-eye" />
      <circle cx="73" cy="62" r="4" className="pl-eye" />
      <path d="M52 76 Q60 82 68 76" className="pl-mouth" />
    </svg>
  );
}
