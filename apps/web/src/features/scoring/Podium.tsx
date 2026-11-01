import { type RankingTopRow, formatScore } from '@sat/shared';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { Avatar, Button } from '../../components';
import { usePrefersReducedMotion } from '../../lib/use-media-query';
import type { Anchor, PodiumColumn, PodiumHandle } from './podium-scene';
import { RankBadge } from './rank-bits';

/** Podium columns left → right: 2nd, 1st, 3rd. */
const PODIUM_ORDER = [1, 0, 2] as const;
const MOTION_KEY = 'sat.podium.motion';

let webgl: boolean | null = null;

/** WebGL available? Checked once; without it (old devices, tests) the top 3 stay plain cards. */
function canWebGL(): boolean {
  if (webgl !== null) return webgl;
  webgl = false;
  if (typeof window === 'undefined' || !('WebGLRenderingContext' in window)) return webgl;
  try {
    const probe = document.createElement('canvas');
    const ctx = probe.getContext('webgl2') ?? probe.getContext('webgl');
    webgl = ctx !== null;
    ctx?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    webgl = false;
  }
  return webgl;
}

/** The viewer's own play / pause choice on this device (a convenience; may be unavailable). */
function readMotion(): 'on' | 'off' | null {
  try {
    const v = localStorage.getItem(MOTION_KEY);
    return v === 'on' || v === 'off' ? v : null;
  } catch {
    return null;
  }
}
function writeMotion(v: 'on' | 'off') {
  try {
    localStorage.setItem(MOTION_KEY, v);
  } catch {
    // private mode: the choice lasts for this visit only
  }
}

/**
 * Top 3 of S09 (AC-7.1, AC-7.4, AC-7.6). With WebGL: the 3D award hall (V26-12, V26-13) with a label over each figure's
 * head — avatar, name, score and the medal badge, a link to the profile. The canvas is decorative (`aria-hidden`); the
 * labels carry all information. Animation follows the device's "reduce motion" setting until the viewer presses
 * "Phát hoạt ảnh" / "Dừng hoạt ảnh" (WCAG 2.2.2). Without WebGL: the plain cards.
 */
export function Podium({
  top,
  profileOf,
}: {
  top: readonly RankingTopRow[];
  profileOf: (r: RankingTopRow) => string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const podium = useRef<HTMLDivElement>(null);
  const handle = useRef<PodiumHandle | null>(null);
  const reduce = usePrefersReducedMotion();
  const [choice, setChoice] = useState(readMotion);
  const [failed, setFailed] = useState(false);
  const [anchors, setAnchors] = useState<(Anchor | null)[] | null>(null);
  const playing = choice ? choice === 'on' : !reduce;
  const playingRef = useRef(playing);

  const rows = PODIUM_ORDER.map((k) => top[k]);
  // Gender of the figures comes with V26-13 (spec change pending approval); until then every figure is neutral.
  const key = rows.map((r) => (r ? `${r.rank}:-` : '0')).join(',');
  const stage = canWebGL() && !failed;

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let gone = false;
    const columns: (PodiumColumn | null)[] = key.split(',').map((c) => {
      const rank = Number(c.split(':')[0]);
      return rank ? { rank, gender: null } : null;
    });
    import('./podium-scene')
      .then((m) => {
        if (gone) return;
        handle.current = m.mountPodium(el, columns, {
          playing: playingRef.current,
          onAnchors: (a) => {
            if (!gone) setAnchors(a);
          },
        });
      })
      .catch(() => {
        if (!gone) setFailed(true);
      });
    return () => {
      gone = true;
      handle.current?.dispose();
      handle.current = null;
      setAnchors(null);
    };
  }, [key, stage]);

  useEffect(() => {
    playingRef.current = playing;
    handle.current?.setPlaying(playing);
  }, [playing]);

  const floating = stage && anchors !== null;

  // Keep each label inside the stage (narrow phones): shift it, and move its tip back over the head.
  useLayoutEffect(() => {
    const box = podium.current;
    if (!box || !floating) return;
    const width = box.clientWidth;
    for (const el of box.querySelectorAll<HTMLElement>('.rk-pod[data-x]')) {
      const x = Number(el.dataset['x']);
      const half = el.offsetWidth / 2;
      const left = Math.min(Math.max(x, half + 6), width - half - 6);
      el.style.left = `${left}px`;
      el.style.setProperty('--tip', `${x - left}px`);
    }
  });
  const toggle = () => {
    const next = playing ? 'off' : 'on';
    writeMotion(next);
    setChoice(next);
  };

  return (
    <section className={`rk-stage${stage ? ' rk-stage--3d' : ''}${floating ? ' is-ready' : ''}`}>
      <div className="rk-hall">
        {stage && <div ref={host} className="rk-scene" aria-hidden="true" />}
        <div ref={podium} className="rk-podium" aria-label="Top 3">
          {rows.map((r, i) => {
            const k = PODIUM_ORDER[i] ?? i;
            if (!r) return <div key={k} />;
            const at = floating ? anchors[i] : null;
            return (
              <Link
                key={r.id}
                className={`rk-pod rk-pod--${k + 1}`}
                to={profileOf(r)}
                data-x={at ? at.x : undefined}
                style={at ? { left: `${at.x}px`, top: `${at.y}px` } : undefined}
              >
                <Avatar name={r.name} size={floating ? 'sm' : k === 0 ? 'lg' : 'md'} />
                <span className="rk-pod__name">
                  {r.name}
                  {r.me && ' (bạn)'}
                </span>
                <span className="rk-pod__pts num">{formatScore(r.score)} điểm</span>
                <RankBadge rank={r.rank} />
              </Link>
            );
          })}
        </div>
      </div>
      {floating && (
        <div className="rk-stage__bar">
          <Button variant="ghost" size="sm" onClick={toggle}>
            {playing ? 'Dừng hoạt ảnh' : 'Phát hoạt ảnh'}
          </Button>
        </div>
      )}
    </section>
  );
}
