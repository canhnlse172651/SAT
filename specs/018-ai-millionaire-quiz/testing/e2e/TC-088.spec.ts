import { expect, test, type Page } from '@playwright/test';
import { answerUi, closeOpened, evidence, key, newHv, nextUi, quizState, startRound } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 300_000 });
test.use({ actionTimeout: 20_000 });

/** Every Han text node outside the studio canvas: the nearest lang; the pinyin elements of the panel: their lang. */
async function langAudit(page: Page) {
  return page.evaluate(() => {
    const han = /[㐀-鿿]/;
    const out = { hanMissing: [] as string[], hanLangs: new Set<string>(), pinyin: [] as string[] };
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const t = n.textContent ?? '';
      if (!han.test(t)) continue;
      const el = n.parentElement;
      if (!el || el.closest('[hidden]')) continue;
      const lang = el.closest('[lang]')?.getAttribute('lang') ?? '';
      if (lang === 'zh-Hans') out.hanLangs.add(lang);
      else out.hanMissing.push(`${t.trim()}=${lang}`);
    }
    document.querySelectorAll('.quiz-pinyin, .quiz-bar__word [lang="zh-Latn-pinyin"], .quiz-bar__word span:not(.quiz-han)').forEach((e) => {
      out.pinyin.push(`${(e.textContent ?? '').trim()}=${e.getAttribute('lang')}`);
    });
    return { hanMissing: out.hanMissing, hanLangs: [...out.hanLangs], pinyin: out.pinyin };
  });
}

test('[018:AC-14.2] TC-088 Trình đọc màn hình: trường quay ẩn, lời MC role="status", "Đáp án A: …", chữ Hán zh-Hans, pinyin zh-Latn-pinyin, "Còn 10 giây"', async () => {
  const { page } = await newHv({ balance: 100 });
  await startRound(page, 10);
  const studio = await page.locator('section[aria-label="Trường quay"]').evaluate((e) => ({
    canvasHidden: Array.from(e.querySelectorAll('.quiz-studio__canvas, canvas')).every((x) => !!x.closest('[aria-hidden="true"]')),
  }));
  expect(studio.canvasHidden, 'trường quay aria-hidden').toBe(true);
  await expect(page.getByRole('status', { name: 'Lời MC' })).toBeVisible();
  const seen = new Set<string>();
  for (let q = 0; q < 18 && !(seen.has('meaningToHanzi') && seen.has('hanziToPinyin')); q++) {
    const s = await quizState(page);
    const type = (await key(page)).questions[s.i]!.type;
    const names = await page.getByRole('group', { name: 'Đáp án' }).locator('button').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
    names.forEach((n, k) => expect(n).toMatch(new RegExp(`^Đáp án ${'ABCD'[k]}: \\S`)));
    const before = await langAudit(page);
    if (type === 'meaningToHanzi' || type === 'hanziToPinyin') {
      expect(before.hanMissing, `${type} chưa chấm: chữ Hán thiếu zh-Hans`).toEqual([]);
      if (type === 'hanziToPinyin') {
        const opts = await page.getByRole('group', { name: 'Đáp án' }).locator('button [lang]').evaluateAll((els) => els.map((e) => e.getAttribute('lang')));
        expect(opts).toEqual(['zh-Latn-pinyin', 'zh-Latn-pinyin', 'zh-Latn-pinyin', 'zh-Latn-pinyin']);
        await expect(page.locator('.quiz-bar [lang="zh-Hans"]')).toHaveCount(1);
      } else {
        const opts = await page.getByRole('group', { name: 'Đáp án' }).locator('button [lang]').evaluateAll((els) => els.map((e) => e.getAttribute('lang')));
        expect(opts).toEqual(['zh-Hans', 'zh-Hans', 'zh-Hans', 'zh-Hans']);
      }
    }
    await answerUi(page, true);
    const after = await langAudit(page);
    expect(after.hanMissing, 'sau khi chấm: chữ Hán thiếu zh-Hans').toEqual([]);
    const wordPinyin = await page.locator('.quiz-bar__word [lang="zh-Latn-pinyin"]').count();
    expect(wordPinyin, 'pinyin trong dòng từ mang zh-Latn-pinyin').toBe(1);
    console.log(`q${s.i + 1} ${type}`, JSON.stringify(after.pinyin.slice(0, 6)));
    if (type === 'meaningToHanzi' || type === 'hanziToPinyin') {
      if (!seen.has(type)) await evidence(page, 'TC-088', type);
      seen.add(type);
    }
    await nextUi(page);
  }
  expect([...seen].sort()).toEqual(['hanziToPinyin', 'meaningToHanzi']);
  // 2. an ungraded question: the 10 s announcement
  await expect(page.getByText('Còn 10 giây', { exact: true })).toBeAttached({ timeout: 30_000 });
  await evidence(page, 'TC-088', 'con-10-giay');
});
