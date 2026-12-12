import { describe, expect, it, vi } from 'vitest';
import { afterPaint, createSlicer, releaseSharedLut } from './scene-perf';
import { Mesh, MeshStandardMaterial, Scene, Texture, type WebGLRenderer } from 'three';

describe('createSlicer (V26-99 round 2)', () => {
  it('runs steps back to back while the budget lasts, then waits for a painted frame', async () => {
    let t = 0;
    const spy = vi.spyOn(performance, 'now').mockImplementation(() => t);
    const slice = createSlicer({ budgetMs: 8, aborted: () => new Error('stop') });
    const order: string[] = [];
    t = 4;
    await slice().then(() => order.push('a')); // under budget: no frame wait
    t = 12;
    const waited = slice().then(() => order.push('b')); // budget spent: after the next frame (or the 50 ms fallback)
    await waited;
    expect(order).toEqual(['a', 'b']);
    spy.mockRestore();
  });

  it('throws the given error once the build is aborted', async () => {
    const ac = new AbortController();
    const slice = createSlicer({ signal: ac.signal, aborted: () => new Error('aborted') });
    ac.abort();
    await expect(slice()).rejects.toThrow('aborted');
  });

  it('afterPaint resolves even without animation frames', async () => {
    vi.useFakeTimers();
    const p = afterPaint();
    vi.advanceTimersByTime(60);
    await expect(p).resolves.toBeUndefined();
    vi.useRealTimers();
  });
});

describe('releaseSharedLut (V26-99 round 2)', () => {
  it("disposes the standard materials' shared LUT so no disposed renderer stays listening to it", () => {
    const lut = new Texture();
    const dispose = vi.fn();
    lut.addEventListener('dispose', dispose);
    const mat = new MeshStandardMaterial();
    const scene = new Scene();
    scene.add(new Mesh(undefined, mat));
    const renderer = {
      properties: {
        get: (m: unknown) => (m === mat ? { uniforms: { dfgLUT: { value: lut } } } : {}),
      },
    } as unknown as WebGLRenderer;
    releaseSharedLut(renderer, scene);
    expect(dispose).toHaveBeenCalledTimes(1);
  });
});
