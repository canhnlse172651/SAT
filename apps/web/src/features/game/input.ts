import type { Input } from './engine/engine';

/** Swipes shorter than this are taps (ignored). */
const SWIPE_PX = 24;

export interface InputSource {
  /** The actions since the last call (applied on the next frame). */
  take(): Input;
  dispose(): void;
}

/**
 * S23 controls (AC-4.3): swipe left / right / up / down on the stage, or ← → ↑ (Space) ↓ on the keyboard. Esc and P ask
 * for the pause panel (AC-6.1).
 */
export function createInput(stage: HTMLElement, onPause: () => void): InputSource {
  let pending: Input = {};
  const add = (k: keyof Input) => {
    pending = { ...pending, [k]: true };
  };

  const keys = (e: KeyboardEvent) => {
    if (e.repeat) return;
    switch (e.key) {
      case 'ArrowLeft':
        add('left');
        break;
      case 'ArrowRight':
        add('right');
        break;
      case 'ArrowUp':
      case ' ':
        add('jump');
        break;
      case 'ArrowDown':
        add('slide');
        break;
      case 'Escape':
      case 'p':
      case 'P':
        onPause();
        break;
      default:
        return;
    }
    e.preventDefault();
  };

  let start: { x: number; y: number } | null = null;
  const down = (e: PointerEvent) => {
    start = { x: e.clientX, y: e.clientY };
  };
  const up = (e: PointerEvent) => {
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    start = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_PX) return;
    if (Math.abs(dx) > Math.abs(dy)) add(dx < 0 ? 'left' : 'right');
    else add(dy < 0 ? 'jump' : 'slide');
  };
  const cancel = () => {
    start = null;
  };

  window.addEventListener('keydown', keys);
  stage.addEventListener('pointerdown', down);
  stage.addEventListener('pointerup', up);
  stage.addEventListener('pointercancel', cancel);
  return {
    take() {
      const out = pending;
      pending = {};
      return out;
    },
    dispose() {
      window.removeEventListener('keydown', keys);
      stage.removeEventListener('pointerdown', down);
      stage.removeEventListener('pointerup', up);
      stage.removeEventListener('pointercancel', cancel);
    },
  };
}
