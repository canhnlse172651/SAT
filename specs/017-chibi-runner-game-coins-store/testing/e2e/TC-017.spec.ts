import { expect, test } from '@playwright/test';
import { closeOpened, evidence, isolatedHv, makeWords, openLobby, play, simpleAnswer, words } from './helpers';

test.afterAll(closeOpened);

const TONE = /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/i;
const HAN = /\p{Script=Han}/u;

test('[017:AC-3.2] TC-017 biểu ngữ của Chế độ đơn giản theo ba dạng', async ({ browser }) => {
  test.setTimeout(150_000);
  const h = await isolatedHv(browser, { vocab: false });
  await words(h.gvPage, makeWords(1, 20, { audio: true }), true);
  const page = h.page;
  await openLobby(page);
  // âm thanh bật (thiết bị mới mặc định tắt — AC-8.6) để có dạng "Nghe"
  const sw = page.getByRole('switch', { name: 'Âm thanh' }).or(page.getByRole('checkbox', { name: 'Âm thanh' }));
  if (!(await sw.isChecked())) await sw.click();
  await play(page, 'Chế độ đơn giản');
  const seen = new Set<string>();
  for (let i = 0; i < 10; i++) {
    const prompt = page.locator('.simple-run__prompt');
    await expect(prompt).toBeVisible();
    const text = (await prompt.innerText()).replace(/\s+/g, ' ').trim();
    const opts = await page.getByRole('group', { name: 'Đáp án' }).getByRole('button').allInnerTexts();
    expect(opts.length).toBe(3);
    if (/^Chọn chữ Hán của: .+/.test(text)) {
      seen.add('meaning');
      for (const o of opts) expect(o).toMatch(HAN);
    } else if (/^\S+ · Chọn pinyin đúng$/.test(text)) {
      seen.add('pinyin');
      for (const o of opts) expect(o).toMatch(TONE);
    } else {
      expect(text).toMatch(/^Nghe và chọn chữ Hán/);
      await expect(prompt.getByRole('button', { name: 'Nghe' })).toBeVisible();
      seen.add('listen');
      for (const o of opts) expect(o).toMatch(HAN);
    }
    if (i === 0) await evidence(page, 'TC-017', 1);
    await simpleAnswer(page, 0, true);
  }
  console.log('dạng đã gặp:', [...seen].join(', '));
  await evidence(page, 'TC-017', 2);
});
