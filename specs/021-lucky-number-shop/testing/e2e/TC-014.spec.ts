import { expect, test } from '@playwright/test';
import { cell, closeOpened, evidence, openLucky, seedHv } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-3.2] TC-014 pinyin: lower case, one word, apostrophe before a non-initial èr, 一百 yìbǎi', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await seedHv(browser, 2);
  await openLucky(page);
  const want: Record<number, string> = { 2: 'èr', 10: 'shí', 12: "shí'èr", 20: 'èrshí', 32: "sānshí'èr", 99: 'jiǔshíjiǔ', 100: 'yìbǎi' };
  for (const [n, py] of Object.entries(want)) {
    const got = (await cell(page, Number(n)).locator('.lucky-num__py').textContent())!.trim();
    expect(got, `pinyin of ${n}`).toBe(py);
    expect(got).toBe(got.toLowerCase());
    expect(got).not.toMatch(/\s/);
  }
  await evidence(page, 'TC-014');
});
