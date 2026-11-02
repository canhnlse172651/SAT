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

  return {
    update(state, project) {
      const q = state.question;
      const ahead = q ? q.gateD - state.distance : -1;
      const show = !!q && ahead > 0 && ahead < SHOW_WITHIN_M;
      layer.style.display = show ? '' : 'none';
      if (!show || !q) return;
      const pinyin = q.q.type === 'hanziToPinyin';
      const w = host.clientWidth;
      LANES.forEach((lane, k) => {
        const el = labels[k];
        const option = q.q.options[k];
        if (!el || !option) return;
        const text = pinyin ? option.pinyin : option.hanzi;
        if (el.textContent !== text) el.textContent = text;
        el.lang = pinyin ? 'zh-Latn-pinyin' : 'zh-Hans';
        el.classList.toggle('gate-label--pinyin', pinyin);
        const at = project(lane, q.gateD);
        if (!at) return;
        const min = (w * k) / 3 + 4;
        const max = (w * (k + 1)) / 3 - 4;
        const x = Math.min(max, Math.max(min, at.x));
        el.style.transform = `translate(${Math.round(x)}px, ${Math.round(at.y)}px) translate(-50%, -100%)`;
        el.style.maxWidth = `${Math.floor(w / 3) - 8}px`;
      });
    },
    dispose() {
      layer.remove();
    },
  };
}
