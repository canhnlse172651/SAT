import {
  type DrawableFigure,
  HOTEL_BOX,
  HOTEL_CHARACTERS,
  HOTEL_DESK,
  HOTEL_DOOR,
  HOTEL_LIFTS,
  HOTEL_SETTEES,
  HOTEL_TABLE,
  HOTEL_TROLLEY,
  type HotelState,
  type RoomBox,
  type RoomState,
  SUITE_ARMCHAIR,
  SUITE_BED,
  SUITE_BOX,
  SUITE_DESK,
  SUITE_DOOR,
  SUITE_NIGHTSTANDS,
  SUITE_PHONE,
  SUITE_RACK,
  SUITE_WARDROBE,
} from '@sat/shared';
import { useEffect, useRef } from 'react';
import { Figure2D } from '../village/Figure2D';
import type { Anchors } from './story-scene';

const VW = 1400;
const VH = 1000;
const TOP = 170;
const DEPTH = 80;
const FIG = 190;
/** The callers standing on the phone are never drawn (only their bubble and name). */
const HIDDEN: readonly string[] = ['receptionPhone', 'roomService'];

const inside = (b: RoomBox, p: { x: number; z: number }) =>
  p.x >= b.x0 - 1 && p.x <= b.x1 + 1 && p.z >= b.z0 - 1 && p.z <= b.z1 + 1.5;

/** Area (x, z) → picture units: a front view from above, the back wall on top. */
function mapper(area: RoomBox) {
  const sx = (x: number) => (x - area.x0) * (VW / (area.x1 - area.x0));
  const sy = (z: number) => TOP + (z - area.z0) * DEPTH;
  const len = (dx: number) => dx * (VW / (area.x1 - area.x0));
  const rect = (b: RoomBox, cls: string, extra = 24) => (
    <rect
      x={sx(b.x0)}
      y={sy(b.z0)}
      width={sx(b.x1) - sx(b.x0)}
      height={sy(b.z1) - sy(b.z0) + extra}
      rx="8"
      className={cls}
    />
  );
  return { sx, sy, len, rect };
}

const UNIFORM: Readonly<Record<string, string>> = {
  reception: 'pl-dark',
  bellboy: 'pl-red',
  guest1: 'pl-green',
  housekeeper: 'pl-light',
};

