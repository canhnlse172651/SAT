import { DEFAULT_FIGURE, type DrawableFigure, myFigureSchema } from '@sat/shared';
import { useEffect, useRef, useState } from 'react';
import { apiRequest } from '../../lib/api-client';
import type { CheerHandle } from '../chibi/cheer-scene';
import { canWebGL } from '../chibi/webgl';

const MOTION_KEY = 'sat.cheer.motion';

/** The viewer's own play / pause choice for the cheering figure on this device (AC-18.2; a convenience). */
function readChoice(): 'on' | 'off' | null {
  try {
    const v = localStorage.getItem(MOTION_KEY);
    return v === 'on' || v === 'off' ? v : null;
  } catch {
    return null;
  }
}
function writeChoice(v: 'on' | 'off') {
  try {
    localStorage.setItem(MOTION_KEY, v);
  } catch {
    // private mode: the choice lasts for this visit only
  }
}

/**
 * The cheering chibi next to the S08 countdown (006 REQ-17, REQ-18, V26-27): the viewer's own figure (011), jumping. Its
 * slot (`width` × `height` px, upright like the figure) is there from the first paint on a device with 3D, so nothing on S08 moves when the figure
 * arrives (AC-17.3); the figure is fetched and drawn only after the attempt is on screen, and the exam never waits for it
 * (AC-18.4). The figure is a button that pauses / plays it (AC-18.1), remembered on this device apart from S09 (AC-18.2);
 * without a remembered choice it starts jumping, also under reduced motion (AC-18.3, V26-30); a device too slow for it
 * stops it without remembering that (AC-18.6). Any failure leaves the slot empty, silently (AC-18.5).
 */
export function CheerChibi({
  width,
  height,
  bleed = 0,
}: {
  width: number;
  height: number;
  /** How far (px) the figure may reach into the padding above and below without taking layout room. */
  bleed?: number;
}) {
  const [webgl] = useState(canWebGL);
  const host = useRef<HTMLSpanElement>(null);
  const handle = useRef<CheerHandle | null>(null);
  const [choice, setChoice] = useState(readChoice);
  const [stalled, setStalled] = useState(false);
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  // V26-30: it always starts jumping unless the student stopped it before on this device (even with reduced motion)
  const playing = !stalled && choice !== 'off';
  const playingRef = useRef(playing);

  useEffect(() => {
    const el = host.current;
    if (!webgl || !el) return;
    let gone = false;
    // after the attempt has painted (AC-18.4): the figure, then the 3D code
    const start = window.setTimeout(() => {
      void (async () => {
        try {
          const mine = myFigureSchema.parse(
            await apiRequest<unknown>('/me/figure', { handleUnauthorized: false }),
          );
          const figure: DrawableFigure = mine.figure ?? DEFAULT_FIGURE;
          const m = await import('../chibi/cheer-scene');
          if (gone) return;
          handle.current = m.mountCheer(el, figure, {
            playing: playingRef.current,
            onStall: () => {
              if (!gone) setStalled(true);
            },
          });
          setState('ready');
        } catch {
          if (!gone) setState('failed');
        }
      })();
    }, 0);
    return () => {
      gone = true;
      window.clearTimeout(start);
      handle.current?.dispose();
      handle.current = null;
    };
  }, [webgl]);

  useEffect(() => {
    playingRef.current = playing;
    handle.current?.setPlaying(playing);
  }, [playing]);

  if (!webgl) return null;
  const toggle = () => {
    const next = playing ? 'off' : 'on';
    writeChoice(next);
    setChoice(next);
    setStalled(false);
  };
  // The slot and the canvas host stay put in every state; only a ready figure gets the button over it (AC-18.5: nothing
  // to press otherwise).
  return (
    <span
      className="xm-cheer"
      style={{ width: `${width}px`, height: `${height}px`, marginBlock: `${-bleed}px` }}
    >
      <span ref={host} className="xm-cheer__stage" aria-hidden="true" />
      {state === 'ready' && (
        <button
          type="button"
          className="xm-cheer__btn"
          aria-label={playing ? 'Dừng hoạt ảnh nhân vật' : 'Phát hoạt ảnh nhân vật'}
          onClick={toggle}
        />
      )}
    </span>
  );
}
