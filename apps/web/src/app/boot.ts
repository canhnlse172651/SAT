import { yieldToMain } from '../lib/yield-to-main';

/** One start-up step: evaluates (imports) a part of the app and runs it. */
export type BootStep = () => void | Promise<void>;

/**
 * V26-99 round 2: runs the start-up steps one after another, giving the main thread back between two of them, so the
 * app's start is several short tasks instead of one long one (plan §1: long tasks ≤ 200 ms on a mid phone). A failing
 * step stops the start and rejects with its error.
 */
export async function bootInTasks(
  steps: readonly BootStep[],
  yieldFn: () => Promise<void> = yieldToMain,
): Promise<void> {
  for (const [i, step] of steps.entries()) {
    if (i > 0) await yieldFn();
    await step();
  }
}
