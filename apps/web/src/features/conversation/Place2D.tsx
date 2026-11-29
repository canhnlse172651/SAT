import {
  type ConvTopicId,
  type DrawableFigure,
  type RoomBox,
  type RoomState,
  areaOf,
  convTopic,
  storyDef,
  storyRoom,
} from '@sat/shared';
import { useEffect, useMemo, useRef } from 'react';
import { Figure2D } from '../village/Figure2D';
import type { Anchors } from './story-scene';

const VW = 1400;
const VH = 1000;
const TOP = 170;
const FIG = 190;
const DEFAULT_AREA: RoomBox = { x0: -9, x1: 9, z0: -5, z1: 5 };
const COLORS = ['pl-red', 'pl-dark', 'pl-blue', 'pl-green', 'pl-wood', 'pl-light'];

function mapper(area: RoomBox) {
  const depth = (VH - TOP - 40) / (area.z1 - area.z0);
  const sx = (x: number) => (x - area.x0) * (VW / (area.x1 - area.x0));
  const sy = (z: number) => TOP + (z - area.z0) * depth;
  return { sx, sy, depth };
}

/** A flat chibi of the place (the staff and the background people), its uniform from its place in the cast. */
function Person({ cls, x, y, sit }: { cls: string; x: number; y: number; sit: boolean }) {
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
      <rect x="34" y="92" width="52" height="48" rx="16" className={cls} />
      <circle cx="60" cy="58" r="36" className="pl-skin" />
      <path d="M24 54 Q60 4 96 54 Q84 32 60 32 Q36 32 24 54Z" className="pl-hair" />
      <circle cx="47" cy="62" r="4" className="pl-eye" />
      <circle cx="73" cy="62" r="4" className="pl-eye" />
      <path d="M52 76 Q60 82 68 76" className="pl-mouth" />
    </g>
  );
}

/**
 * S31 without 3D for the topics 3 – 8 (022 AC-21.1, V26-61): a picture of the area the HV is in drawn from the place's
 * plan — its furniture, the topic's sign, the HV's flat figure (019 AC-11.4) and the characters at their places; the
 * callers heard by phone are not drawn. No walking, no floor taps — a tap on a character is the same as in 3D.
 */
export function Place2D({
  topic,
  room,
  figure,
  onAnchors,
  onTapCharacter,
}: {
  topic: ConvTopicId;
  room: RoomState;
  figure: DrawableFigure;
  onAnchors: (a: Anchors) => void;
  onTapCharacter: (who: string) => void;
}) {
  const place = storyRoom(topic);
  const def = storyDef(topic);
  const you = room.at.you ?? { x: 0, z: 0 };
  const area = useMemo(
    () => (place ? areaOf(place, { x: you.x, z: you.z }).box : DEFAULT_AREA),
    [place, you.x, you.z],
  );
  const hidden = def?.remote ?? [];
  const host = useRef<HTMLDivElement>(null);
  const youBtn = useRef<HTMLButtonElement>(null);
  const inside = (p: { x: number; z: number }) =>
    p.x >= area.x0 - 1 && p.x <= area.x1 + 1 && p.z >= area.z0 - 1 && p.z <= area.z1 + 1.5;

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
      for (const [who, p] of Object.entries(room.at)) {
        if (p.x < area.x0 - 1 || p.x > area.x1 + 1 || p.z < area.z0 - 1 || p.z > area.z1 + 1.5)
          continue;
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
  const cast = place?.characters ?? [];
  const others = Object.entries(room.at)
    .filter(([who, p]) => who !== 'you' && !hidden.includes(who) && inside(p))
    .sort((a, b) => a[1].z - b[1].z);
  const t = convTopic(topic);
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
        <rect x={VW / 2 - 150} y="40" width="300" height="90" rx="8" className="pl-dark" />
        <text
          x={VW / 2}
          y="102"
          textAnchor="middle"
          className="story-2d__han story-2d__han--gold"
          lang="zh-Hans"
        >
          {t?.hanzi ?? ''}
        </text>
        {(place?.blockers ?? [])
          .filter((b) => b.x1 > area.x0 && b.x0 < area.x1 && b.z1 > area.z0 && b.z0 < area.z1)
          .map((b) => (
            <rect
              key={`${b.x0},${b.z0}`}
              x={sx(Math.max(b.x0, area.x0))}
              y={sy(Math.max(b.z0, area.z0))}
              width={sx(Math.min(b.x1, area.x1)) - sx(Math.max(b.x0, area.x0))}
              height={sy(Math.min(b.z1, area.z1)) - sy(Math.max(b.z0, area.z0)) + 20}
              rx="8"
              className="pl-wood"
            />
          ))}
        {others.map(([who, p]) => (
          <g key={who} className="story-2d__who" onClick={() => onTapCharacter(who)}>
            <Person
              cls={COLORS[Math.max(0, cast.indexOf(who)) % COLORS.length] ?? 'pl-blue'}
              x={sx(p.x)}
              y={sy(p.z)}
              sit={p.pose === 'sit'}
            />
          </g>
        ))}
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
