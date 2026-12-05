#!/usr/bin/env node
// V26-99 P1-7: regenerates the self-hosted web fonts of DESIGN.md. Run by hand when the fonts or the built-in Chinese
// content change (no build step depends on the network):
//
//   node scripts/build-fonts.mjs
//
// - Be Vietnam Pro (400–800) and Newsreader (500, 600): Google's own woff2 files and unicode-range subsets
//   (latin, latin-ext, vietnamese) — the browser downloads only the subsets the page's text needs.
// - Hanzi: 'SAT Han Sans' (Noto Sans SC) and 'SAT Han Serif' (Noto Serif SC) cut to the characters of the built-in
//   content (UI, city, lucky numbers, the 022 stories …) by Google's `text=` subsetter, sliced by where the characters
//   are used (UI, shared story words, one slice per story file) so a screen loads only its slices. Any other Hanzi
//   (teacher content) falls back to Google's 'Noto Sans SC' / 'Noto Serif SC', added by src/lib/fonts.ts only when the
//   page shows such a character.
//
// Writes apps/web/src/assets/fonts/*.woff2, apps/web/src/styles/fonts.css and apps/web/src/lib/han-core.ts.
import { spawnSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(root, 'apps/web/src/assets/fonts');
const CSS_OUT = join(root, 'apps/web/src/styles/fonts.css');
const CORE_OUT = join(root, 'apps/web/src/lib/han-core.ts');
const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';
const SOURCES = ['packages/shared/src', 'apps/web/src', 'apps/api/src'];
const STORIES = 'packages/shared/src/conversation';
/** Hanzi, CJK punctuation and full-width forms. */
const HAN = new RegExp('[\u3000-\u303f\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uff00-\uffef]', 'gu');
/** Latin text inside a Hanzi element (digits, ASCII, Latin-1, quotes, dashes, ellipsis). */
const HAN_LATIN = [
  ...Array.from({ length: 0x7f - 0x20 }, (_, i) => 0x20 + i),
  ...Array.from({ length: 0x100 - 0xa0 }, (_, i) => 0xa0 + i),
  0x2013,
  0x2014,
  0x2018,
  0x2019,
  0x201c,
  0x201d,
  0x2026,
]
  .map((c) => String.fromCodePoint(c))
  .join('');
/** Definition order of the Latin subsets (see the sort in main). */
const SUBSET_ORDER = ['latin-ext', 'vietnamese', 'latin'];
const HAN_FAMILIES = [
  { name: 'SAT Han Sans', google: 'Noto Sans SC', file: 'noto-sans-sc', weights: [400, 500, 700] },
  {
    name: 'SAT Han Serif',
    google: 'Noto Serif SC',
    file: 'noto-serif-sc',
    weights: [500, 600, 700],
  },
];
/** Hanzi per slice file: small enough that a screen showing a few Hanzi downloads little. */
const SLICE = 24;

const get = async (url, as = 'text') => {
  const res = await fetch(url, { headers: { 'user-agent': UA } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return as === 'text' ? res.text() : Buffer.from(await res.arrayBuffer());
};

function faces(css) {
  return [...css.matchAll(/(?:\/\* ([\w-]+) \*\/\s*)?@font-face \{([^}]*)\}/g)].map(
    ([, subset, body]) => ({
      subset: subset ?? 'text',
      family: /font-family: '([^']+)'/.exec(body)[1],
      weight: Number(/font-weight: (\d+)/.exec(body)[1]),
      url: /url\(([^)]+)\)/.exec(body)[1],
      range: /unicode-range: ([^;]+);/.exec(body)?.[1],
    }),
  );
}

const files = new Map(); // url -> local file name
async function download(url, name) {
  if (!files.has(url)) {
    // two different files under one name would give one weight the other's glyphs
    if ([...files.values()].includes(name)) throw new Error(`${name}: two source files`);
    writeFileSync(join(OUT, name), await get(url, 'buffer'));
    files.set(url, name);
  }
  return files.get(url);
}

function rule(family, weight, file, range) {
  return [
    '@font-face {',
    `  font-family: '${family}';`,
    '  font-style: normal;',
    `  font-weight: ${weight};`,
    '  font-display: swap;',
    `  src: url('../assets/fonts/${file}') format('woff2');`,
    `  unicode-range: ${range};`,
    '}',
  ].join('\n');
}

