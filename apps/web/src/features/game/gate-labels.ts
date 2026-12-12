import type { GameState } from './engine/engine';
import { LANES, type Lane } from './engine/track';

type Project = (lane: Lane, d: number) => { x: number; y: number } | null;

/** Labels further than this are not shown yet (the gate is still a speck). */
const SHOW_WITHIN_M = 70;

/**
 * The three answers of a question gate as HTML over the 3D stage (017 AC-5.1, NFR-6, NFR-7): anchored to the projected
 * gates every frame, each kept inside its lane third so they never overlap; Chữ Hán ≥ 28 px with `lang="zh-Hans"`,
 * pinyin ≥ 18 px with `lang="zh-Latn-pinyin"`. Imperative on purpose: it moves every frame without re-rendering React.
 */
export function mountGateLabels(host: HTMLElement): {
  update(state: GameState, project: Project): void;
  dispose(): void;
} {
  const layer = document.createElement('div');
  layer.className = 'gate-labels';
  layer.setAttribute('aria-hidden', 'true');
  const labels = LANES.map(() => {
    const el = document.createElement('span');
    el.className = 'gate-label';
    layer.appendChild(el);
    return el;
  });
  host.appendChild(layer);
  // V26-99 P0-6: the host's width (kept by a ResizeObserver) and the labels' widths (measured once per question and
  // width) — the per-frame update only writes transforms and never reads the layout back
  let hostW = host.clientWidth;
  let measured: { question: unknown; w: number; widths: number[] } | null = null;
  const ro =
    typeof ResizeObserver === 'undefined'
      ? null
      : new ResizeObserver(() => {
          hostW = host.clientWidth;
          measured = null;
        });
  ro?.observe(host);
  // a web font arriving mid-question changes the widths
  const remeasure = () => {
    measured = null;
  };
  document.fonts?.addEventListener?.('loadingdone', remeasure);
  const transforms = LANES.map(() => '');

  return {
    update(state, project) {
      const q = state.question;
      const ahead = q ? q.gateD - state.distance : -1;
      const show = !!q && ahead > 0 && ahead < SHOW_WITHIN_M;
      const display = show ? '' : 'none';
      if (layer.style.display !== display) layer.style.display = display;
      if (!show || !q) return;
      const pinyin = q.q.type === 'hanziToPinyin';
      const w = ro ? hostW : host.clientWidth;
      const fresh = !measured || measured.question !== q || measured.w !== w;
      // a new question / width: the texts first, then one read of the widths (one layout per question)
      if (fresh) {
        const maxWidth = `${Math.floor(w / 3) - 8}px`;
        LANES.forEach((_, k) => {
          const el = labels[k];
          const option = q.q.options[k];
          if (!el || !option) return;
          const text = pinyin ? option.pinyin : option.hanzi;
          if (el.textContent !== text) el.textContent = text;
          el.lang = pinyin ? 'zh-Latn-pinyin' : 'zh-Hans';
          el.classList.toggle('gate-label--pinyin', pinyin);
          if (el.style.maxWidth !== maxWidth) el.style.maxWidth = maxWidth;
        });
        const widths = labels.map((el) => el.offsetWidth);
        // a label not laid out yet (fonts, a hidden stage) is measured again next frame
        measured = { question: widths.every((x) => x > 0) ? q : null, w, widths };
      }
      const widths = measured?.widths ?? [];
      LANES.forEach((lane, k) => {
        const el = labels[k];
        if (!el || !q.q.options[k]) return;
        const at = project(lane, q.gateD);
        if (!at) return;
        // NFR-7: the whole label (not only its centre) stays inside its lane third, so the three never overlap
        const half = (widths[k] ?? 0) / 2;
        const min = (w * k) / 3 + 4 + half;
        const max = (w * (k + 1)) / 3 - 4 - half;
        const x = min > max ? (w * (k + 0.5)) / 3 : Math.min(max, Math.max(min, at.x));
        const tf = `translate(${Math.round(x)}px, ${Math.round(at.y)}px) translate(-50%, -100%)`;
        if (transforms[k] !== tf) {
          transforms[k] = tf;
          el.style.transform = tf;
        }
      });
    },
    dispose() {
      ro?.disconnect();
      document.fonts?.removeEventListener?.('loadingdone', remeasure);
      layer.remove();
    },
  };
}
