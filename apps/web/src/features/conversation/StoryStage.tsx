import {
  type ConvTopicId,
  type DrawableFigure,
  type RoomPoint,
  type RoomState,
  type StoryDef,
  storyRole,
} from '@sat/shared';
import { type ReactNode, useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { HanziText, Icon, PinyinText } from '../../components';
import { sharedImport } from '../../lib/load-with-retry';
import { createDomWriter } from '../chibi/scene-perf';
import type { Scene3DFailure } from '../village/Scene3DError';
import type { Anchors, StorySceneHandle } from './story-scene';
import { STORY_TEXT } from './story-text';

const EDGE = 8;
/**
 * Overlay positions in half pixels (V26-99 P2-1): the end of a camera glide moves the anchors by fractions of a pixel for
 * many frames — rounded, those frames write no style at all.
 */
const px = (v: number) => Math.round(v * 2) / 2;

/**
 * The scene area of S31 (022 REQ-15 – REQ-17): the 3D room (lazy chunk; `onError` when it cannot run), and over it the
 * floating names ("Bạn", "{vai} · {Hanzi} {pinyin}"), the "Nói chuyện" marker over the character to talk to — with an
 * arrow at the edge when that character is outside the view —, and the one speech bubble, kept inside the scene with
 * its tail towards the speaker. Positions follow the anchors (no React state per frame; a style is written only when it changes, V26-99).
 */
export function StoryStage({
  topic,
  def,
  figure,
  still,
  room,
  epoch,
  marker,
  speaker,
  bubbleKey,
  bubble,
  label,
  onTalk,
  onTapCharacter,
  onTapFloor,
  onHandle,
  onError,
  onLowFps,
  children,
}: {
  topic: ConvTopicId;
  def: StoryDef;
  figure: DrawableFigure;
  still: boolean;
  room: RoomState;
  epoch: number;
  marker: string | null;
  /** Who the bubble belongs to (null: no bubble). */
  speaker: string | null;
  bubbleKey: string | null;
  bubble: ReactNode;
  label: string;
  onTalk: () => void;
  onTapCharacter: (who: string) => void;
  onTapFloor: (p: RoomPoint) => void;
  onHandle: (h: StorySceneHandle | null) => void;
  /** Why the room cannot run (V26-99 P3: its chunk after retries, a throw while building, a context not restored). */
  onError: (reason: Scene3DFailure) => void;
  onLowFps: () => void;
  children?: ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const canvasHost = useRef<HTMLDivElement>(null);
  const names = useRef(new Map<string, HTMLElement>());
  // "Bạn" and every speaking role of the story get a floating name (AC-15.3)
  const named = ['you', ...Object.keys(def.roles)];
  const remoteRef = useRef<readonly string[]>([]);
  useLayoutEffect(() => {
    remoteRef.current = def.remote ?? [];
  });
  const markerEl = useRef<HTMLButtonElement>(null);
  const arrowEl = useRef<HTMLButtonElement>(null);
  const bubbleEl = useRef<HTMLDivElement>(null);
  const tailEl = useRef<HTMLSpanElement>(null);
  const handle = useRef<StorySceneHandle | null>(null);
  const live = useRef({ marker, speaker });
  const roomRef = useRef(room);
  const cb = useRef({ onTapCharacter, onTapFloor, onError, onLowFps, onHandle });
  const lastAnchors = useRef<Anchors | null>(null);
  // V26-99 P0-6: styles are written only when they change (a still room touches no DOM)
  const dom = useRef(createDomWriter()).current;
  // sizes of the stage, the names and the bubble, kept by a ResizeObserver: the per-frame layout only writes
  // transforms and never reads the DOM back (reading after writing forced a reflow every frame — owner 2026-11-27: lag)
  const sizes = useRef(new WeakMap<Element, { w: number; h: number }>());
  const sizeOf = useCallback((el: HTMLElement) => {
    let v = sizes.current.get(el);
    if (!v) {
      v = { w: el.offsetWidth, h: el.offsetHeight };
      if (v.w > 0) sizes.current.set(el, v);
    }
    return v;
  }, []);
  useLayoutEffect(() => {
    live.current = { marker, speaker };
    roomRef.current = room;
    cb.current = { onTapCharacter, onTapFloor, onError, onLowFps, onHandle };
  });

  /** Puts names, marker, arrow and bubble on the anchors of this frame. */
  const layout = useCallback(
    (a: Anchors) => {
      lastAnchors.current = a;
      const el = box.current;
      if (!el) return;
      const { w: W, h: H } = sizeOf(el);
      const placed: {
        who: string;
        n: HTMLElement;
        x: number;
        top: number;
        w: number;
        h: number;
      }[] = [];
      // how far a name was raised: the marker and the bubble above it go up as much
      const lift = new Map<string, number>();
      for (const [who, n] of names.current) {
        const an = a[who];
        if (!n) continue;
        // a role not in the area the HV is in (lobby / room 816, a caller off the phone) shows no name (AC-15.9)
        if (!an) {
          dom.style(n, 'visibility', 'hidden');
          continue;
        }
        // "Bạn" under the HV's feet (by the ring), the staff names over their heads (AC-15.3); kept inside the stage
        // now that the room fills it and a character may stand at its edge
        const { w: nw, h: nh } = sizeOf(n);
        const half = nw / 2;
        const x = half * 2 + 8 < W ? Math.min(Math.max(an.x, half + 4), W - half - 4) : an.x;
        // a role heard by phone shows its name only while it speaks or is the one to talk to
        const quiet =
          remoteRef.current.includes(who) &&
          who !== live.current.speaker &&
          who !== live.current.marker;
        const shown = an.on && !quiet;
        dom.style(n, 'visibility', shown ? 'visible' : 'hidden');
        if (who === 'you') {
          // kept above the stage's bottom edge when the HV stands at the front of the room (room 816)
          const y = Math.max(Math.min(an.y + 6, H - nh - 4), 4);
          dom.style(n, 'transform', `translate(${px(x)}px, ${px(y)}px) translate(-50%, 0)`);
        } else if (shown) placed.push({ who, n, x, top: an.head - 4 - nh, w: nw, h: nh });
      }
      // staff names that would overlap (airport counters side by side) are raised above each other (AC-15.3)
      placed.sort((p, q) => q.top - p.top);
      const done: typeof placed = [];
      for (const q of placed) {
        let top = q.top;
        for (let moved = true; moved;) {
          moved = false;
          for (const d of done) {
            const apart = Math.abs(d.x - q.x) >= (d.w + q.w) / 2 + 2;
            if (!apart && top < d.top + d.h + 2 && top + q.h > d.top - 2) {
              top = d.top - q.h - 2;
              moved = true;
            }
          }
        }
        const raised = Math.max(top, 4);
        if (raised < q.top) lift.set(q.who, q.top - raised);
        q.top = raised;
        done.push(q);
        dom.style(q.n, 'transform', `translate(${px(q.x)}px, ${px(q.top)}px) translate(-50%, 0)`);
      }
      const { marker: m, speaker: sp } = live.current;
      const mk = markerEl.current;
      const ar = arrowEl.current;
      if (ar) {
        const an = m ? a[m] : undefined;
        const nameEl = m ? names.current.get(m) : undefined;
        const nameH = nameEl ? sizeOf(nameEl).h : 0;
        if (an && an.on && mk) {
          dom.hidden(mk, false);
          // kept inside the stage when the character stands by the back wall (its bottom at least its height down)
          const mh = sizeOf(mk).h || 44;
          const y = Math.max(an.head - nameH - 10 - (lift.get(m ?? '') ?? 0), mh + EDGE);
          dom.style(mk, 'transform', `translate(${px(an.x)}px, ${px(y)}px) translate(-50%, -100%)`);
          dom.hidden(ar, true);
        } else if (an) {
          // the character is outside the view: an arrow at the edge towards it (AC-16.1)
          if (mk) dom.hidden(mk, true);
          dom.hidden(ar, false);
          const cx = Math.min(Math.max(an.x, 56), W - 56);
          const cy = Math.min(Math.max((an.head + an.y) / 2, 40), H - 40);
          const angle = Math.atan2((an.head + an.y) / 2 - H / 2, an.x - W / 2);
          dom.style(ar, 'transform', `translate(${px(cx)}px, ${px(cy)}px) translate(-50%, -50%)`);
          dom.style(ar, '--arrow-angle', `${angle.toFixed(2)}rad`);
        } else {
          if (mk) dom.hidden(mk, true);
          dom.hidden(ar, true);
        }
      }
      const b = bubbleEl.current;
      const tail = tailEl.current;
      if (b && tail) {
        const an = sp ? a[sp] : undefined;
        if (!an) {
          dom.style(b, 'visibility', 'hidden');
          return;
        }
        dom.style(b, 'visibility', 'visible');
        const spName = !sp || sp === 'you' ? undefined : names.current.get(sp);
        const nameH = spName ? sizeOf(spName).h + 6 : 0;
        const { w: bw, h: bh } = sizeOf(b);
        const left = Math.min(Math.max(an.x - bw / 2, EDGE), Math.max(EDGE, W - bw - EDGE));
        const top = Math.min(
          Math.max(an.head - nameH - 12 - bh - (lift.get(sp ?? '') ?? 0), EDGE),
          Math.max(EDGE, H - bh - EDGE),
        );
        dom.style(b, 'transform', `translate(${px(left)}px, ${px(top)}px)`);
        // the tail points at the speaker, even when the bubble was moved inside the scene (AC-17.3)
        const tx = Math.min(Math.max(an.x - left, 18), bw - 18);
        dom.style(tail, 'left', `${px(tx)}px`);
        dom.data(tail, 'side', an.head < top ? 'top' : 'bottom');
      }
    },
    [sizeOf, dom],
  );

  useEffect(() => {
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      for (const e of entries) {
        const t = e.target as HTMLElement;
        const bb = e.borderBoxSize?.[0];
        const v = bb
          ? { w: bb.inlineSize, h: bb.blockSize }
          : { w: t.offsetWidth, h: t.offsetHeight };
        if (v.w > 0) sizes.current.set(t, v);
        else sizes.current.delete(t);
      }
      if (lastAnchors.current) layout(lastAnchors.current);
    });
    const els = [box.current, bubbleEl.current, ...names.current.values()];
    for (const el of els) if (el) ro.observe(el);
    return () => ro.disconnect();
  }, [layout]);

  // the 3D room, lazily
  useEffect(() => {
    const host = canvasHost.current;
    if (!host) return;
    let gone = false;
    let h: StorySceneHandle | null = null;
    // V26-99 P2-1: the place is built in slices; leaving before it is ready stops the build
    const abort = new AbortController();
    void sharedImport('story-scene', () => import('./story-scene'))
      .then(async ({ mountStory, StoryBuildAborted }) => {
        if (gone) return;
        try {
          const built = await mountStory(host, {
            topic,
            figure,
            still,
            onFrame: layout,
            onTapFloor: (p) => cb.current.onTapFloor(p),
            onTapCharacter: (w) => cb.current.onTapCharacter(w),
            onError: () => cb.current.onError('contextLost'),
            onLowFps: () => cb.current.onLowFps(),
            signal: abort.signal,
          });
          h = built;
          if (gone) {
            built.dispose();
            h = null;
            return;
          }
          built.setState(roomRef.current);
          const { speaker: sp, marker: mk } = live.current;
          built.setFocus(sp && sp !== 'you' ? sp : mk, !!sp);
        } catch (err) {
          if (err instanceof StoryBuildAborted) return;
          console.error('S31: the 3D place could not be built', err);
          h?.dispose();
          h = null;
          if (!gone) cb.current.onError('init');
          return;
        }
        handle.current = h;
        cb.current.onHandle(h);
      })
      .catch(() => {
        // the chunk, after its retries (P3-2)
        if (!gone) cb.current.onError('chunk');
      });
    return () => {
      gone = true;
      abort.abort();
      cb.current.onHandle(null);
      handle.current = null;
      h?.dispose();
    };
    // the figure / reduced-motion of the first mount; later changes go through the handle
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layout]);

  // a new run or a resumed one: everyone to the places of the checkpoint (AC-14.3, AC-14.4)
  useEffect(() => {
    handle.current?.setState(roomRef.current);
  }, [epoch]);
  useEffect(() => {
    handle.current?.setStill(still);
  }, [still]);
  useEffect(() => {
    handle.current?.setFocus(speaker && speaker !== 'you' ? speaker : marker, !!speaker);
    // a still room draws no new frame: place marker and bubble again for the new ones
    if (lastAnchors.current) layout(lastAnchors.current);
  }, [speaker, marker, bubbleKey, layout]);

  return (
    <div ref={box} className="story-stage" role="region" aria-label={label}>
      <div ref={canvasHost} className="story-stage__canvas" />
      <div className="story-stage__overlay" aria-hidden="true">
        {named.map((who) => (
          <span
            key={who}
            ref={(el) => {
              if (el) names.current.set(who, el);
              else names.current.delete(who);
            }}
            className={`story-name story-name--${who}`}
          >
            {who === 'you' ? (
              STORY_TEXT.you
            ) : (
              <>
                {storyRole(def, who).name} ·{' '}
                <HanziText serif={false}>{storyRole(def, who).hanzi}</HanziText>{' '}
                <PinyinText>{storyRole(def, who).pinyin}</PinyinText>
              </>
            )}
          </span>
        ))}
        {/* only while a character is to be talked to: gone once the HV sets off (AC-16.2) */}
        {marker && (
          <button
            ref={markerEl}
            type="button"
            tabIndex={-1}
            className="story-marker"
            hidden
            onClick={onTalk}
          >
            <Icon name="chat" size={16} />
            {STORY_TEXT.talk}
          </button>
        )}
        <button
          ref={arrowEl}
          type="button"
          tabIndex={-1}
          className="story-arrow"
          hidden
          onClick={onTalk}
        >
          <span className="story-arrow__icon" />
          {marker ? storyRole(def, marker).name : ''}
        </button>
      </div>
      <div
        ref={bubbleEl}
        className="story-bubble"
        data-speaker={speaker ?? ''}
        data-key={bubbleKey ?? ''}
        hidden={!speaker}
      >
        {bubble}
        <span ref={tailEl} className="story-bubble__tail" aria-hidden="true" />
      </div>
      {children}
    </div>
  );
}
