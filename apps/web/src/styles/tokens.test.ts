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
  it('[011:AC-16.22] the six skin tones are rosy, light, golden, tan, brown, dark', () => {
    expect(CHIBI_SKINS.map((s) => s.id)).toEqual([
      'rosy',
      'light',
      'golden',
      'tan',
      'brown',
      'dark',
    ]);
  });

  it('[011:AC-16.22] every CHIBI_SKINS id has a --skin-<id> token with the data-model value', () => {
    for (const { id } of CHIBI_SKINS) {
      expect(token(`--skin-${id}`), `--skin-${id}`).toBe(SKIN_VALUES[id]);
    }
  });

  it('[011:AC-16.22] --figure-skin is an alias of --skin-light', () => {
    expect(token('--figure-skin')).toBe('var(--skin-light)');
  });

  it('[011:AC-16.22] every CHIBI_COLORS id has a --chibi-<id> token (hex)', () => {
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

  it('[019:AC-19.1] V26-107: three hill ridges, the farther the paler, the nearest still darker than the meadow', () => {
    const lum = (hex: string) => contrast(hex, '#000000');
    const [near, mid, far] = ['hill-1', 'hill-2', 'hill-3'].map(
      (id) => token(`--city-${id}`) ?? '',
    );
    for (const v of [near, mid, far]) expect(v).toMatch(/^#[0-9a-f]{6}$/);
    expect(lum(near ?? '')).toBeLessThan(lum(mid ?? ''));
    expect(lum(mid ?? '')).toBeLessThan(lum(far ?? ''));
    expect(lum(near ?? '')).toBeLessThan(lum(token('--city-grass') ?? ''));
    // the far mountains still stand out from the forest floor they rise from (hazy, not white: the light brightens them)
    expect(contrast(far ?? '', token('--city-pine') ?? '')).toBeGreaterThanOrEqual(2);
  });

  it('[019:AC-19.1] V26-107 rework: rocky faces darker than the middle ridge, snow on the highest peaks the lightest', () => {
    const lum = (hex: string) => contrast(hex, '#000000');
    const rock = token('--city-rock') ?? '';
    const snow = token('--city-snow') ?? '';
    expect(rock).toMatch(/^#[0-9a-f]{6}$/);
    expect(snow).toMatch(/^#[0-9a-f]{6}$/);
    expect(lum(rock)).toBeLessThan(lum(token('--city-hill-2') ?? ''));
    expect(lum(snow)).toBeGreaterThan(lum(token('--city-hill-3') ?? ''));
    // the cliffs read against the snow and the green slopes
    expect(contrast(snow, rock)).toBeGreaterThanOrEqual(3);
    expect(contrast(rock, token('--city-hill-1') ?? '')).toBeGreaterThanOrEqual(1.2);
  });

  it('[019:AC-19.4] V26-111: the village trails are brown earth (not the pale paving of the town), a darker edge round them', () => {
    const lum = (hex: string) => contrast(hex, '#000000');
    const rgbOf = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    const earth = token('--city-earth') ?? '';
    const edge = token('--city-earth-2') ?? '';
    for (const v of [earth, edge]) {
      expect(v).toMatch(/^#[0-9a-f]{6}$/);
      // a warm brown: red over green over blue, clearly so
      const [r = 0, g = 0, b = 0] = rgbOf(v);
      expect(r).toBeGreaterThan(g);
      expect(g).toBeGreaterThan(b);
      expect(r - b).toBeGreaterThanOrEqual(50);
    }
    expect(lum(earth)).toBeLessThan(lum(token('--city-court') ?? ''));
    expect(lum(earth)).toBeLessThan(lum(token('--city-paving') ?? ''));
    expect(lum(edge)).toBeLessThan(lum(earth));
    expect(lum(edge)).toBeGreaterThan(lum(token('--city-timber') ?? ''));
    // the trail still reads on the grass
    expect(contrast(earth, token('--city-grass') ?? '')).toBeGreaterThanOrEqual(1.15);
  });

  it('[019:AC-19.2] V26-111: the farm lake is turquoise — deep in the middle, lighter towards the shore — with white foam', () => {
    const lum = (hex: string) => contrast(hex, '#000000');
    const rgbOf = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    const [deep, mid, shallow] = ['lake-deep', 'lake', 'lake-shallow'].map(
      (id) => token(`--city-${id}`) ?? '',
    );
    for (const v of [deep, mid, shallow]) {
      expect(v).toMatch(/^#[0-9a-f]{6}$/);
      // turquoise: green and blue both well over red
      const [r = 0, g = 0, b = 0] = rgbOf(v ?? '');
      expect(g - r).toBeGreaterThanOrEqual(50);
      expect(b - r).toBeGreaterThanOrEqual(50);
    }
    expect(lum(deep ?? '')).toBeLessThan(lum(mid ?? ''));
    expect(lum(mid ?? '')).toBeLessThan(lum(shallow ?? ''));
    const foam = token('--city-foam') ?? '';
    expect(foam).toMatch(/^#[0-9a-f]{6}$/);
    expect(lum(foam)).toBeGreaterThan(lum(shallow ?? ''));
    expect(contrast(foam, mid ?? '')).toBeGreaterThanOrEqual(2);
    // the deep water reads against the meadow round it
    expect(contrast(deep ?? '', token('--city-grass') ?? '')).toBeGreaterThanOrEqual(2);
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

describe('020 glass chat panels (V26-48: transparent "water bubble" panels over the city)', () => {
  /** `rgb(r g b / a)` → [r, g, b, a]. */
  const rgba = (name: string): [number, number, number, number] => {
    const m = /^rgb\(\s*(\d+)\s+(\d+)\s+(\d+)\s*\/\s*([\d.]+)\s*\)$/.exec(token(name) ?? '');
    expect(m, `${name} is rgb(r g b / a)`).not.toBeNull();
    return [Number(m?.[1]), Number(m?.[2]), Number(m?.[3]), Number(m?.[4])];
  };
  const hex = (r: number, g: number, b: number) =>
    `#${[r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
  /** The colour seen when `top` (with its alpha) lies over the opaque `under` colour. */
  const over = ([r, g, b, a]: [number, number, number, number], under: string) => {
    const u = [1, 3, 5].map((i) => parseInt(under.slice(i, i + 2), 16));
    return hex(
      r * a + (u[0] ?? 0) * (1 - a),
      g * a + (u[1] ?? 0) * (1 - a),
      b * a + (u[2] ?? 0) * (1 - a),
    );
  };
  // what can lie behind a panel: the darkest and lightest things of the city, a black chibi detail, the sky
  const behind = [
    '#000000',
    '#ffffff',
    token('--city-pine') ?? '',
    token('--city-post') ?? '',
    token('--city-sky') ?? '',
  ];

  it('[020:AC-12.1] the panel tint is 20 – 50 % opaque, 50 – 70 % where the browser cannot blur; rounded ≥ 16 px', () => {
    const tint = rgba('--glass-panel')[3];
    expect(tint).toBeGreaterThanOrEqual(0.2);
    expect(tint).toBeLessThanOrEqual(0.5);
    const noBlur = rgba('--glass-panel-noblur')[3];
    expect(noBlur).toBeGreaterThanOrEqual(0.5);
    expect(noBlur).toBeLessThanOrEqual(0.7);
    expect(parseFloat(token('--glass-radius') ?? '0')).toBeGreaterThanOrEqual(16);
    expect(token('--glass-blur')).toMatch(/^\d+px$/);
    expect(rgba('--glass-rim')[3]).toBeGreaterThan(0);
  });

  /** Opacity of two translucent layers over each other. */
  const combined = (...alphas: number[]) => 1 - alphas.reduce((rest, a) => rest * (1 - a), 1);
  const solid = (r: number, g: number, b: number): [number, number, number, number] => [r, g, b, 1];
  const opaque = (c: string) =>
    solid(...([1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) as [number, number, number]));
  // the text colours used on glass (V26-49: no --text-2 / red text on a drop)
  const texts = ['--text', '--primary-text'];

  it('[020:AC-12.5][020:AC-12.2] a water drop inside a panel: panel + drop ≤ 70 % opaque; text ≥ 4.5 : 1, icons ≥ 3 : 1 over black, white and the city', () => {
    // with blur, and the more opaque panel of a browser that cannot blur (its drops are lighter)
    for (const [p, d] of [
      ['--glass-panel', '--glass-drop'],
      ['--glass-panel-noblur', '--glass-drop-noblur'],
    ] as const) {
      const panel = rgba(p);
      const drop = rgba(d);
      expect(combined(panel[3], drop[3]), `${p} + ${d}`).toBeLessThanOrEqual(0.7);
      for (const under of behind) {
        const seen = over(drop, over(panel, under));
        for (const t of texts)
          expect(
            contrast(token(t) ?? '', seen),
            `${t} on ${d} over ${under}`,
          ).toBeGreaterThanOrEqual(4.5);
        const around = over(panel, under);
        expect(
          Math.max(contrast(token('--glass-edge') ?? '', around), contrast(seen, around)),
          `${d} boundary over ${under}`,
        ).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it('[020:AC-12.5][019:AC-16.1][019:AC-16.2] a water drop straight on the map (round buttons, menu, speech bubbles) ≤ 70 % opaque; text ≥ 4.5 : 1 whatever is behind', () => {
    const float = rgba('--glass-float');
    expect(float[3]).toBeLessThanOrEqual(0.7);
    for (const under of behind) {
      const seen = over(float, under);
      for (const t of texts)
        expect(
          contrast(token(t) ?? '', seen),
          `${t} on a float over ${under}`,
        ).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('[020:AC-12.2][019:AC-16.2] an input or a button stands out ≥ 3 : 1 from what is behind it — by its edge or by its fill', () => {
    const edge = token('--glass-edge') ?? '';
    const panel = rgba('--glass-panel');
    const drop = rgba('--glass-drop');
    const float = rgba('--glass-float');
    for (const under of behind) {
      // inside a panel: what is behind the field / button is the panel over the map
      const around = over(panel, under);
      const inPanel = Math.max(contrast(edge, around), contrast(over(drop, around), around));
      expect(inPanel, `drop boundary over ${under}`).toBeGreaterThanOrEqual(3);
      // on the map: the map itself
      const onMap = Math.max(contrast(edge, under), contrast(over(float, under), under));
      expect(onMap, `float boundary over ${under}`).toBeGreaterThanOrEqual(3);
    }
    expect(opaque(edge)[3]).toBe(1);
  });

  it('[020:AC-12.5][019:AC-16.1] the sheen of a panel and of a drop on it, or of a float, keeps every point ≤ 70 % opaque', () => {
    const sheen = rgba('--glass-sheen')[3];
    expect(sheen).toBeGreaterThan(0);
    for (const [p, d] of [
      ['--glass-panel', '--glass-drop'],
      ['--glass-panel-noblur', '--glass-drop-noblur'],
    ] as const)
      expect(
        combined(rgba(p)[3], sheen, rgba(d)[3], sheen),
        `${p} + ${d} + 2 sheens`,
      ).toBeLessThanOrEqual(0.7);
    expect(combined(rgba('--glass-float')[3], sheen)).toBeLessThanOrEqual(0.7);
  });

  it('[019:AC-16.5] the "Chỉ đường" menu edge is a light grey line: 1.1 – 2 : 1 against white, never darker than the menu over black', () => {
    const line = rgba('--glass-line');
    const float = rgba('--glass-float');
    const sheen = rgba('--glass-sheen');
    // grey: no hue of its own
    expect(
      Math.max(line[0], line[1], line[2]) - Math.min(line[0], line[1], line[2]),
    ).toBeLessThanOrEqual(24);
    // the menu's fill (a float, with or without its sheen) lies under the border, the test backdrop under the fill
    for (const fill of [
      (u: string) => over(float, u),
      (u: string) => over(sheen, over(float, u)),
    ]) {
      const onWhite = contrast(over(line, fill('#ffffff')), '#ffffff');
      expect(onWhite, 'edge against white').toBeGreaterThanOrEqual(1.1);
      expect(onWhite, 'edge against white').toBeLessThanOrEqual(2);
      // over black: the edge is at least as light as the menu right inside it (contrast with black grows with lightness)
      const inside = fill('#000000');
      expect(
        contrast(over(line, inside), '#000000'),
        'edge over black vs the menu inside',
      ).toBeGreaterThanOrEqual(contrast(inside, '#000000'));
    }
  });

  it("[020:AC-12.2] the chat's thin scrollbar thumb stands out ≥ 3 : 1 from the panel behind it — by its dark core or its white ring", () => {
    const thumb = rgba('--glass-thumb');
    const hover = rgba('--glass-thumb-hover');
    const ring = token('--glass-thumb-ring') ?? '';
    expect(hover[3]).toBeGreaterThan(thumb[3]);
    // a blurring panel, the panel of a browser that cannot blur, and the solid mode
    for (const p of ['--glass-panel', '--glass-panel-noblur', '--glass-solid'])
      for (const under of behind) {
        const around = over(rgba(p), under);
        for (const t of [thumb, hover])
          expect(
            Math.max(contrast(over(t, around), around), contrast(ring, around)),
            `thumb (${t[3]}) on ${p} over ${under}`,
          ).toBeGreaterThanOrEqual(3);
      }
  });

  it('[020:AC-12.3][019:AC-16.3] the solid mode (reduced transparency, more contrast, forced colours) is ≥ 95 % opaque', () => {
    expect(rgba('--glass-solid')[3]).toBeGreaterThanOrEqual(0.95);
  });
});

describe('020 dark chat panel (V26-51: the owner picture — dark smoky panel, tabs, grey and green bubbles)', () => {
  const parse = (name: string): [number, number, number, number] => {
    const v = token(name) ?? '';
    if (v.startsWith('#')) {
      const [r, g, b] = [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16));
      return [r ?? 0, g ?? 0, b ?? 0, 1];
    }
    const m = /^rgb\(\s*(\d+)\s+(\d+)\s+(\d+)\s*\/\s*([\d.]+)\s*\)$/.exec(v);
    expect(m, `${name} is #rrggbb or rgb(r g b / a)`).not.toBeNull();
    return [Number(m?.[1]), Number(m?.[2]), Number(m?.[3]), Number(m?.[4])];
  };
  const hex = (r: number, g: number, b: number) =>
    `#${[r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
  const over = ([r, g, b, a]: [number, number, number, number], under: string) => {
    const u = [1, 3, 5].map((i) => parseInt(under.slice(i, i + 2), 16));
    return hex(
      r * a + (u[0] ?? 0) * (1 - a),
      g * a + (u[1] ?? 0) * (1 - a),
      b * a + (u[2] ?? 0) * (1 - a),
    );
  };
  const solidHex = (name: string) => {
    const [r, g, b] = parse(name);
    return hex(r, g, b);
  };
  // the worst cases behind the panel: black, white, and the darkest / lightest things of the city
  const behind = [
    '#000000',
    '#ffffff',
    token('--city-pine') ?? '',
    token('--city-post') ?? '',
    token('--city-sky') ?? '',
  ];

  it('[020:AC-12.1][020:AC-12.3][020:AC-12.6] the panel is a dark tint 65 – 75 % opaque with a light 2 – 6 px blur (V26-52), ≥ 95 % when solid (2D, accessibility settings)', () => {
    const panel = parse('--chat-panel');
    expect(panel[3]).toBeGreaterThanOrEqual(0.65);
    expect(panel[3]).toBeLessThanOrEqual(0.75);
    const blur = /^(\d+(?:\.\d+)?)px$/.exec(token('--chat-blur') ?? '');
    expect(blur, '--chat-blur is a px length').not.toBeNull();
    expect(Number(blur?.[1])).toBeGreaterThanOrEqual(2);
    expect(Number(blur?.[1])).toBeLessThanOrEqual(6);
    // the "Tùy chọn" menu takes the panel's own surface (V26-52)
    expect(token('--chat-menu')).toBeUndefined();
    expect(contrast(hex(panel[0], panel[1], panel[2]), '#000000')).toBeLessThan(1.5);
    expect(parse('--chat-panel-solid')[3]).toBeGreaterThanOrEqual(0.95);
  });

  it('[020:AC-12.2][020:AC-13.1][020:AC-13.4][020:AC-13.5][020:AC-13.7] text ≥ 4.5 : 1 and edges ≥ 3 : 1 on the panel over any backdrop', () => {
    const ink = token('--chat-ink') ?? '';
    const ink2 = token('--chat-ink-2') ?? '';
    for (const p of ['--chat-panel', '--chat-panel-solid'])
      for (const under of behind) {
        const surface = over(parse(p), under);
        const where = `${p} over ${under}`;
        // names, times, the note line, the counter straight on the panel
        for (const t of [ink, ink2])
          expect(contrast(t, surface), `${t} on ${where}`).toBeGreaterThanOrEqual(4.5);
        // the tab bar / input fill: unselected tabs, the typed text and the placeholder
        const bar = over(parse('--chat-bar'), surface);
        for (const t of [ink, ink2])
          expect(contrast(t, bar), `${t} on the bar, ${where}`).toBeGreaterThanOrEqual(4.5);
        // the selected tab, a darker pill on the bar
        expect(
          contrast(ink, over(parse('--chat-tab-on'), bar)),
          `selected tab, ${where}`,
        ).toBeGreaterThanOrEqual(4.5);
        // others' bubbles: white text on grey
        expect(
          contrast(ink, over(parse('--chat-bubble'), surface)),
          `bubble, ${where}`,
        ).toBeGreaterThanOrEqual(4.5);
        // the "Tùy chọn" menu: the panel's surface again, over the panel
        expect(contrast(ink, over(parse(p), surface)), `menu, ${where}`).toBeGreaterThanOrEqual(
          4.5,
        );
        // the input and the round buttons stand out from the panel by their edge
        expect(
          Math.max(contrast(over(parse('--chat-edge'), surface), surface), contrast(bar, surface)),
          `edge, ${where}`,
        ).toBeGreaterThanOrEqual(3);
        // the green own bubble and the round "Gửi" stand out by their fill
        expect(
          contrast(solidHex('--chat-mine'), surface),
          `green, ${where}`,
        ).toBeGreaterThanOrEqual(3);
      }
    // dark text (and the plane icon) on the green own bubble / "Gửi"
    expect(
      contrast(token('--chat-mine-ink') ?? '', solidHex('--chat-mine')),
    ).toBeGreaterThanOrEqual(4.5);
    expect(parse('--chat-mine')[3]).toBe(1);
  });

  it('[020:AC-13.6] six pale avatar tones, each with its letter ≥ 4.5 : 1', () => {
    const ink = token('--chat-avatar-ink') ?? '';
    const tones = [1, 2, 3, 4, 5, 6].map((i) => token(`--chat-avatar-${i}`) ?? '');
    expect(new Set(tones).size).toBe(6);
    for (const t of tones) {
      expect(t, 'a #rrggbb tone').toMatch(/^#[0-9a-f]{6}$/);
      expect(contrast(ink, t), `letter on ${t}`).toBeGreaterThanOrEqual(4.5);
      // pale: light against the dark panel
      expect(contrast(t, '#000000')).toBeGreaterThan(12);
    }
  });

  it('[020:AC-12.2][020:AC-13.1][020:AC-13.7] the header and footer bands are darker than the chat body and keep text ≥ 4.5 : 1, edges ≥ 3 : 1', () => {
    const band = parse('--chat-band');
    const ink = token('--chat-ink') ?? '';
    const ink2 = token('--chat-ink-2') ?? '';
    for (const p of ['--chat-panel', '--chat-panel-solid'])
      for (const under of behind) {
        const body = over(parse(p), under);
        const head = over(band, body);
        const where = `band on ${p} over ${under}`;
        // darker than the body (contrast with black grows with lightness)
        expect(contrast(head, '#000000'), where).toBeLessThanOrEqual(contrast(body, '#000000'));
        const bar = over(parse('--chat-bar'), head);
        for (const t of [ink, ink2]) {
          expect(contrast(t, head), `${t} on the ${where}`).toBeGreaterThanOrEqual(4.5);
          expect(contrast(t, bar), `${t} on the bar, ${where}`).toBeGreaterThanOrEqual(4.5);
        }
        expect(contrast(ink, over(parse('--chat-tab-on'), bar)), where).toBeGreaterThanOrEqual(4.5);
        expect(
          Math.max(contrast(over(parse('--chat-edge'), head), head), contrast(bar, head)),
          `edge, ${where}`,
        ).toBeGreaterThanOrEqual(3);
        expect(contrast(solidHex('--chat-mine'), head), `green, ${where}`).toBeGreaterThanOrEqual(
          3,
        );
      }
    // over a light map the header and footer read as a separate, darker band
    const light = over(parse('--chat-panel'), '#ffffff');
    expect(contrast(light, over(band, light))).toBeGreaterThanOrEqual(1.5);
  });

  it("[019:NFR-6][020:NFR-8] a dark chat-style pill straight on the map (the bar's buttons) stands out ≥ 3 : 1 by its fill or its rim; white text ≥ 4.5 : 1", () => {
    const ink = token('--chat-ink') ?? '';
    const panel = parse('--chat-panel');
    const rim = parse('--chat-rim');
    const city = [
      'sky',
      'grass',
      'cobble',
      'paving',
      'kerb',
      'wall-4',
      'roof-1',
      'roof-2',
      'roof-3',
    ]
      .concat(['roof-4', 'roof-5', 'roof-purple', 'post', 'water', 'leaf', 'pine'])
      .map((n) => token(`--city-${n}`) ?? '');
    for (const under of ['#000000', '#ffffff', ...city]) {
      const pill = over(panel, under);
      expect(contrast(ink, pill), `text over ${under}`).toBeGreaterThanOrEqual(4.5);
      // the floating names of the buildings use these pills too; "Sắp ra mắt" names in the secondary ink (019 NFR-4)
      expect(
        contrast(token('--chat-ink-2') ?? '', pill),
        `secondary text over ${under}`,
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        Math.max(contrast(pill, under), contrast(over(rim, pill), under)),
        `pill boundary over ${under}`,
      ).toBeGreaterThanOrEqual(3);
    }
  });
});
