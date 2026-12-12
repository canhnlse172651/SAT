import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { FONTS_URL, loadFonts, needsHanFallback } from './fonts';
import { HAN_CORE } from './han-core';

const links = () => document.head.querySelectorAll(`link[rel="stylesheet"][href="${FONTS_URL}"]`);
const settle = () => new Promise((r) => setTimeout(r, 0));

describe('self-hosted fonts (V26-99 P1-7)', () => {
  it('keeps only the Chinese faces on Google, as the fallback for Hanzi outside the built-in set', () => {
    expect(FONTS_URL).toMatch(
      /^https:\/\/fonts\.googleapis\.com\/css2\?family=Noto\+Sans\+SC.*Noto\+Serif\+SC.*display=swap$/,
    );
    expect(FONTS_URL).not.toMatch(/Be\+Vietnam|Newsreader/);
  });

  // A Hanzi added to the code after the last `node scripts/build-fonts.mjs` still renders (the Google fallback loads
  // when a page shows it) — only a little later. So this never fails the build: it checks the fallback catches every
  // such character and tells the author to rebuild the self-hosted subset (needs network).
  it('serves every Hanzi of the built-in content: self-hosted, or by the fallback until fonts are rebuilt', () => {
    const root = join(__dirname, '../../../..');
    const walk = (dir: string): string[] =>
      readdirSync(dir).flatMap((f) => {
        const p = join(dir, f);
        if (statSync(p).isDirectory()) return walk(p);
        return /\.(ts|tsx|css)$/.test(f) && !/\.test\.|han-core/.test(f) ? [p] : [];
      });
    const missing = new Set<string>();
    for (const dir of ['packages/shared/src', 'apps/web/src', 'apps/api/src'])
      for (const file of walk(join(root, dir)))
        for (const c of readFileSync(file, 'utf8').match(/[㐀-鿿]/gu) ?? [])
          if (!HAN_CORE.includes(c)) missing.add(c);
    for (const c of missing) expect(needsHanFallback(c)).toBe(true);
    if (missing.size > 0)
      console.info(
        `[fonts] ${missing.size} Hanzi not in the self-hosted subset (served by the fallback): ${[...missing].join('')} — run \`node scripts/build-fonts.mjs\``,
      );
  });

  it('needs the fallback only for a Hanzi outside the built-in set', () => {
    expect(needsHanFallback('Xin chào — 你好 nǐ hǎo 123')).toBe(false);
    expect(needsHanFallback('一 二 三 十 百')).toBe(false);
    expect(needsHanFallback('龘')).toBe(true);
  });
});

describe('loadFonts', () => {
  afterEach(() => {
    for (const l of links()) l.remove();
    document.body.innerHTML = '';
    Reflect.deleteProperty(document, 'readyState');
  });

  it('adds nothing while the page shows only built-in text', async () => {
    document.body.innerHTML = '<p>Xin chào 你好</p>';
    loadFonts();
    await settle();
    expect(links()).toHaveLength(0);
  });

  it('adds the fallback stylesheet once a page shows another Hanzi, never blocking the app (NFR-3 of 004)', async () => {
    Object.defineProperty(document, 'readyState', { value: 'loading', configurable: true });
    document.body.innerHTML = '<p>龘</p>';
    loadFonts();
    loadFonts();
    await settle();
    expect(links()).toHaveLength(0); // waits for the page to finish loading
    window.dispatchEvent(new Event('load'));
    await settle();
    expect(links()).toHaveLength(1);
  });

  it('watches later content and typed text', async () => {
    loadFonts();
    await settle();
    const p = document.createElement('p');
    p.textContent = '齉';
    document.body.append(p);
    await new Promise((r) => setTimeout(r, 1100));
    expect(links()).toHaveLength(1);
    for (const l of links()) l.remove();

    // typed text (an input value is not in the page text)
    loadFonts();
    await settle();
    const input = document.createElement('input');
    document.body.append(input);
    input.value = '鬱';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await settle();
    expect(links()).toHaveLength(1);
  });
});
