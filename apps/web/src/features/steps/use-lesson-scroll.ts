import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../../lib/use-media-query';

/** Gap kept above a step's title when it is brought to the top of the content area (AC-14.12). */
const OFFSET = 8;
/** How far below the top of the content area a section may start and still count as "at the top" (AC-14.13). */
const SPY_SLACK = 24;
/** Keys that scroll the page: pressing one is the HV scrolling by hand. */
const SCROLL_KEYS = new Set([
  'ArrowUp',
  'ArrowDown',
  'PageUp',
  'PageDown',
  'Home',
  'End',
  ' ',
  'Spacebar',
]);

/** The element that scrolls the page: the nearest scrolling ancestor (HV shell body, T21 phone frame) or the document. */
function scrollRootOf(el: HTMLElement | null): HTMLElement {
  for (let node = el?.parentElement ?? null; node; node = node.parentElement) {
    const { overflowY } = getComputedStyle(node);
    if (overflowY === 'auto' || overflowY === 'scroll') return node;
  }
  return (document.scrollingElement as HTMLElement | null) ?? document.documentElement;
}

const isDocument = (root: HTMLElement) =>
  root === document.scrollingElement || root === document.documentElement;
const rootTop = (root: HTMLElement) => (isDocument(root) ? 0 : root.getBoundingClientRect().top);
const viewHeight = (root: HTMLElement) =>
  isDocument(root) ? window.innerHeight : root.clientHeight;
const atBottom = (root: HTMLElement) => root.scrollTop + viewHeight(root) >= root.scrollHeight - 2;

export interface LessonScroll {
  /** Ref of the page element (the step sections are `[data-step="<id>"]` inside it). */
  pageRef: (el: HTMLElement | null) => void;
  /** The highlighted step (AC-14.13). */
  current: string | null;
  /** A TOC choice: smooth scroll (none with reduced motion), focus on the step title (AC-14.12, AC-14.15, NFR-7). */
  choose: (id: string) => void;
}

/**
 * Scrolling of the S03 lesson page (004 AC-14.12 – AC-14.15): opened at `initial` without animation and held there while
 * content above loads until the HV scrolls; scroll-spy for the highlighted step; a chosen step stays highlighted until the
 * HV scrolls by hand; on a layout change (≥ / < 1024 px, Web / Mobile) the step in view is brought back to the top, unless the page is at its very top.
 */
