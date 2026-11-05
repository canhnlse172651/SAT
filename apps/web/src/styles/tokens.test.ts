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

describe('018 studio tokens (V26-36: S25 in the colours of the reference image)', () => {
  const STUDIO = [
    'night',
    'blue',
    'glow',
    'crowd',
    'beam',
    'cyan',
    'lamp',
    'ring',
    'panel',
    'panel-2',
    'ink',
    'ink-2',
    'chosen',
    'right',
    'wrong',
  ];

  it('[018:AC-6.1] every --studio-* token is a hex colour', () => {
    for (const id of STUDIO) {
      expect(token(`--studio-${id}`), `--studio-${id}`).toMatch(/^#[0-9a-f]{6}$/);
    }
  });

  it('[018:NFR-7] text on the studio panel, the chosen, right and wrong answers meets 4.5 : 1', () => {
    const ink = token('--studio-ink') ?? '';
    for (const bg of ['panel', 'panel-2', 'chosen', 'right', 'wrong']) {
      expect(contrast(ink, token(`--studio-${bg}`) ?? ''), bg).toBeGreaterThanOrEqual(4.5);
    }
    expect(
      contrast(token('--studio-ink-2') ?? '', token('--studio-panel') ?? ''),
    ).toBeGreaterThanOrEqual(4.5);
  });

  it('[018:NFR-7] the cyan answer edges stand out from the panel by 3 : 1', () => {
    expect(
      contrast(token('--studio-cyan') ?? '', token('--studio-panel') ?? ''),
    ).toBeGreaterThanOrEqual(3);
  });
});

describe('019 city tokens (V26-45: the S26 town in street style)', () => {
  const CITY = [
    'sky',
    'grass',
    'grass-2',
    'hedge',
    'cobble',
    'cobble-2',
    'paving',
    'kerb',
    'crossing',
    'wall-1',
    'wall-2',
    'wall-3',
    'wall-4',
    'wall-5',
    'roof-1',
    'roof-2',
    'roof-3',
    'roof-4',
    'roof-purple',
    'trim',
    'frame',
    'glass',
    'door',
    'wood',
    'post',
    'lamp',
    'water',
    'water-2',
    'stone',
    'leaf',
    'leaf-2',
    'trunk',
    'flower-1',
    'flower-2',
    'flower-3',
    'flower-4',
    'ring',
    'marker',
    'glow',
  ];

  it('[019:AC-4.1] every --city-* token is a hex colour', () => {
    for (const id of CITY) {
      expect(token(`--city-${id}`), `--city-${id}`).toMatch(/^#[0-9a-f]{6}$/);
    }
  });

  it('[019:AC-4.1] V26-47 adds the park trees, house materials and the Khu trò chơi tiles', () => {
    const NEW: Record<string, string> = {
      blossom: '#f6b6cc',
      'blossom-2': '#ec8fb1',
      pine: '#2f7a52',
      brick: '#b65a42',
      timber: '#5a3a28',
      court: '#f0d6a2',
      'roof-5': '#6b7180',
      'wall-6': '#d3e4e2',
      'wall-7': '#ecc9d6',
    };
    for (const [id, value] of Object.entries(NEW)) expect(token(`--city-${id}`), id).toBe(value);
    // the cherry blossoms and the conifers stand out from the lawn (two kinds of tree tell apart)
    expect(
      contrast(token('--city-pine') ?? '', token('--city-grass') ?? ''),
    ).toBeGreaterThanOrEqual(2);
  });

  it('[019:AC-4.1] the village palette of V26-44 is gone', () => {
    expect(css).not.toMatch(/--village-/);
  });

  it('[019:AC-12.1] the own ring and the target marker stand out from the paving (3 : 1)', () => {
    expect(
      contrast(token('--city-ring') ?? '', token('--city-cobble-2') ?? ''),
    ).toBeGreaterThanOrEqual(3);
    expect(
      contrast(token('--city-marker') ?? '', token('--city-cobble') ?? ''),
    ).toBeGreaterThanOrEqual(3);
  });

  it('[019:NFR-4] the floating names (--text on --surface) meet 4.5 : 1', () => {
    expect(contrast(token('--text') ?? '', token('--surface') ?? '')).toBeGreaterThanOrEqual(4.5);
  });
});