/** "U+4E00, U+4E8C-4E8D" for a set of characters. */
function toRange(chars) {
  const cps = [...new Set([...chars].map((c) => c.codePointAt(0)))].sort((a, b) => a - b);
  const out = [];
  for (let i = 0; i < cps.length; i++) {
    let j = i;
    while (j + 1 < cps.length && cps[j + 1] === cps[j] + 1) j++;
    const hex = (n) => n.toString(16).toUpperCase();
    out.push(i === j ? `U+${hex(cps[i])}` : `U+${hex(cps[i])}-${hex(cps[j])}`);
    i = j;
  }
  return out.join(', ');
}

function walk(dir, out = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (f === 'node_modules' || f === 'dist' || f === 'assets') continue;
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(ts|tsx|css)$/.test(f) && !/\.test\.|han-core\.ts$/.test(f)) out.push(p);
  }
  return out;
}

/** The 022 topic a story file belongs to ('talk' = files shared by the topics). */
function topicOf(rel) {
  if (/restaurant/.test(rel)) return 'topic-1';
  if (/hotel/.test(rel)) return 'topic-2';
  const n = /^topic-(\d+)/.exec(rel);
  return n ? `topic-${n[1]}` : 'talk';
}

/** Where a source file's characters are used: its 022 topic, web feature, shared file, or the API. */
function groupOf(file) {
  const rel = relative(root, file).replaceAll(sep, '/');
  if (rel.startsWith(`${STORIES}/`)) return topicOf(rel.slice(STORIES.length + 1));
  const feature = /^apps\/web\/src\/features\/([^/]+)\//.exec(rel);
  if (feature) return `web-${feature[1]}`;
  if (rel.startsWith('apps/web/')) return 'web';
  if (rel.startsWith('apps/api/')) return 'api';
  return `shared-${/([^/]+)\.ts$/.exec(rel)[1]}`;
}

/** Order in which groups claim a character used in several places: the shell, the 022 stories, then the rest. */
function rank(group) {
  if (group === 'web' || /^web-(auth|session|pwa)$/.test(group)) return 0;
  const topic = /^topic-(\d+)$/.exec(group);
  if (topic) return 10 + Number(topic[1]);
  if (group === 'talk') return 20;
  // the S26 map (signboards, names) is opened on every visit of Giải trí: its characters come right after the shell
  if (group === 'web-village' || group === 'shared-city') return 5;
  if (group.startsWith('web-')) return 40;
  return group === 'api' ? 60 : 50;
}

/**
 * Characters of the built-in content, sliced by where they are used: each character belongs to the first group (in
 * `rank` order) that uses it, and each group is cut into slices of at most SLICE characters. A screen shows few Hanzi,
 * so it downloads a few small files instead of one big one.
 */
function hanSlices() {
  const groups = new Map(); // char -> best group
  for (const src of SOURCES)
    for (const file of walk(join(root, src))) {
      const group = groupOf(file);
      for (const c of readFileSync(file, 'utf8').match(HAN) ?? []) {
        const best = groups.get(c);
        if (!best || rank(group) < rank(best) || (rank(group) === rank(best) && group < best))
          groups.set(c, group);
      }
    }
  const byGroup = new Map();
  for (const [c, group] of groups) byGroup.set(group, [...(byGroup.get(group) ?? []), c]);
  const slices = [];
  for (const group of [...byGroup.keys()].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b))) {
    const chars = byGroup.get(group).sort();
    for (let i = 0; i < chars.length; i += SLICE)
      slices.push([`${group}-${i / SLICE + 1}`, new Set(chars.slice(i, i + SLICE))]);
  }
  // the few characters of small groups share one "misc" slice
  const misc = slices.filter(([, set]) => set.size < SLICE / 3).flatMap(([, set]) => [...set]);
  const kept = slices.filter(([, set]) => set.size >= SLICE / 3);
  for (let i = 0; i < misc.length; i += SLICE)
    kept.push([`misc-${i / SLICE + 1}`, new Set(misc.slice(i, i + SLICE))]);
  return kept;
}

