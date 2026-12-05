/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { closeOpened, evidence, isolatedHv, makeWords, openLobby, play, words, type Word } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-6.6] TC-045 "Ôn lại từ trong lượt": mỗi từ một lần, từ sai trước, nút nghe chỉ khi có âm thanh', async ({ browser }) => {
  test.setTimeout(400_000);
  const h = await isolatedHv(browser, { vocab: false });
  const key: Word[] = [
    { level: 1, hanzi: '谢谢', pinyin: 'xièxie', meaning: 'cảm ơn', audio: true },
    { level: 1, hanzi: '再见', pinyin: 'zàijiàn', meaning: 'tạm biệt', audio: true },
    { level: 1, hanzi: '你好', pinyin: 'nǐ hǎo', meaning: 'xin chào', audio: false },
  ];
  const all = [...key, ...makeWords(1, 17)];
  await words(h.gvPage, all, true);
  const page = h.page;
  await openLobby(page);
  // âm thanh tắt (mặc định thiết bị mới) → không có câu nghe; lượt có đủ 3 từ cần thử (bắt đầu lại tới khi có)
  let run: any = null;
  const wordOf = (q: any) => all.find((w) => w.hanzi === q.prompt.hanzi || w.meaning === q.prompt.meaning)!;
  for (let attempt = 0; attempt < 40; attempt++) {
    const started = page.waitForResponse((r) => r.url().endsWith('/api/game/runs') && r.request().method() === 'POST');
    if (attempt === 0) await play(page, 'Chế độ đơn giản');
    else await page.getByRole('button', { name: 'Chơi lại' }).click();
    run = await (await started).json();
    const asked = new Set(run.questions.map((q: any) => wordOf(q).hanzi));
    if (key.every((w) => asked.has(w.hanzi))) break;
    await page.getByRole('button', { name: 'Kết thúc lượt' }).click();
    await expect(page.getByRole('dialog', { name: 'Kết thúc lượt' })).toBeVisible();
    run = null;
  }
  expect(run, 'một lượt có đủ 谢谢, 再见, 你好').not.toBeNull();
  for (const q of run.questions) {
    const w = wordOf(q);
    const opts = page.getByRole('group', { name: 'Đáp án' }).getByRole('button');
    await expect(opts).toHaveCount(3);
    const texts = (await opts.allInnerTexts()).map((t) => t.trim());
    const right = texts.findIndex((t) => t === (q.type === 'hanziToPinyin' ? w.pinyin : w.hanzi));
    expect(right).toBeGreaterThanOrEqual(0);
    const wrong = w.hanzi === '谢谢' || w.hanzi === '再见';
    await page.waitForTimeout(1650);
    await opts.nth(wrong ? (right + 1) % 3 : right).click();
    await page.getByRole('button', { name: /^(Câu tiếp|Xem kết quả)$/ }).click();
  }
  const review = page.getByRole('region', { name: 'Ôn lại từ trong lượt' }).or(page.locator('.word-review'));
  await review.scrollIntoViewIfNeeded();
  const items = review.locator('li');
  await expect(items).toHaveCount(10);
  const texts = await items.allInnerTexts();
  const hanzi = texts.map((t) => t.replace(/^Sai\s*/, '').split(/\s/)[0]);
  expect(new Set(hanzi).size).toBe(10);
  expect(new Set(hanzi.slice(0, 2))).toEqual(new Set(['谢谢', '再见']));
  for (let k = 0; k < 10; k++) {
    const w = all.find((x) => x.hanzi === hanzi[k])!;
    expect(texts[k]!.startsWith('Sai'), `${w.hanzi} Sai?`).toBe(k < 2);
    expect(texts[k]).toContain(w.pinyin);
    expect(texts[k]).toContain(w.meaning);
    await expect(items.nth(k).getByRole('button')).toHaveCount(w.audio ? 1 : 0);
  }
  await evidence(page, 'TC-045');
});
