import {
  CASHIER_COUNTER,
  CHAIR_DX,
  CHAIR_HALF,
  type DrawableFigure,
  KITCHEN_COUNTER,
  ROOM,
  ROOM_CHARACTERS,
  ROOM_DOOR,
  ROOM_TABLES,
  type RoomCharacter,
  type RestaurantState,
  type RoomState,
  TABLE_HALF,
} from '@sat/shared';
import { useEffect, useRef } from 'react';
import { Figure2D } from '../village/Figure2D';
import type { Anchors } from './story-scene';

const VW = 1400;
const VH = 1000;
const TOP = 170;
const DEPTH = 80;
/** Room (x, z) → picture units: a front view from above, the back wall on top. */
const sx = (x: number) => (x - ROOM.x0) * (VW / (ROOM.x1 - ROOM.x0));
const sy = (z: number) => TOP + (z - ROOM.z0) * DEPTH;
const FIG = 190;

const UNIFORM: Partial<Record<RoomCharacter, string>> = {
  friend: 'pl-green',
  waiter: 'pl-red',
  chef: 'pl-white',
  cashier: 'pl-dark',
  guest1: 'pl-blue',
  guest2: 'pl-wood',
  guest3: 'pl-green',
  guest4: 'pl-blue',
};

/** A flat chibi of the room (the companion, the staff, the guests); the chef wears his tall hat. */
function Person({ who, x, y, sit }: { who: RoomCharacter; x: number; y: number; sit: boolean }) {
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
      {(who === 'waiter' || who === 'chef') && (
        <rect
          x="42"
          y="100"
          width="36"
          height="40"
          rx="6"
          className={who === 'waiter' ? 'pl-red-dark' : 'pl-light'}
        />
      )}
      <circle cx="60" cy="58" r="36" className="pl-skin" />
      <path d="M24 54 Q60 4 96 54 Q84 32 60 32 Q36 32 24 54Z" className="pl-hair" />
      {who === 'chef' && (
        <>
          <rect x="34" y="2" width="52" height="26" rx="4" className="pl-light" />
          <circle cx="44" cy="2" r="14" className="pl-light" />
          <circle cx="60" cy="-4" r="16" className="pl-light" />
          <circle cx="76" cy="2" r="14" className="pl-light" />
        </>
      )}
      <circle cx="47" cy="62" r="4" className="pl-eye" />
      <circle cx="73" cy="62" r="4" className="pl-eye" />
      <path d="M52 76 Q60 82 68 76" className="pl-mouth" />
    </g>
  );
}

/**
 * S31 without 3D (022 AC-21.1): a picture of the dining room in the same layout as the 3D room, the HV's flat figure
 * (019 AC-11.4) and the companion, staff and guests at their places; no walking, no floor taps — a tap on a character is
 * the same as in 3D. Reports the anchors (feet, head) the page puts its bubble, names and marker on.
 */
