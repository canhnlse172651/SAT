import { expect, test } from '@playwright/test';
import { answerUi, btn, closeOpened, evidence, key, makeWords, newHv, nextUi, openS25, placeBet, quizState, stepChip, words } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 300_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-5.2] TC-034 Đủ ba dạng câu: chọn chữ Hán theo nghĩa, chọn pinyin, nghe và chọn chữ Hán', async () => {
  const h = await newHv({ vocab: false, balance: 100 });
  const list = makeWords(1, 30, { audio: true });
  await words(h.gvPage, list, true);
  const page = h.page;
  await openS25(page);
  await expect(stepChip(page)).toHaveText('Thể lệ · Bước 1/8', { timeout: 20_000 });
  await page.getByRole('button', { name: 'Âm thanh' }).first().click();
  await expect(page.getByRole('button', { name: 'Âm thanh' }).first()).toHaveAttribute('aria-pressed', 'true');
  for (let k = 0; k < 8; k++) await btn(page, 'Tiếp').click();
  await placeBet(page, 10);
  const seen: Record<string, boolean> = {};
  const hanzi = new Set(list.map((w) => w.hanzi));
  const pinyin = new Set(list.map((w) => w.pinyin));
  for (let i = 0; i < 20; i++) {
    const k = await key(page);
    const t = k.questions[i]!.type;
    // a listening question waits for its audio check (≤ 2 s) before it is asked
    await expect.poll(async () => (await quizState(page)).remainingMs, { timeout: 10_000 }).not.toBeNull();
    const bar = (await page.locator('.quiz-bar').innerText()).replace(/\s+/g, ' ').trim();
    const opts = (await page.getByRole('group', { name: 'Đáp án' }).locator('button').allInnerTexts()).map((s) => s.replace(/^[A-D]:\s*/, '').trim());
    if (/^Chọn chữ Hán của: nghĩa /.test(bar)) {
      expect(opts.every((o) => hanzi.has(o)), `${bar} ${opts}`).toBe(true);
      seen.meaning = true;
    } else if (/ · Chọn pinyin đúng$/.test(bar)) {
      expect(hanzi.has(bar.replace(/ · Chọn pinyin đúng$/, ''))).toBe(true);
      expect(opts.every((o) => pinyin.has(o)), `${bar} ${opts}`).toBe(true);
      seen.pinyin = true;
    } else if (/^Nghe và chọn chữ Hán/.test(bar)) {
      await expect(page.locator('.quiz-bar').getByRole('button', { name: 'Nghe lại' })).toBeVisible();
      expect(opts.every((o) => hanzi.has(o)), `${bar} ${opts}`).toBe(true);
      seen.listen = true;
      await evidence(page, 'TC-034', 'listen');
    } else throw new Error(`thanh câu hỏi lạ: ${bar} (type ${t})`);
    if (seen.meaning && seen.pinyin && seen.listen) break;
    await answerUi(page, true);
    if (i < 19) await nextUi(page);
  }
  console.log('seen', JSON.stringify(seen));
  expect(seen).toEqual({ meaning: true, pinyin: true, listen: true });
});