/** A flat chibi of the hotel (receptionist with a red scarf, bellboy with his cap, a guest, the housekeeper). */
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
      {who === 'housekeeper' && (
        <rect x="42" y="100" width="36" height="38" rx="6" className="pl-white" />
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

function Lobby() {
  const { sx, sy, len, rect } = mapper(HOTEL_BOX);
  return (
    <>
      <rect x="0" y="0" width={VW} height={TOP + 20} className="pl-wall" />
      <rect x="0" y={TOP} width={VW} height={VH - TOP} className="pl-light" />
      {/* the red carpet: in from the door, across, and straight up to the receptionist */}
      <rect
        x={sx(-0.65)}
        y={sy(-0.65)}
        width={len(1.3)}
        height={5.65 * DEPTH}
        className="pl-red"
        opacity="0.55"
      />
      <rect
        x={sx(-5.25)}
        y={sy(-0.65)}
        width={len(5.9)}
        height={1.3 * DEPTH}
        className="pl-red"
        opacity="0.55"
      />
      <rect
        x={sx(-5.25)}
        y={sy(-2.65)}
        width={len(1.3)}
        height={2.0 * DEPTH}
        className="pl-red"
        opacity="0.55"
      />
      <rect x={sx(-7.2)} y="40" width="190" height="80" rx="6" className="pl-dark" />
      <text
        x={sx(-6.4)}
        y="96"
        textAnchor="middle"
        className="story-2d__han story-2d__han--gold"
        lang="zh-Hans"
      >
        前台
      </text>
      {HOTEL_LIFTS.map((x) => (
        <rect
          key={x}
          x={sx(x - 0.6)}
          y={TOP - 120}
          width={len(1.2)}
          height="140"
          className="pl-wood-dark"
        />
      ))}
      {rect(HOTEL_DESK, 'pl-wood', 40)}
      {/* the guests' table between two settees */}
      {HOTEL_SETTEES.map((st) => (
        <g key={st.z0}>{rect(st, 'pl-white', 30)}</g>
      ))}
      {rect(HOTEL_TABLE, 'pl-wood-dark')}
      {rect(HOTEL_TROLLEY, 'pl-wood', 50)}
      <rect
        x={sx(HOTEL_DOOR.x - HOTEL_DOOR.half)}
        y={VH - 30}
        width={len(HOTEL_DOOR.half * 2)}
        height="30"
        className="pl-wall"
      />
    </>
  );
}

function Suite({ rack, tray }: { rack: boolean; tray: boolean }) {
  const { sx, sy, len, rect } = mapper(SUITE_BOX);
  const cx = (SUITE_BOX.x0 + SUITE_BOX.x1) / 2;
  return (
    <>
      <rect x="0" y="0" width={VW} height={TOP + 20} className="pl-wall" />
      <rect x="0" y={TOP} width={VW} height={VH - TOP} className="pl-floor" />
      {/* the window with curtains, the bed, bedside tables and the phone */}
      <rect x={sx(cx - 1.7)} y="30" width={len(3.4)} height="120" rx="6" className="pl-light" />
      <rect x={sx(cx - 2.3)} y="24" width={len(0.6)} height="140" rx="6" className="pl-red" />
      <rect x={sx(cx + 1.7)} y="24" width={len(0.6)} height="140" rx="6" className="pl-red" />
      {rect(SUITE_BED, 'pl-white', 40)}
      {SUITE_NIGHTSTANDS.map((n) => (
        <g key={n.x0}>{rect(n, 'pl-wood', 30)}</g>
      ))}
      <rect
        x={sx(SUITE_PHONE.x - 0.1)}
        y={sy(SUITE_PHONE.z) - 6}
        width={len(0.4)}
        height="22"
        rx="4"
        className="pl-dark"
      />
      {rect(SUITE_DESK, 'pl-wood', 30)}
      {rect(SUITE_WARDROBE, 'pl-wood-dark', 60)}
      {rect(SUITE_ARMCHAIR, 'pl-blue', 30)}
      {rect(SUITE_RACK, 'pl-wood', 20)}
      {rack && (
        <rect
          x={sx(SUITE_RACK.x0 + 0.1)}
          y={sy(SUITE_RACK.z0) - 30}
          width={len(0.8)}
          height="40"
          rx="6"
          className="pl-blue"
        />
      )}
      {tray && (
        <rect
          x={sx(SUITE_DESK.x0 + 0.05)}
          y={sy(SUITE_DESK.z0 + 1.3)}
          width={len(0.7)}
          height="40"
          rx="6"
          className="pl-red"
        />
      )}
      <rect
        x={sx(SUITE_DOOR.x - SUITE_DOOR.half)}
        y={VH - 30}
        width={len(SUITE_DOOR.half * 2)}
        height="30"
        className="pl-wall"
      />
    </>
  );
}

/**
 * S31 of Khách sạn without 3D (022 AC-21.1; V26-61, V26-62): a picture of the area the HV is in — the lobby or room 816 —
 * in the same layout as the 3D one, the HV's flat figure (019 AC-11.4) with the suitcase while it is held, and the
 * characters of that area; the callers on the phone are not drawn but their anchors are reported (bubble over the
 * phone). No walking, no floor taps — a tap on a character is the same as in 3D.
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
  const inSuite = inside(SUITE_BOX, hs.at.you);
  const area = inSuite ? SUITE_BOX : HOTEL_BOX;
  const host = useRef<HTMLDivElement>(null);
  const youBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const { sx, sy } = mapper(area);
    const measure = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      const s = Math.min(w / VW, h / VH);
      const ox = (w - VW * s) / 2;
      const oy = (h - VH * s) / 2;
      const out: Anchors = {};
      for (const who of HOTEL_CHARACTERS) {
        const p = (room as HotelState).at[who];
        if (!inside(area, p)) continue;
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
  }, [room, area, onAnchors]);

  const { sx, sy } = mapper(area);
  const order = HOTEL_CHARACTERS.filter(
    (w) => w !== 'you' && !HIDDEN.includes(w) && inside(area, hs.at[w]),
  ).sort((a, b) => hs.at[a].z - hs.at[b].z);
  const you = hs.at.you;
  return (
    <div ref={host} className="story-2d">
      <svg
        className="story-2d__svg"
        viewBox={`0 0 ${VW} ${VH}`}
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
      >
        {inSuite ? (
          <Suite rack={hs.props.includes('rackSuitcase')} tray={hs.props.includes('tray')} />
        ) : (
          <Lobby />
        )}
        {order.map((who) => {
          const p = hs.at[who];
          return (
            <g key={who} className="story-2d__who" onClick={() => onTapCharacter(who)}>
              <Person who={who} x={sx(p.x)} y={sy(p.z)} sit={p.pose === 'sit'} />
            </g>
          );
        })}
        {hs.props.includes('suitcase') && (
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
