/**
 * One small inline drawing per purchasable item (011 §7 / 017 STORE_ITEMS, 34 ids `<slot>:<option>`): the tiles of
 * "Trang bị của tôi" (AC-16.24), the S24 Store and T28. Decorative only — the tile carries the item's name (NFR-10).
 * Colours from design tokens; garments in their fixed original colour (`ITEM_COLORS`, AC-16.23), as on the figure.
 */
import { ITEM_COLORS } from '@sat/shared';
import type { ReactNode } from 'react';

const C = {
  ink: 'var(--ink)',
  ink2: 'var(--ink-2)',
  paper: 'var(--surface)',
  brand: 'var(--brand)',
  primary: 'var(--primary)',
  gold: 'var(--medal-1)',
  silver: 'var(--medal-2)',
  cloth: 'var(--chibi-blue)',
  pink: 'var(--chibi-pink)',
  red: 'var(--chibi-red)',
  yellow: 'var(--chibi-yellow)',
  brown: 'var(--chibi-brown)',
  white: 'var(--chibi-white)',
  green: 'var(--chibi-green)',
} as const;

const line = { stroke: C.ink, strokeWidth: 1.5, strokeLinejoin: 'round' as const };

/** The fixed colour of a top, bottom or outfit, as drawn on the figure. */
const garment = (id: string): string => `var(--chibi-${ITEM_COLORS[id] ?? 'white'})`;

