import { describe, expect, it, vi } from 'vitest';
import { bootInTasks } from './boot';

/** V26-99 round 2: the start-up code runs as several tasks, not one long task (≤ 200 ms on a mid phone). */
describe('bootInTasks', () => {
  it('runs the steps in order and gives the main thread back between two steps', async () => {
    const log: string[] = [];
    const yieldFn = vi.fn(() => {
      log.push('yield');
      return Promise.resolve();
    });
    await bootInTasks(
      [
        () => {
          log.push('services');
        },
        async () => {
          await Promise.resolve();
          log.push('app');
        },
      ],
      yieldFn,
    );
    expect(log).toEqual(['services', 'yield', 'app']);
  });

  it('waits for an async step before the next one starts', async () => {
    const log: string[] = [];
    let release!: () => void;
    const gate = new Promise<void>((r) => (release = r));
    const done = bootInTasks(
      [
        async () => {
          await gate;
          log.push('first');
        },
        () => {
          log.push('second');
        },
      ],
      () => Promise.resolve(),
    );
    await Promise.resolve();
    expect(log).toEqual([]);
    release();
    await done;
    expect(log).toEqual(['first', 'second']);
  });

  it('stops at a failing step and rejects with its error', async () => {
    const next = vi.fn();
    await expect(
      bootInTasks(
        [
          () => {
            throw new Error('boom');
          },
          next,
        ],
        () => Promise.resolve(),
      ),
    ).rejects.toThrow('boom');
    expect(next).not.toHaveBeenCalled();
  });
});
