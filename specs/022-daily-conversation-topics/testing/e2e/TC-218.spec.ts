import { type Page, expect, test } from '@playwright/test';
import { DESKTOP, afterInterlude, closeOpened, evidence, newHv, openTopic, playStage, stagesViaApi, waitPhase } from './helpers';

test.afterEach(closeOpened);

async function meaningOn(page: Page) {
  await page.getByRole('button', { name: 'Tùy chọn' }).click();
  const sw = page.getByRole('switch', { name: 'Nghĩa' });
  if (!(await sw.isChecked())) await sw.click();
  await page.keyboard.press('Escape');
}
/** Lines and turns of stage `s` in "Lịch sử hội thoại". */
async function count(page: Page, s: number) {
  await page.getByRole('button', { name: 'Lịch sử hội thoại' }).click();
  const r = await page.evaluate((stage) => {
    let cur = 0;
    let lines = 0;
    let turns = 0;
    let ctx = '';
    for (const li of Array.from(document.querySelectorAll('.story-history__list > li'))) {
      if (li.classList.contains('story-history__stage')) cur = Number(/Chặng (\d+)/.exec(li.textContent ?? '')?.[1] ?? cur);
      else if (cur === stage && li.classList.contains('story-history__context')) ctx = li.textContent ?? '';
      else if (cur === stage && li.classList.contains('story-history__line')) {
        lines++;
        if (li.classList.contains('story-history__line--you')) turns++;
      }
    }
    return { lines, turns, ctx };
  }, s);
  await page.getByRole('button', { name: 'Lịch sử hội thoại' }).click();
  return r;
}
const check = (where: string, c: { lines: number; turns: number; ctx: string }) => {
  const sentences = c.ctx.trim().split(/(?<=[.!?…])\s+/).filter(Boolean).length;
  expect(sentences, `${where} context: ${c.ctx}`).toBeGreaterThanOrEqual(1);
  expect(sentences, `${where} context: ${c.ctx}`).toBeLessThanOrEqual(2);
  expect(c.lines, `${where} lines`).toBeGreaterThanOrEqual(4);
  expect(c.lines, `${where} lines`).toBeLessThanOrEqual(12);
  expect(c.turns, `${where} turns`).toBeGreaterThanOrEqual(2);
  expect(c.turns, `${where} turns`).toBeLessThanOrEqual(6);
};
/** "Từ mới" of stage `title` in the summary: each word with Hanzi + pinyin + meaning, 0 – 10 of them. */
async function words(page: Page, title: string) {
  const part = page.locator('.story-review__part', { has: page.locator('.conv-review__words') }).filter({ has: page.getByRole('heading', { name: title }) });
  const items = part.locator('.conv-review__words > li');
  const n = await items.count();
  expect(n, `${title} new words`).toBeLessThanOrEqual(10);
  for (let i = 0; i < n; i++) {
    const t = (await items.nth(i).innerText()).replace(/\s+/g, ' ');
    expect(t, `${title} word ${i + 1}`).toMatch(/[一-鿿]/);
    expect(t, `${title} word ${i + 1} pinyin`).toMatch(/[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/);
    expect(t, `${title} word ${i + 1} meaning`).toMatch(/[a-zà-ỹ]{2,}/i);
  }
  return n;
}

test('[022:AC-11.14] TC-218 new stages on screen: Ga tàu 3, Sân bay 2 – 4 — context, lines, turns, new words', async ({ browser }) => {
  test.setTimeout(600_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  // Ga tàu: stages 1 – 2 already learnt today, stage 3 now.
  await stagesViaApi(page, 'ga-tau-san-bay', 2);
  await openTopic(page, 'ga-tau-san-bay');
  await meaningOn(page);
  await playStage(page);
  check('Ga tàu chặng 3', await count(page, 3));
  await page.getByRole('button', { name: 'Xem tổng kết' }).click();
  await words(page, 'Chặng 3 · Lên tàu tìm chỗ');
  await evidence(page, 'TC-218', 'ga-tau');
  // Sân bay: stage 1 learnt today, stages 2 – 4 now.
  await stagesViaApi(page, 'san-bay', 1);
  await openTopic(page, 'san-bay');
  await meaningOn(page);
  for (const s of [2, 3, 4]) {
    await waitPhase(page, ['await']);
    await playStage(page);
    check(`Sân bay chặng ${s}`, await count(page, s));
    if (s < 4) await afterInterlude(page);
  }
  await page.getByRole('button', { name: 'Xem tổng kết' }).click();
  for (const t of ['Chặng 2 · Đổi tiền', 'Chặng 3 · Mua thẻ SIM', 'Chặng 4 · Qua cửa xuất cảnh']) await words(page, t);
  await evidence(page, 'TC-218', 'san-bay');
});
