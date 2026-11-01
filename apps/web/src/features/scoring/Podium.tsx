import { type LearnRanking, type RankingTopRow, drawableOf, formatScore } from '@sat/shared';
import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { Avatar, Button } from '../../components';
import { usePrefersReducedMotion } from '../../lib/use-media-query';
import { canWebGL } from '../chibi/webgl';
import type { PodiumColumn, PodiumHandle } from './podium-scene';
import { RankBadge } from './rank-bits';

/** Podium columns left → right: 2nd, 1st, 3rd. */
const PODIUM_ORDER = [1, 0, 2] as const;
const MOTION_KEY = 'sat.podium.motion';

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
 * The S09 stage (008 REQ-7, V26-12 … V26-20): a full-page 3D arena where every HV counted in N stands as their own chibi
 * figure — the first three rows on the podium with a label over each head (avatar, name, score, medal badge, link to the
 * profile — AC-7.1, AC-7.4, AC-7.6), everyone else in rings around it without labels except "Bạn" over the viewer
 * (AC-7.10 … AC-7.12). The camera turns around the podium; drag to look from another side. The canvas is decorative
 * (`aria-hidden`); `data-figures` lists the drawn figure codes for QA (podium, then crowd; "-" = default). Animation follows
 * the device's "reduce motion" setting until the viewer presses "Phát hoạt ảnh" / "Dừng hoạt ảnh" (WCAG 2.2.2), and stops
 * itself on a device too slow for it (AC-7.14). Without WebGL: the plain cards (AC-7.13). `footer` floats at the bottom of
 * the arena ("Vị trí của tôi").
 */
export function Podium({
  top,
  figures,
  profileOf,
  footer,
}: {
  top: readonly RankingTopRow[];
  figures: LearnRanking['figures'];
  profileOf: (r: RankingTopRow) => string;
  footer?: ReactNode;
}) {
  const hall = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const labels = useRef<(HTMLAnchorElement | null)[]>([null, null, null]);
  const meTag = useRef<HTMLSpanElement>(null);
  const handle = useRef<PodiumHandle | null>(null);
  const reduce = usePrefersReducedMotion();
  const [choice, setChoice] = useState(readMotion);
  const [stalled, setStalled] = useState(false);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const playing = !stalled && (choice ? choice === 'on' : !reduce);
  const playingRef = useRef(playing);

  const rows = PODIUM_ORDER.map((k) => top[k]);
  // AC-7.8: the saved figure (011) or the default; the podium codes are in `top` order (1st, 2nd, 3rd).
  const columnsKey = PODIUM_ORDER.map((k, i) => {
    const r = rows[i];
    return r ? `${r.rank}:${figures.podium[k] ?? '-'}` : '0';
  }).join(',');
  const crowdKey = figures.crowd.map((c) => `${c.figure ?? '-'}${c.me ? '*' : ''}`).join(',');
  const stage = canWebGL() && !failed;
  const meInCrowd = figures.crowd.some((c) => c.me);

  // V26-20: the arena fills the screen below the page head (and above the phone tab bar).
  useLayoutEffect(() => {
    const el = hall.current;
    if (!el || !stage) return;
    const fit = () => {
      const tabbar = document.querySelector<HTMLElement>('.hv-tabbar');
      const bar = tabbar?.getBoundingClientRect();
      const bottom = bar && bar.top > window.innerHeight / 2 ? bar.height : 0;
      const topY = el.getBoundingClientRect().top + (el.closest('.hv-body')?.scrollTop ?? 0);
      el.style.height = `${Math.max(420, window.innerHeight - topY - bottom - 12)}px`;
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [stage]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let gone = false;
    const columns: (PodiumColumn | null)[] = columnsKey.split(',').map((c) => {
      const [rank, code] = c.split(':');
      return Number(rank)
        ? { rank: Number(rank), figure: drawableOf(code === '-' ? null : code) }
        : null;
    });
    const crowd = crowdKey
      ? crowdKey.split(',').map((c) => {
          const me = c.endsWith('*');
          const code = me ? c.slice(0, -1) : c;
          return { figure: drawableOf(code === '-' ? null : code), me };
        })
      : [];
    import('./podium-scene')
      .then((m) => {
        if (gone) return;
        handle.current = m.mountPodium(el, columns, crowd, {
          playing: playingRef.current,
          labels: () => ({ podium: labels.current, me: meTag.current }),
          onReady: () => {
            if (!gone) setReady(true);
          },
          onStall: () => {
            if (!gone) setStalled(true);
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
      setReady(false);
    };
  }, [columnsKey, crowdKey, stage]);

  useEffect(() => {
    playingRef.current = playing;
    handle.current?.setPlaying(playing);
  }, [playing]);

  const floating = stage && ready;
  const toggle = () => {
    const next = playing ? 'off' : 'on';
    writeMotion(next);
    setChoice(next);
    setStalled(false);
  };
  const drawn = [
    ...figures.podium.map((c) => c ?? '-'),
    ...figures.crowd.map((c) => c.figure ?? '-'),
  ].join(' ');

  return (
    <section className={`rk-stage${stage ? ' rk-stage--3d' : ''}${floating ? ' is-ready' : ''}`}>
      <div ref={hall} className="rk-hall">
        {stage && (
          <div
            ref={host}
            className="rk-scene"
            aria-hidden="true"
            data-figures={drawn}
            data-figure-count={figures.podium.length + figures.crowd.length}
          />
        )}
        <div className="rk-podium" aria-label="Top 3">
          {rows.map((r, i) => {
            const k = PODIUM_ORDER[i] ?? i;
            if (!r) return <div key={k} />;
            return (
              <Link
                key={r.id}
                ref={(el) => {
                  labels.current[i] = el;
                }}
                className={`rk-pod rk-pod--${k + 1}`}
                to={profileOf(r)}
              >
                <Avatar
                  name={r.name}
                  src={r.avatarUrl ?? undefined}
                  size={floating ? 'sm' : k === 0 ? 'lg' : 'md'}
                />
                <span className="rk-pod__name">
                  {r.name}
                  {r.me && ' (bạn)'}
                </span>
                <span className="rk-pod__pts num">{formatScore(r.score)} điểm</span>
                <RankBadge rank={r.rank} />
              </Link>
            );
          })}
          {floating && meInCrowd && (
            <span ref={meTag} className="rk-me-tag">
              Bạn
            </span>
          )}
        </div>
        {floating && (
          <div className="rk-arena-tools">
            <span className="rk-arena-hint small">Kéo để xem từ mọi phía</span>
            <Button variant="ghost" size="sm" onClick={toggle}>
              {playing ? 'Dừng hoạt ảnh' : 'Phát hoạt ảnh'}
            </Button>
          </div>
        )}
        {footer && <div className="rk-arena-foot">{footer}</div>}
      </div>
    </section>
  );
}
