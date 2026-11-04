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

/** WCAG relative luminance contrast of two #rrggbb colours. */
function contrast(a: string, b: string): number {
  const lum = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (bl ?? 0);
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return ((hi ?? 0) + 0.05) / ((lo ?? 0) + 0.05);
}

describe('018 studio tokens (V26-36, V26-40: only the studio on top is in the colours of the reference image)', () => {
  const STUDIO = ['night', 'blue', 'glow', 'crowd', 'beam', 'cyan', 'lamp', 'ring', 'panel', 'ink'];

  it('[018:AC-6.1] every --studio-* token of the studio is a hex colour', () => {
    for (const id of STUDIO) {
      expect(token(`--studio-${id}`), `--studio-${id}`).toMatch(/^#[0-9a-f]{6}$/);
    }
  });

  it('[018:AC-6.1] the question panel uses the web tokens: no studio colour exists for it', () => {
    for (const id of ['panel-2', 'ink-2', 'chosen', 'right', 'wrong']) {
      expect(token(`--studio-${id}`), `--studio-${id}`).toBeUndefined();
    }
  });

  it('[018:NFR-7] the studio note (white) on the night wall and the bubble text on white meet 4.5 : 1', () => {
    const ink = token('--studio-ink') ?? '';
    expect(contrast(ink, token('--studio-night') ?? '')).toBeGreaterThanOrEqual(4.5);
    expect(contrast(token('--ink') ?? '', ink)).toBeGreaterThanOrEqual(4.5);
  });
});