/** Drawings on a 48 × 48 grid. */
const ART: Record<string, ReactNode> = {
  'hat:cap': (
    <>
      <path d="M10 30a14 12 0 0 1 28 0z" fill={C.brand} {...line} />
      <path d="M30 30h12a3 3 0 0 1-3 4H30z" fill={C.brand} {...line} />
      <circle cx="24" cy="17" r="2" fill={C.ink} />
    </>
  ),
  'hat:beanie': (
    <>
      <path d="M11 32a13 14 0 0 1 26 0z" fill={C.primary} {...line} />
      <rect x="9" y="30" width="30" height="7" rx="3" fill={C.white} {...line} />
      <circle cx="24" cy="15" r="4" fill={C.white} {...line} />
    </>
  ),
  'hat:bow': (
    <>
      <path d="M24 24 10 15v18zM24 24l14-9v18z" fill={C.pink} {...line} />
      <circle cx="24" cy="24" r="4" fill={C.pink} {...line} />
    </>
  ),
  'hat:witch': (
    <>
      <path d="M24 6 33 32H15z" fill={C.ink2} {...line} />
      <ellipse cx="24" cy="34" rx="18" ry="5" fill={C.ink2} {...line} />
      <path d="M15.5 29h17" stroke={C.brand} strokeWidth="3" />
    </>
  ),
  'hat:crown': (
    <path d="M9 34V16l8 8 7-12 7 12 8-8v18z" fill={C.gold} {...line} strokeLinejoin="round" />
  ),
  'hat:nonLa': (
    <>
      <path d="M24 10 44 34H4z" fill={C.yellow} {...line} />
      <path d="M14 22h20M9 28h30" stroke={C.brown} strokeWidth="1.2" />
    </>
  ),
  'top:shirt': (
    <>
      <path d="M16 10 8 16l4 7 4-2v19h16V21l4 2 4-7-8-6z" fill={garment('top:shirt')} {...line} />
      <path d="M20 10l4 6 4-6" fill={C.white} {...line} />
      <circle cx="24" cy="24" r="1.2" fill={C.white} />
      <circle cx="24" cy="30" r="1.2" fill={C.white} />
    </>
  ),
  'top:hoodie': (
    <>
      <path d="M16 12 8 18l4 7 4-2v17h16V23l4 2 4-7-8-6z" fill={garment('top:hoodie')} {...line} />
      <path d="M17 12a7 6 0 0 1 14 0l-7 5z" fill={garment('top:hoodie')} {...line} />
      <rect x="18" y="29" width="12" height="6" rx="2" fill="none" {...line} />
    </>
  ),
  'top:sweater': (
    <>
      <path d="M16 10 8 16l4 7 4-2v19h16V21l4 2 4-7-8-6z" fill={garment('top:sweater')} {...line} />
      <path d="M19 10a5 3 0 0 0 10 0" fill="none" {...line} />
      <path d="M16 37h16" stroke={C.ink} strokeWidth="1.2" strokeDasharray="2 2" />
    </>
  ),
  'top:jacket': (
    <>
      <path d="M16 10 8 16l4 7 4-2v19h16V21l4 2 4-7-8-6z" fill={garment('top:jacket')} {...line} />
      <path d="M22 10v30h4V10" fill={C.white} {...line} />
      <path d="M24 12v26" stroke={C.ink2} strokeWidth="1.2" />
    </>
  ),
  'bottom:pants': (
    <path d="M14 8h20l2 32h-8l-4-22-4 22h-8z" fill={garment('bottom:pants')} {...line} />
  ),
  'bottom:overalls': (
    <>
      <path d="M14 18h20l2 22h-8l-4-14-4 14h-8z" fill={garment('bottom:overalls')} {...line} />
      <path d="M17 8h14v12H17z" fill={garment('bottom:overalls')} {...line} />
      <circle cx="19" cy="11" r="1.4" fill={C.gold} />
      <circle cx="29" cy="11" r="1.4" fill={C.gold} />
    </>
  ),
  'bottom:skirt': <path d="M17 12h14l7 24H10z" fill={garment('bottom:skirt')} {...line} />,
  'bottom:flare': (
    <>
      <path d="M18 10h12l12 26H6z" fill={garment('bottom:flare')} {...line} />
      <path d="M6 36h36" stroke={C.white} strokeWidth="2.5" />
    </>
  ),
  'outfit:dollDress': (
    <>
      <path d="M19 8h10l2 10 11 22H6l11-22z" fill={C.pink} {...line} />
      <path d="M19 8a5 4 0 0 0 10 0" fill={C.white} {...line} />
      <path d="M6 40h36" stroke={C.white} strokeWidth="2.5" />
      <path d="M24 14l-4-3v6zM24 14l4-3v6z" fill={C.white} {...line} />
    </>
  ),
  'outfit:aoDai': (
    <>
      <path
        d="M19 6h10l3 8 6 4-3 5-4-3v24h-5V22l-2 22h-5V20l-4 3-3-5 6-4z"
        fill={C.red}
        {...line}
      />
      <path d="M21 6h6v3h-6z" fill={C.red} {...line} />
      <circle cx="27" cy="11" r="0.9" fill={C.gold} />
      <circle cx="28" cy="14" r="0.9" fill={C.gold} />
    </>
  ),
  'accessory:glasses': (
    <>
      <circle cx="15" cy="24" r="7" fill={C.paper} {...line} strokeWidth="2.5" />
      <circle cx="33" cy="24" r="7" fill={C.paper} {...line} strokeWidth="2.5" />
      <path d="M22 23h4" stroke={C.ink} strokeWidth="2.5" />
    </>
  ),
  'accessory:backpack': (
    <>
      <rect x="12" y="12" width="24" height="28" rx="6" fill={C.primary} {...line} />
      <rect x="12" y="12" width="24" height="10" rx="5" fill={C.ink2} {...line} />
      <rect x="18" y="28" width="12" height="7" rx="2" fill="none" {...line} />
    </>
  ),
  'accessory:cape': <path d="M16 8h16l8 32H8z" fill={C.brand} {...line} />,
  'accessory:wand': (
    <>
      <path d="M12 38 30 18" stroke={C.ink2} strokeWidth="3" strokeLinecap="round" />
      <path
        d="m33 7 2.4 5 5.4.8-3.9 3.8.9 5.4-4.8-2.6-4.8 2.6.9-5.4-3.9-3.8 5.4-.8z"
        fill={C.gold}
        {...line}
      />
    </>
  ),
  'accessory:wings': (
    <>
      <path d="M24 26C14 8 4 14 6 22c2 6 10 8 18 4z" fill={C.white} {...line} />
      <path d="M24 26c10-18 20-12 18-4-2 6-10 8-18 4z" fill={C.white} {...line} />
    </>
  ),
  'accessory:flag': (
    <>
      <path d="M10 6v38" stroke={C.ink2} strokeWidth="2.5" strokeLinecap="round" />
      <rect x="11" y="8" width="30" height="20" fill={C.red} {...line} />
      <path
        d="m26 11.5 1.8 4.4 4.7.3-3.6 3 1.2 4.6-4.1-2.6-4.1 2.6 1.2-4.6-3.6-3 4.7-.3z"
        fill={C.yellow}
      />
    </>
  ),
  'accessory:sword': (
    <>
      <path d="M24 4l3 6v22h-6V10z" fill={C.silver} {...line} />
      <rect x="15" y="32" width="18" height="4" rx="1.5" fill={C.gold} {...line} />
      <rect x="22" y="36" width="4" height="7" fill={C.brown} {...line} />
      <circle cx="24" cy="44" r="2" fill={C.gold} {...line} />
    </>
  ),
  'accessory:diploma': (
    <>
      <rect
        x="5"
        y="10"
        width="38"
        height="28"
        rx="2"
        fill={C.paper}
        stroke={C.brand}
        strokeWidth="2.5"
      />
      <text
        x="24"
        y="28"
        textAnchor="middle"
        fontFamily="var(--font-display)"
        fontWeight="700"
        fontSize="11"
        fill={C.ink}
      >
        HSK9
      </text>
      <circle cx="37" cy="34" r="3.5" fill={C.gold} />
    </>
  ),
  'shoes:sandals': (
    <>
      <path d="M8 34h32a2 2 0 0 1 0 4H8z" fill={C.brown} {...line} />
      <path
        d="M14 34c2-6 10-6 12 0M28 34c2-5 6-5 8 0"
        fill="none"
        stroke={C.brown}
        strokeWidth="2.5"
      />
    </>
  ),
  'shoes:slippers': (
    <>
      <path d="M6 34c0-6 14-6 16 0z" fill={C.brand} {...line} />
      <path d="M26 34c0-6 14-6 16 0z" fill={C.brand} {...line} />
      <path d="M5 34h18v3H5zM25 34h18v3H25z" fill={C.white} {...line} />
    </>
  ),
  'shoes:leather': (
    <>
      <path d="M6 36c0-7 6-9 10-9s6 5 8 6v3z" fill={C.brown} {...line} />
      <path d="M24 36c0-7 6-9 10-9s6 5 8 6v3z" fill={C.brown} {...line} />
    </>
  ),
  'shoes:boots': (
    <>
      <path d="M8 10h9v20l5 4v4H8z" fill={C.brown} {...line} />
      <path d="M26 10h9v20l5 4v4H26z" fill={C.brown} {...line} />
    </>
  ),
  'hat:fedora': (
    <>
      <ellipse cx="24" cy="33" rx="20" ry="5" fill={C.brown} {...line} />
      <path d="M13 33c0-10 3-17 11-17s11 7 11 17z" fill={C.brown} {...line} />
      <path d="M13 28h22v4H13z" fill={C.ink2} />
      <path d="M20 18l4 3 4-3" fill="none" stroke={C.ink} strokeWidth="1.2" />
    </>
  ),
  'top:vest': (
    <>
      <path d="M16 10 8 16l4 7 4-2v19h16V21l4 2 4-7-8-6z" fill={garment('top:vest')} {...line} />
      <path d="M20 10l4 14 4-14z" fill={C.white} {...line} />
      <circle cx="24" cy="29" r="1.3" fill={C.gold} />
      <circle cx="24" cy="34" r="1.3" fill={C.gold} />
    </>
  ),
  'top:jersey': (
    <>
      <path d="M16 10 8 16l4 7 4-2v19h16V21l4 2 4-7-8-6z" fill={garment('top:jersey')} {...line} />
      <path d="M20 10l4 5 4-5" fill="none" stroke={C.white} strokeWidth="2" />
      <path
        d="m24 20 1.6 3.9 4.2.3-3.2 2.7 1 4.1-3.6-2.3-3.6 2.3 1-4.1-3.2-2.7 4.2-.3z"
        fill={C.yellow}
      />
    </>
  ),
  'outfit:aoDaiNam': (
    <>
      <ellipse cx="24" cy="7" rx="7" ry="3.5" fill={garment('outfit:aoDaiNam')} {...line} />
      <path
        d="M19 12h10l3 4 6 6-3 4-3-2v18H16V24l-3 2-3-4 6-6z"
        fill={garment('outfit:aoDaiNam')}
        {...line}
      />
      <path d="M22 12h4v3h-4z" fill={garment('outfit:aoDaiNam')} {...line} />
      <circle cx="27" cy="18" r="0.9" fill={C.gold} />
      <circle cx="28" cy="21" r="0.9" fill={C.gold} />
    </>
  ),
  'accessory:tie': (
    <>
      <path d="M20 6h8l-2 5h-4z" fill={C.red} {...line} />
      <path d="M22 11h4l4 22-6 8-6-8z" fill={C.red} {...line} />
    </>
  ),
  'shoes:cleats': (
    <>
      <path d="M6 34c0-7 6-9 10-9s6 5 8 6v3z" fill={C.ink2} {...line} />
      <path d="M24 34c0-7 6-9 10-9s6 5 8 6v3z" fill={C.ink2} {...line} />
      <path d="M9 31h10M27 31h10" stroke={C.white} strokeWidth="1.6" />
      <path d="M8 34v3M14 34v3M20 34v3M26 34v3M32 34v3M38 34v3" stroke={C.ink} strokeWidth="1.6" />
    </>
  ),
};

const FALLBACK = <rect x="10" y="10" width="28" height="28" rx="6" fill={C.paper} {...line} />;

export function ItemArt({ itemId, size = 56 }: { itemId: string; size?: number }) {
  return (
    <svg
      className="item-art"
      width={size}
      height={size}
      viewBox="0 0 48 48"
      aria-hidden="true"
      focusable="false"
      data-item={itemId}
    >
      {ART[itemId] ?? FALLBACK}
    </svg>
  );
}
