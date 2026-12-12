import { describe, expect, it } from 'vitest';
import { isChunkLoadError } from './chunk-error';

// 025 AC-5.6 / AC-7.3: a screen whose code cannot be downloaded is told apart from any other error.
describe('isChunkLoadError', () => {
  it('recognises the dynamic-import failures of Chrome, Firefox and Safari and Vite preload errors', () => {
    for (const message of [
      'Failed to fetch dynamically imported module: https://sat.vn/assets/RankPage-abc.js',
      'error loading dynamically imported module: https://sat.vn/assets/RankPage-abc.js',
      'Importing a module script failed.',
      'Unable to preload CSS for /assets/RankPage-abc.css',
    ]) {
      expect(isChunkLoadError(new TypeError(message))).toBe(true);
    }
    const named = new Error('x');
    named.name = 'ChunkLoadError';
    expect(isChunkLoadError(named)).toBe(true);
  });

  it('leaves other errors alone', () => {
    expect(isChunkLoadError(new Error('Cannot read properties of undefined'))).toBe(false);
    expect(isChunkLoadError('Failed to fetch dynamically imported module')).toBe(false);
    expect(isChunkLoadError(null)).toBe(false);
  });
});
