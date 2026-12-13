import { type LearnRanking, type RankingTopRow, drawableOf, formatScore } from '@sat/shared';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { Avatar, Button } from '../../components';
import { usePrefersReducedMotion } from '../../lib/use-media-query';
import { canWebGL } from '../chibi/webgl';
import { type StageCast, cssStageHeight, stageHeight, writeStageHeight } from './podium-layout';
import type { PodiumColumn, PodiumHandle, StageAnchors } from './podium-scene';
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
 * The S09 stage (008 REQ-7, V26-12 … V26-24). With WebGL: every HV counted in N as their own chibi figure — the first three
 * rows on the podium with a label over each head (avatar, name, score, medal badge, link to the profile — AC-7.1, AC-7.4,
 * AC-7.6), everyone else around the podium with a small bubble over the head: name (+ "(bạn)" for the viewer) and Điểm
 * xếp hạng, not tappable, never covering anything (AC-7.10, AC-7.12, AC-7.22 – AC-7.27). Canvas and bubbles are
 * decorative (`aria-hidden`); `data-figures` lists the drawn figure codes for QA (podium, then crowd; "-" = default).
 * Animation follows the device's "reduce motion" setting until the viewer presses "Phát hoạt ảnh" / "Dừng hoạt ảnh"
 * (WCAG 2.2.2), and stops itself on a device too slow for it (AC-7.14). Without WebGL: the plain cards (AC-7.13).
 */
export function Podium({
  top,
  figures,
  profileOf,
}: {
  top: readonly RankingTopRow[];
  figures: LearnRanking['figures'];
  profileOf: (r: RankingTopRow) => string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const podium = useRef<HTMLDivElement>(null);
  const handle = useRef<PodiumHandle | null>(null);
  const reduce = usePrefersReducedMotion();
  const [choice, setChoice] = useState(readMotion);
  const [stalled, setStalled] = useState(false);
  const [failed, setFailed] = useState(false);
  const [anchors, setAnchors] = useState<StageAnchors | null>(null);
  const playing = !stalled && (choice ? choice === 'on' : !reduce);
  const playingRef = useRef(playing);

  const rows = PODIUM_ORDER.map((k) => top[k]);
  // AC-7.8: the saved figure (011) or the default; the podium codes are in `top` order (1st, 2nd, 3rd).
  const columnsKey = PODIUM_ORDER.map((k, i) => {
    const r = rows[i];
    return r ? `${r.rank}:${figures.podium[k] ?? '-'}` : '0';
  }).join(',');
  const crowdKey = figures.crowd.map((c) => c.figure ?? '-').join(',');
  const stage = canWebGL() && !failed;

  // Size the stage before the 3D code arrives (a phone stage follows its content), so nothing jumps when it does.
  useLayoutEffect(() => {
    const el = host.current;
    if (!el) return;
    const cast: StageCast = {
      columns: columnsKey.split(',').map((c) => {
        const rank = Number(c.split(':')[0]);
        return rank ? { rank } : null;
      }),
      crowd: crowdKey ? crowdKey.split(',').length : 0,
    };
    const want = stageHeight(cast, el.clientWidth, cssStageHeight(el));
    el.style.height = want === null ? '' : `${want}px`;
    writeStageHeight(el.clientHeight);
  }, [columnsKey, crowdKey, stage]);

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
      ? crowdKey.split(',').map((c) => ({ figure: drawableOf(c === '-' ? null : c) }))
      : [];
    import('./podium-scene')
      .then((m) => {
        if (gone) return;
        handle.current = m.mountPodium(el, columns, crowd, {
          playing: playingRef.current,
          onAnchors: (a) => {
            if (!gone) setAnchors(a);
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
      setAnchors(null);
    };
  }, [columnsKey, crowdKey, stage]);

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
    for (const el of box.querySelectorAll<HTMLElement>('[data-x]')) {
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
    setStalled(false);
  };
  const drawn = [
    ...figures.podium.map((c) => c ?? '-'),
    ...figures.crowd.map((c) => c.figure ?? '-'),
  ].join(' ');

  return (
    <section className={`rk-stage${stage ? ' rk-stage--3d' : ''}${floating ? ' is-ready' : ''}`}>
      <div className="rk-hall">
        {stage && (
          <div
            ref={host}
            className="rk-scene"
            aria-hidden="true"
            data-figures={drawn}
            data-figure-count={figures.podium.length + figures.crowd.length}
          />
        )}
        <div ref={podium} className="rk-podium" aria-label="Top 3">
          {rows.map((r, i) => {
            const k = PODIUM_ORDER[i] ?? i;
            if (!r) return <div key={k} />;
            const at = floating ? anchors.podium[i] : null;
            return (
              <Link
                key={r.id}
                className={`rk-pod rk-pod--${k + 1}`}
                to={profileOf(r)}
                data-x={at ? at.x : undefined}
                style={at ? { left: `${at.x}px`, top: `${at.y}px` } : undefined}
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
        </div>
        {floating && (
          <div className="rk-bubbles" aria-hidden="true">
            {figures.crowd.map((c, i) => {
              const at = anchors.crowd[i];
              if (!at) return null;
              return (
                <span
                  key={i}
                  className={`rk-bubble${c.me ? ' rk-bubble--me' : ''}`}
                  style={{
                    left: `${at.x}px`,
                    top: `${at.y}px`,
                    maxWidth: `${anchors.bubbleW}px`,
                    ['--tip' as string]: `${at.tip}px`,
                  }}
                >
                  <span className="rk-bubble__who">
                    <span className="rk-bubble__name">{c.name}</span>
                    {c.me && <span>{' (bạn)'}</span>}
                  </span>
                  <span className="rk-bubble__pts num">{formatScore(c.score)} điểm</span>
                </span>
              );
            })}
          </div>
        )}
      </div>
      {stage && (
        <div className="rk-stage__bar">
          <Button variant="ghost" size="sm" onClick={toggle}>
            {playing ? 'Dừng hoạt ảnh' : 'Phát hoạt ảnh'}
          </Button>
        </div>
      )}
    </section>
  );
}