export function Restaurant2D({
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
  // the restaurant's own state: its characters, the dishes on your table and the waiter's box
  const rs = room as RestaurantState;
  const dishes = rs.props.filter((p) => p !== 'box');
  const box = rs.props.includes('box');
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
      for (const who of ROOM_CHARACTERS) {
        const p = (room as RestaurantState).at[who];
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
      el.setAttribute(
        'data-anchors',
        JSON.stringify(
          Object.fromEntries(
            Object.entries(out).map(([k, v]) => [
              k,
              {
                x: Math.round(v?.x ?? 0),
                y: Math.round(v?.y ?? 0),
                head: Math.round(v?.head ?? 0),
              },
            ]),
          ),
        ),
      );
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [room, onAnchors]);

  const k = KITCHEN_COUNTER;
  const c = CASHIER_COUNTER;
  const order = [...ROOM_CHARACTERS]
    .filter((w) => w !== 'you')
    .sort((a, b) => rs.at[a].z - rs.at[b].z);
  return (
    <div ref={host} className="story-2d">
      <svg
        className="story-2d__svg"
        viewBox={`0 0 ${VW} ${VH}`}
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
      >
        <rect x="0" y="0" width={VW} height={TOP + 20} className="pl-wall" />
        <rect x="0" y={TOP} width={VW} height={VH - TOP} className="pl-floor" />
        <rect x="0" y={TOP} width={VW} height={sy(k.z0) - TOP} className="pl-light" opacity="0.5" />
        {/* menu board, banner, lanterns */}
        <rect x={sx(-6.8)} y="40" width="240" height="110" rx="6" className="pl-dark" />
        <text x={sx(-5.6)} y="110" textAnchor="middle" className="story-2d__han" lang="zh-Hans">
          菜单
        </text>
        <rect x={sx(-0.8)} y="40" width="160" height="70" rx="6" className="pl-red" />
        <text
          x={sx(0)}
          y="92"
          textAnchor="middle"
          className="story-2d__han story-2d__han--gold"
          lang="zh-Hans"
        >
          餐厅
        </text>
        {[-6, -3.2, 3.2, 6].map((x) => (
          <circle key={x} cx={sx(x)} cy="70" r="22" className="pl-red" />
        ))}
        {/* open kitchen: stove, shelf, fridge */}
        <rect x={sx(-2.9)} y={sy(-4.9)} width={180} height={50} className="pl-dark" />
        <rect x={sx(1)} y={sy(-4.95)} width={240} height={18} className="pl-wood" />
        <rect x={sx(7.05)} y={sy(-4.85)} width={110} height={70} className="pl-light" />
        {/* kitchen counter */}
        <rect
          x={sx(k.x0)}
          y={sy(k.z0)}
          width={sx(k.x1) - sx(k.x0)}
          height={sy(k.z1) - sy(k.z0) + 30}
          rx="6"
          className="pl-wood"
        />
        {/* tables and chairs */}
        {ROOM_TABLES.map((t) => (
          <g key={t.id}>
            {[-1, 1].map((s) => (
              <rect
                key={s}
                x={sx(t.x + s * CHAIR_DX - CHAIR_HALF)}
                y={sy(t.z - CHAIR_HALF)}
                width={CHAIR_HALF * 200}
                height={CHAIR_HALF * 2 * DEPTH + 22}
                rx="6"
                className="pl-wood-dark"
              />
            ))}
            <rect
              x={sx(t.x - TABLE_HALF)}
              y={sy(t.z - TABLE_HALF)}
              width={TABLE_HALF * 200}
              height={TABLE_HALF * 2 * DEPTH + 20}
              rx="8"
              className="pl-wood"
            />
            {t.yours && dishes.length > 0 && (
              <g>
                {dishes.map((d, i) => (
                  <circle
                    key={d}
                    cx={sx(t.x - 0.3 + i * 0.2)}
                    cy={sy(t.z) + 4}
                    r="11"
                    className={d === 'juice' ? 'pl-red' : 'pl-light'}
                  />
                ))}
              </g>
            )}
            {t.guests > 0 && <circle cx={sx(t.x)} cy={sy(t.z) + 4} r="10" className="pl-light" />}
          </g>
        ))}
        {/* cashier counter by the door, the door */}
        <rect
          x={sx(c.x0)}
          y={sy(c.z0)}
          width={sx(c.x1) - sx(c.x0) + 10}
          height={sy(c.z1) - sy(c.z0) + 30}
          rx="6"
          className="pl-wood"
        />
        <rect
          x={sx(ROOM_DOOR.x - ROOM_DOOR.half)}
          y={VH - 30}
          width={ROOM_DOOR.half * 200}
          height="30"
          className="pl-wall"
        />
        {/* everyone but the HV, back to front */}
        {order.map((who) => {
          const p = rs.at[who];
          return (
            <g key={who} className="story-2d__who" onClick={() => onTapCharacter(who)}>
              <Person who={who} x={sx(p.x)} y={sy(p.z)} sit={p.pose === 'sit'} />
              {who === 'waiter' && box && (
                <rect
                  x={sx(p.x) - 18}
                  y={sy(p.z) - 60}
                  width="36"
                  height="24"
                  rx="4"
                  className="pl-light"
                />
              )}
            </g>
          );
        })}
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
