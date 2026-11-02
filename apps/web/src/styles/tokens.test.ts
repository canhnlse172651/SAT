import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { CHIBI_COLORS, CHIBI_SKINS } from '@sat/shared';

const css = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'tokens.css'), 'utf8');

/** The value of `--name: value;` in tokens.css (first declaration), or undefined. */
const token = (name: string): string | undefined =>
  new RegExp(`${name}\\s*:\\s*([^;]+);`).exec(css)?.[1]?.trim().toLowerCase();

const SKIN_VALUES: Record<string, string> = {
  rosy: '#ffe4dc',
  light: '#ffe2cb',
  golden: '#f5d3a3',
  tan: '#d6a06b',
  brown: '#a9703f',
  dark: '#6e4528',
};

describe('011 chibi tokens', () => {
  it('[011:AC-16.5] the six skin tones are rosy, light, golden, tan, brown, dark', () => {
    expect(CHIBI_SKINS.map((s) => s.id)).toEqual([
      'rosy',
      'light',
      'golden',
      'tan',
      'brown',
      'dark',
    ]);
  });

  it('[011:AC-16.5] every CHIBI_SKINS id has a --skin-<id> token with the data-model value', () => {
    for (const { id } of CHIBI_SKINS) {
      expect(token(`--skin-${id}`), `--skin-${id}`).toBe(SKIN_VALUES[id]);
    }
  });

  it('[011:AC-16.5] --figure-skin is an alias of --skin-light', () => {
    expect(token('--figure-skin')).toBe('var(--skin-light)');
  });

  it('[011:AC-16.5] every CHIBI_COLORS id has a --chibi-<id> token (hex)', () => {
    for (const { id } of CHIBI_COLORS) {
      expect(token(`--chibi-${id}`), `--chibi-${id}`).toMatch(/^#[0-9a-f]{6}$/);
    }
  });
});