async function main() {
  // --dry: print the Hanzi slices only (no download)
  if (process.argv.includes('--dry'))
    return console.log(
      hanSlices()
        .map(([k, v]) => `${k} ${v.size}`)
        .join(', '),
    );
  mkdirSync(OUT, { recursive: true });
  // the woff2 files are rewritten; OFL.txt (the licence) stays
  for (const f of readdirSync(OUT)) if (f.endsWith('.woff2')) rmSync(join(OUT, f));
  const css = [
    '/*',
    ' * Self-hosted web fonts (V26-99 P1-7). GENERATED by `node scripts/build-fonts.mjs` — do not edit by hand.',
    ' * Licence: SIL Open Font License 1.1 (../assets/fonts/OFL.txt). Each face lists the characters it covers',
    ' * (unicode-range), so a page downloads only the files its text needs.',
    ' */',
  ];

  const latin = faces(
    await get(
      'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&family=Newsreader:wght@500;600&display=swap',
    ),
  )
    .filter((f) => SUBSET_ORDER.includes(f.subset))
    // of overlapping faces the browser tries the LAST defined first: vietnamese after latin-ext keeps Vietnamese text
    // (ă đ ơ ư …) off the latin-ext file, which is then fetched only for pinyin tone marks (ǎ ē …)
    .sort((a, b) => SUBSET_ORDER.indexOf(a.subset) - SUBSET_ORDER.indexOf(b.subset));
  for (const f of latin) {
    const slug = f.family.toLowerCase().replaceAll(' ', '-');
    // Newsreader is one variable file per subset (500 and 600 share it); Be Vietnam Pro one file per weight
    const name =
      f.family === 'Newsreader'
        ? `${slug}-${f.subset}.woff2`
        : `${slug}-${f.weight}-${f.subset}.woff2`;
    css.push(rule(f.family, f.weight, await download(f.url, name), f.range));
  }

  const slices = hanSlices();
  const core = new Set();
  for (const fam of HAN_FAMILIES) {
    const latinSlices = [
      ['ascii', new Set([...HAN_LATIN].filter((c) => c.codePointAt(0) < 0x7f))],
      ['latin', new Set([...HAN_LATIN].filter((c) => c.codePointAt(0) >= 0x7f))],
    ];
    for (const [key, chars] of [...latinSlices, ...slices]) {
      if (key !== 'latin' && key !== 'ascii') for (const c of chars) core.add(c);
      const text = encodeURIComponent([...chars].join(''));
      const q = `family=${fam.google.replaceAll(' ', '+')}:wght@${fam.weights.join(';')}&text=${text}`;
      const got = faces(await get(`https://fonts.googleapis.com/css2?${q}`));
      for (const w of fam.weights) {
        const face = got.find((f) => f.weight === w);
        if (!face) throw new Error(`${fam.google} ${w} missing for slice ${key}`);
        const file = await download(face.url, `${fam.file}-${key.replace(/[^\w-]/g, '-')}.woff2`);
        css.push(rule(fam.name, w, file, toRange(chars)));
      }
    }
  }
  writeFileSync(CSS_OUT, css.join('\n') + '\n');
  writeFileSync(
    CORE_OUT,
    [
      '// GENERATED by `node scripts/build-fonts.mjs` — do not edit by hand.',
      '/** Hanzi and CJK punctuation covered by the self-hosted faces of styles/fonts.css (V26-99 P1-7). */',
      `export const HAN_CORE = '${[...core].sort().join('')}';`,
      '',
    ].join('\n'),
  );
  // the generated files follow the repo's formatting (lint checks it)
  spawnSync(
    process.execPath,
    [join(root, 'node_modules/prettier/bin/prettier.cjs'), '--write', CSS_OUT, CORE_OUT],
    {
      stdio: 'inherit',
    },
  );
  let total = 0;
  for (const f of readdirSync(OUT).filter((n) => n.endsWith('.woff2')))
    total += statSync(join(OUT, f)).size;
  console.log(
    `fonts: ${files.size} files, ${(total / 1024).toFixed(0)} KB; Hanzi slices: ${slices.map(([k, s]) => `${k} ${s.size}`).join(', ')}`,
  );
}

await main();
