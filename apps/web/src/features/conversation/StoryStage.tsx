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
import type { Anchors, StorySceneHandle } from './story-scene';
import { StoryPlan2D } from './story-plans';
import { STORY_TEXT } from './story-text';

const EDGE = 8;

/**
 * The scene area of S31 (022 REQ-15 – REQ-17, AC-21.1): the 3D room (lazy chunk) or its 2D picture, and over it the
 * floating names ("Bạn", "{vai} · {Hanzi} {pinyin}"), the "Nói chuyện" marker over the character to talk to — with an
 * arrow at the edge when that character is outside the view —, and the one speech bubble, kept inside the scene with
 * its tail towards the speaker. Positions follow the anchors of every frame (no React state per frame).
 */
export function StoryStage({
  topic,
  def,
  view,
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
  view: '3d' | '2d';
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
  onError: () => void;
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
        // a role not in the area the HV is in (2D lobby / room 816, a caller off the phone) shows no name (AC-15.9)
        if (!an) {
          n.style.visibility = 'hidden';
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
        n.style.visibility = shown ? 'visible' : 'hidden';
        if (who === 'you') {
          // kept above the stage's bottom edge when the HV stands at the front of the room (room 816)
          const y = Math.max(Math.min(an.y + 6, H - nh - 4), 4);
          n.style.transform = `translate(${x}px, ${y}px) translate(-50%, 0)`;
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
        q.n.style.transform = `translate(${q.x}px, ${q.top}px) translate(-50%, 0)`;
      }
      const { marker: m, speaker: sp } = live.current;
      const mk = markerEl.current;
      const ar = arrowEl.current;
      if (mk && ar) {
        const an = m ? a[m] : undefined;
        const nameEl = m ? names.current.get(m) : undefined;
        const nameH = nameEl ? sizeOf(nameEl).h : 0;
        if (an && an.on) {
          mk.hidden = false;
          // kept inside the stage when the character stands by the back wall (its bottom at least its height down)
          const mh = sizeOf(mk).h || 44;
          const y = Math.max(an.head - nameH - 10 - (lift.get(m ?? '') ?? 0), mh + EDGE);
          mk.style.transform = `translate(${an.x}px, ${y}px) translate(-50%, -100%)`;
          ar.hidden = true;
        } else if (an) {
          // the character is outside the view: an arrow at the edge towards it (AC-16.1)
          mk.hidden = true;
          ar.hidden = false;
          const cx = Math.min(Math.max(an.x, 56), W - 56);
          const cy = Math.min(Math.max((an.head + an.y) / 2, 40), H - 40);
          const angle = Math.atan2((an.head + an.y) / 2 - H / 2, an.x - W / 2);
          ar.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
          ar.style.setProperty('--arrow-angle', `${angle}rad`);
        } else {
          mk.hidden = true;
          ar.hidden = true;
        }
      }
      const b = bubbleEl.current;
      const tail = tailEl.current;
      if (b && tail) {
        const an = sp ? a[sp] : undefined;
        if (!an) {
          b.style.visibility = 'hidden';
          return;
        }
        b.style.visibility = 'visible';
        const spName = !sp || sp === 'you' ? undefined : names.current.get(sp);
        const nameH = spName ? sizeOf(spName).h + 6 : 0;
        const { w: bw, h: bh } = sizeOf(b);
        const left = Math.min(Math.max(an.x - bw / 2, EDGE), Math.max(EDGE, W - bw - EDGE));
        const top = Math.min(
          Math.max(an.head - nameH - 12 - bh - (lift.get(sp ?? '') ?? 0), EDGE),
          Math.max(EDGE, H - bh - EDGE),
        );
        b.style.transform = `translate(${left}px, ${top}px)`;
        // the tail points at the speaker, even when the bubble was moved inside the scene (AC-17.3)
        const tx = Math.min(Math.max(an.x - left, 18), bw - 18);
        tail.style.left = `${tx}px`;
        tail.dataset.side = an.head < top ? 'top' : 'bottom';
      }
    },
    [sizeOf],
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
    if (view !== '3d') return;
    const host = canvasHost.current;
    if (!host) return;
    let gone = false;
    let h: StorySceneHandle | null = null;
    void import('./story-scene')
      .then(({ mountStory }) => {
        if (gone) return;
        try {
          h = mountStory(host, {
            topic,
            figure,
            still,
            onFrame: layout,
            onTapFloor: (p) => cb.current.onTapFloor(p),
            onTapCharacter: (w) => cb.current.onTapCharacter(w),
            onError: () => cb.current.onError(),
            onLowFps: () => cb.current.onLowFps(),
          });
        } catch {
          cb.current.onError();
          return;
        }
        h.setState(roomRef.current);
        const { speaker: sp, marker: mk } = live.current;
        h.setFocus(sp && sp !== 'you' ? sp : mk, !!sp);
        handle.current = h;
        cb.current.onHandle(h);
      })
      .catch(() => cb.current.onError());
    return () => {
      gone = true;
      cb.current.onHandle(null);
      handle.current = null;
      h?.dispose();
    };
    // the figure / reduced-motion of the first mount; later changes go through the handle
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, layout]);

  // a new run or a resumed one: everyone to the places of the checkpoint (AC-14.3, AC-14.4)
  useEffect(() => {
    handle.current?.setState(roomRef.current);
  }, [epoch]);
  useEffect(() => {
    handle.current?.setStill(still);
  }, [still]);
  useEffect(() => {
    handle.current?.setFocus(speaker && speaker !== 'you' ? speaker : marker, !!speaker);
    // the 2D view has no frame loop: place marker and bubble again for the new ones
    if (lastAnchors.current) layout(lastAnchors.current);
  }, [speaker, marker, bubbleKey, layout]);

  return (
    <div ref={box} className="story-stage" role="region" aria-label={label} data-view={view}>
      {view === '3d' ? (
        <div ref={canvasHost} className="story-stage__canvas" />
      ) : (
        <StoryPlan2D
          topic={topic}
          room={room}
          figure={figure}
          onAnchors={layout}
          onTapCharacter={onTapCharacter}
        />
      )}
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