export function useLessonScroll(
  ids: readonly string[],
  initial: string | null,
  layoutKey: string,
  onCurrentChange?: (id: string) => void,
): LessonScroll {
  const [page, setPage] = useState<HTMLElement | null>(null);
  const [current, setCurrent] = useState<string | null>(() =>
    initial && ids.includes(initial) ? initial : (ids[0] ?? null),
  );
  /** Chosen (or opened-at) step: highlighted whatever the scroll position, until the HV scrolls. */
  const pinned = useRef<string | null>(initial);
  /** Step kept at the top while content above changes size, until the HV scrolls. */
  const anchor = useRef<string | null>(initial);
  /** A smooth scroll to this step is running: corrected once it settles. */
  const settling = useRef<string | null>(null);
  const settleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const opened = useRef(false);
  /** Last scroll position of the page's scrolling element: a layout change may swap that element (T21 phone frame). */
  const lastTop = useRef(0);
  const idsRef = useRef(ids);
  const currentRef = useRef(current);
  useLayoutEffect(() => {
    idsRef.current = ids;
    currentRef.current = current;
  });

  const sectionOf = useCallback(
    (id: string) =>
      Array.from(page?.querySelectorAll<HTMLElement>('[data-step]') ?? []).find(
        (s) => s.dataset['step'] === id,
      ) ?? null,
    [page],
  );
  const targetOf = useCallback(
    (root: HTMLElement, id: string) => {
      // The step's name at the top of the content area (AC-14.12, AC-14.14); its band, if any, just above.
      const section = sectionOf(id);
      const el = section?.querySelector<HTMLElement>('[data-step-title]') ?? section;
      if (!el) return null;
      const band = section?.querySelector<HTMLElement>('.sv-draft-band');
      const lift = band ? band.offsetHeight + 8 : 0;
      const top = el.getBoundingClientRect().top - rootTop(root) + root.scrollTop - OFFSET - lift;
      return Math.max(0, Math.min(top, root.scrollHeight - viewHeight(root)));
    },
    [sectionOf],
  );
  const jump = useCallback(
    (id: string, smooth: boolean) => {
      if (!page) return;
      const root = scrollRootOf(page);
      const top = targetOf(root, id);
      if (top === null) return;
      if (smooth && !prefersReducedMotion()) root.scrollTo({ top, behavior: 'smooth' });
      else root.scrollTop = top;
    },
    [page, targetOf],
  );

  // Scroll-spy (AC-14.13) and the HV's own scrolling (AC-14.12: a chosen item stays highlighted until then).
  useEffect(() => {
    if (!page) return;
    const root = scrollRootOf(page);
    const target: HTMLElement | Window = isDocument(root) ? window : root;
    let frame = 0;
    const spy = () => {
      frame = 0;
      const list = idsRef.current;
      if (pinned.current && list.includes(pinned.current)) {
        setCurrent(pinned.current);
        return;
      }
      if (!list.length) return;
      if (atBottom(root) && root.scrollTop > 0) {
        setCurrent(list[list.length - 1] ?? null);
        return;
      }
      const line = rootTop(root) + OFFSET + SPY_SLACK;
      let found = list[0] ?? null;
      // One query per frame (not one per step) and no reading past the first section below the line (NFR-1).
      const byId = new Map<string, HTMLElement>();
      page.querySelectorAll<HTMLElement>('[data-step]').forEach((el) => {
        const key = el.dataset['step'];
        if (key) byId.set(key, el);
      });
      for (const id of list) {
        const el = byId.get(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top > line) break;
        found = id;
      }
      setCurrent(found);
    };
    const onScroll = () => {
      lastTop.current = root.scrollTop;
      if (!frame) frame = requestAnimationFrame(spy);
      if (settling.current) {
        if (settleTimer.current) clearTimeout(settleTimer.current);
        settleTimer.current = setTimeout(() => {
          // Images above may have loaded during the animation: put the chosen step exactly at the top.
          const id = settling.current;
          settling.current = null;
          if (id && pinned.current === id) jump(id, false);
        }, 160);
      }
    };
    const byHand = () => {
      pinned.current = null;
      anchor.current = null;
      settling.current = null;
      if (!frame) frame = requestAnimationFrame(spy);
    };
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t?.closest('input, textarea, select, [contenteditable="true"], [role="dialog"]')) return;
      if (SCROLL_KEYS.has(e.key)) byHand();
    };
    const onPointer = (e: PointerEvent) => {
      // Dragging the scroll bar of the scrolling element itself.
      if (e.target === root) byHand();
    };
    target.addEventListener('scroll', onScroll, { passive: true });
    root.addEventListener('wheel', byHand, { passive: true });
    root.addEventListener('touchmove', byHand, { passive: true });
    root.addEventListener('pointerdown', onPointer);
    window.addEventListener('keydown', onKey);
    spy();
    return () => {
      if (frame) cancelAnimationFrame(frame);
      if (settleTimer.current) clearTimeout(settleTimer.current);
      target.removeEventListener('scroll', onScroll);
      root.removeEventListener('wheel', byHand);
      root.removeEventListener('touchmove', byHand);
      root.removeEventListener('pointerdown', onPointer);
      window.removeEventListener('keydown', onKey);
    };
  }, [page, layoutKey, sectionOf, jump]);

  // Opened at a step (AC-14.14): at the top at once, no animation; from the top otherwise.
  useLayoutEffect(() => {
    if (!page || opened.current || !ids.length) return;
    opened.current = true;
    const root = scrollRootOf(page);
    if (initial && ids.includes(initial)) jump(initial, false);
    else {
      pinned.current = null;
      anchor.current = null;
      root.scrollTop = 0;
    }
  }, [page, ids, initial, jump]);

  // Layout change (AC-14.10 / AC-14.11 edge case, 002 AC-16.9): the step in view goes back to the top and is held there.
  const lastLayout = useRef(layoutKey);
  useLayoutEffect(() => {
    if (lastLayout.current === layoutKey) return;
    lastLayout.current = layoutKey;
    const id = currentRef.current;
    if (!id) return;
    // At the very top of the page nothing is "in view" yet: stay there (name of the Bài and step 1 visible).
    if (lastTop.current <= 0 && pinned.current === null) return;
    anchor.current = id;
    pinned.current = id;
    jump(id, false);
  }, [layoutKey, jump]);

  // Keep the anchored step at the top while images, documents and players above it load (AC-14.14).
  useEffect(() => {
    if (!page || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      if (anchor.current) jump(anchor.current, false);
    });
    ro.observe(page);
    return () => ro.disconnect();
  }, [page, jump]);

  useEffect(() => {
    if (!current || !onCurrentChange) return;
    const t = setTimeout(() => onCurrentChange(current), 250);
    return () => clearTimeout(t);
  }, [current, onCurrentChange]);

  const choose = useCallback(
    (id: string) => {
      pinned.current = id;
      anchor.current = null;
      settling.current = id;
      setCurrent(id);
      jump(id, true);
      // NFR-7: keyboard focus on the step title, without a second scroll.
      sectionOf(id)
        ?.querySelector<HTMLElement>('[data-step-title]')
        ?.focus({ preventScroll: true });
    },
    [jump, sectionOf],
  );

  return { pageRef: setPage, current, choose };
}
