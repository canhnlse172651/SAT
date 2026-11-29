import {
  type DrawableFigure,
  HOTEL_ARMCHAIR,
  HOTEL_BOX,
  HOTEL_CHARACTERS,
  HOTEL_DESK,
  HOTEL_DOOR,
  HOTEL_LIFTS,
  HOTEL_SOFA,
  HOTEL_TABLE,
  HOTEL_TROLLEY,
  type HotelState,
  type RoomBox,
  type RoomState,
} from '@sat/shared';
import { useEffect, useRef } from 'react';
import { Figure2D } from '../village/Figure2D';
import type { Anchors } from './story-scene';

const VW = 1400;
const VH = 1000;
const TOP = 170;
const DEPTH = 80;
/** Lobby (x, z) → picture units: a front view from above, the back wall on top. */
const sx = (x: number) => (x - HOTEL_BOX.x0) * (VW / (HOTEL_BOX.x1 - HOTEL_BOX.x0));
const sy = (z: number) => TOP + (z - HOTEL_BOX.z0) * DEPTH;
const FIG = 190;

const UNIFORM: Readonly<Record<string, string>> = {
  reception: 'pl-dark',
  bellboy: 'pl-red',
  guest1: 'pl-blue',
};

/** A flat chibi of the lobby (receptionist with a red scarf, bellboy with his cap, a guest). */
function Person({ who, x, y, sit }: { who: string; x: number; y: number; sit: boolean }) {
  const h = sit ? FIG * 0.82 : FIG;
  return (
    <g transform={`translate(${x - h / 3} ${y - h}) scale(${h / 180})`}>
      <ellipse cx="60" cy="172" rx="34" ry="6" className="pl-shadow" />
      {!sit && (
        <>
          <rect x="44" y="132" width="12" height="36" rx="5" className="pl-dark" />
          <rect x="64" y="132" width="12" height="36" rx="5" className="pl-dark" />
        </>
      )}
      <rect x="34" y="92" width="52" height="48" rx="16" className={UNIFORM[who] ?? 'pl-blue'} />
      {who === 'reception' && (
        <rect x="44" y="90" width="32" height="10" rx="4" className="pl-red" />
      )}
      <circle cx="60" cy="58" r="36" className="pl-skin" />
      <path d="M24 54 Q60 4 96 54 Q84 32 60 32 Q36 32 24 54Z" className="pl-hair" />
      {who === 'bellboy' && <rect x="38" y="14" width="44" height="18" rx="4" className="pl-red" />}
      <circle cx="47" cy="62" r="4" className="pl-eye" />
      <circle cx="73" cy="62" r="4" className="pl-eye" />
      <path d="M52 76 Q60 82 68 76" className="pl-mouth" />
    </g>
  );
}

const box = (b: RoomBox, cls: string, extra = 24) => (
  <rect
    x={sx(b.x0)}
    y={sy(b.z0)}
    width={sx(b.x1) - sx(b.x0)}
    height={sy(b.z1) - sy(b.z0) + extra}
    rx="8"
    className={cls}
  />
);

/**
 * S31 of Khách sạn without 3D (022 AC-21.1, V26-61): a picture of the lobby in the same layout as the 3D one, the HV's
 * flat figure (019 AC-11.4) with the suitcase while it is held, the receptionist, the bellboy and the guest at their
 * places; no walking, no floor taps — a tap on a character is the same as in 3D. Reports the anchors for the overlay.
 */
export function Hotel2D({
  room,
  figure,
  onAnchors,
  onTapCharacter,
}: {
  room: RoomState;
  figure: DrawableFigure;
  onAnchors: (a: Anchors) => void;
  onTapCharacter: (who: string) => void;
}) {
  const hs = room as HotelState;
  const suitcase = hs.props.includes('suitcase');
  const host = useRef<HTMLDivElement>(null);
  const youBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      const s = Math.min(w / VW, h / VH);
      const ox = (w - VW * s) / 2;
      const oy = (h - VH * s) / 2;
      const out: Anchors = {};
      for (const who of HOTEL_CHARACTERS) {
        const p = (room as HotelState).at[who];
        const fy = oy + sy(p.z) * s;
        const head = fy - (p.pose === 'sit' ? FIG * 0.82 : FIG) * s;
        out[who] = { x: ox + sx(p.x) * s, y: fy, head, on: true };
      }
      const me = out.you;
      if (me && youBtn.current) {
        youBtn.current.style.left = `${me.x}px`;
        youBtn.current.style.top = `${me.y}px`;
        youBtn.current.style.height = `${FIG * 1.15 * s}px`;
      }
      onAnchors(out);
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [room, onAnchors]);

  const order = HOTEL_CHARACTERS.filter((w) => w !== 'you').sort((a, b) => hs.at[a].z - hs.at[b].z);
  const you = hs.at.you;
  return (
    <div ref={host} className="story-2d">
      <svg
        className="story-2d__svg"
        viewBox={`0 0 ${VW} ${VH}`}
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
      >
        <rect x="0" y="0" width={VW} height={TOP + 20} className="pl-wall" />
        <rect x="0" y={TOP} width={VW} height={VH - TOP} className="pl-light" />
        {/* the red runner from the door to the desk */}
        <rect
          x={sx(HOTEL_DOOR.x - 0.65)}
          y={sy(-1.5)}
          width={1.3 * (VW / 18)}
          height={VH - sy(-1.5)}
          className="pl-red"
          opacity="0.55"
        />
        {/* the "前台" sign, the lifts */}
        <rect x={sx(-5.4)} y="40" width="190" height="80" rx="6" className="pl-dark" />
        <text
          x={sx(-4.6)}
          y="96"
          textAnchor="middle"
          className="story-2d__han story-2d__han--gold"
          lang="zh-Hans"
        >
          前台
        </text>
        {HOTEL_LIFTS.map((x) => (
          <g key={x}>
            <rect
              x={sx(x - 0.6)}
              y={TOP - 120}
              width={1.2 * (VW / 18)}
              height="140"
              className="pl-wall"
              stroke="currentColor"
              strokeOpacity="0.25"
            />
            <line
              x1={sx(x)}
              y1={TOP - 120}
              x2={sx(x)}
              y2={TOP + 20}
              stroke="currentColor"
              strokeOpacity="0.35"
            />
          </g>
        ))}
        {/* desk, sofa corner, trolley */}
        {box(HOTEL_DESK, 'pl-wood', 40)}
        {box(HOTEL_TABLE, 'pl-wood-dark')}
        {box(HOTEL_SOFA, 'pl-blue', 30)}
        {box(HOTEL_ARMCHAIR, 'pl-blue', 30)}
        {box(HOTEL_TROLLEY, 'pl-wood', 50)}
        <rect
          x={sx(HOTEL_DOOR.x - HOTEL_DOOR.half)}
          y={VH - 30}
          width={HOTEL_DOOR.half * 2 * (VW / 18)}
          height="30"
          className="pl-wall"
        />
        {order.map((who) => {
          const p = hs.at[who];
          return (
            <g key={who} className="story-2d__who" onClick={() => onTapCharacter(who)}>
              <Person who={who} x={sx(p.x)} y={sy(p.z)} sit={p.pose === 'sit'} />
            </g>
          );
        })}
        {suitcase && (
          <rect
            x={sx(you.x) + 40}
            y={sy(you.z) - 90}
            width="44"
            height="80"
            rx="8"
            className="pl-blue"
          />
        )}
      </svg>
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        ref={youBtn}
        className="story-2d__you"
        onClick={() => onTapCharacter('you')}
      >
        <Figure2D figure={figure} />
      </button>
    </div>
  );
}
